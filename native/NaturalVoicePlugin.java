package com.ekulsurfireland.bible;

import android.app.ActivityManager;
import android.app.ApplicationExitInfo;
import android.content.Context;
import android.os.Build;
import java.util.List;
import android.content.res.AssetManager;
import android.media.AudioAttributes;
import android.media.AudioFormat;
import android.media.AudioTrack;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsKokoroModelConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsModelConfig;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.TimeUnit;
import kotlin.jvm.functions.Function1;

/* The app's own natural voice engine. Kokoro voices (open source) run on the phone through
   sherpa-onnx, with no key, no account and no limit. Each sentence is made while the one
   before it is playing, so reading is continuous. */
@CapacitorPlugin(name = "NaturalVoice")
public class NaturalVoicePlugin extends Plugin {
    private static final String MODEL_DIR = "kokoro-multi-lang-v1_0";
    private static final float[] END = new float[0];

    private volatile OfflineTts tts;
    private volatile String curLex = "";
    private final Object initLock = new Object();
    private volatile int job = 0;
    private volatile AudioTrack track;
    private volatile boolean paused = false;
    /* playback speed: changed instantly on the playing sound, pitch kept natural */
    private volatile float playSpeed = 1.0f;

    private void applySpeed(AudioTrack at) {
        if (at == null || Build.VERSION.SDK_INT < 23) return;
        try {
            android.media.PlaybackParams pp = at.getPlaybackParams();
            pp.setSpeed(playSpeed);
            pp.setPitch(1.0f);
            at.setPlaybackParams(pp);
        } catch (Throwable ignored) { }
    }
    private PluginCall current;

    /* British voices use the British pronunciation dictionary, American voices the American one */
    private OfflineTts engine(String lex) throws Exception {
        if (tts != null && lex.equals(curLex)) return tts;
        synchronized (initLock) {
            if (tts != null && lex.equals(curLex)) return tts;
            if (tts != null) { try { tts.release(); } catch (Throwable ignored) { } tts = null; }
            Context ctx = getContext();
            AssetManager am = ctx.getAssets();
            File data = new File(ctx.getFilesDir(), "espeak-ng-data");
            File done = new File(ctx.getFilesDir(), "espeak-ng-data-v1.ok");
            if (!done.exists()) {
                copyAssetDir(am, MODEL_DIR + "/espeak-ng-data", data);
                done.createNewFile();
            }
            OfflineTtsKokoroModelConfig k = new OfflineTtsKokoroModelConfig();
            k.setModel(MODEL_DIR + "/model.onnx");
            k.setVoices(MODEL_DIR + "/voices.bin");
            k.setTokens(MODEL_DIR + "/tokens.txt");
            k.setDataDir(data.getAbsolutePath());
            k.setLexicon(MODEL_DIR + "/" + lex);
            OfflineTtsModelConfig m = new OfflineTtsModelConfig();
            m.setKokoro(k);
            m.setNumThreads(Math.max(2, Math.min(4, Runtime.getRuntime().availableProcessors() - 1)));
            m.setDebug(false);
            m.setProvider("cpu");
            OfflineTtsConfig c = new OfflineTtsConfig();
            c.setModel(m);
            c.setMaxNumSentences(1);
            tts = new OfflineTts(am, c);
            curLex = lex;
            return tts;
        }
    }

    private static void copyAssetDir(AssetManager am, String from, File to) throws Exception {
        String[] list = am.list(from);
        if (list == null || list.length == 0) {
            to.getParentFile().mkdirs();
            try (InputStream in = am.open(from); OutputStream out = new FileOutputStream(to)) {
                byte[] buf = new byte[65536];
                int n;
                while ((n = in.read(buf)) > 0) out.write(buf, 0, n);
            }
            return;
        }
        to.mkdirs();
        for (String name : list) copyAssetDir(am, from + "/" + name, new File(to, name));
    }

    @PluginMethod
    public void init(PluginCall call) {
        new Thread(() -> {
            try {
                OfflineTts t = engine(call.getString("lexicon", "lexicon-gb-en.txt"));
                JSObject r = new JSObject();
                r.put("ready", true);
                r.put("speakers", t.numSpeakers());
                r.put("sampleRate", t.sampleRate());
                call.resolve(r);
            } catch (Throwable e) {
                call.reject("Couldn't start the voice: " + e.getMessage());
            }
        }).start();
    }

    @PluginMethod
    public void speak(PluginCall call) {
        final String text = call.getString("text", "");
        /* optional list of sentences: each is made separately and the app is told when each one starts playing */
        final java.util.List<String> parts = new java.util.ArrayList<>();
        try {
            com.getcapacitor.JSArray a = call.getArray("parts");
            if (a != null) for (int i = 0; i < a.length(); i++) parts.add(a.getString(i));
        } catch (Throwable ignored) { }
        if (parts.isEmpty()) parts.add(text);
        final int sid = call.getInt("sid", 9);
        final float speed = call.getFloat("speed", 1.0f);
        final String lex = call.getString("lexicon", "lexicon-gb-en.txt");
        stopNow();
        final int my = ++job;
        synchronized (this) {
            current = call;
        }
        call.setKeepAlive(true);
        final LinkedBlockingQueue<float[]> q = new LinkedBlockingQueue<>(64);

        /* maker: turns each sentence into sound, staying ahead of the player */
        new Thread(() -> {
            try {
                OfflineTts t = engine(lex);
                if (my != job) return;
                startPlayer(t.sampleRate(), q, my);
                for (int k = 0; k < parts.size() && my == job; k++) {
                    float[] mark = new float[]{Float.NaN, k};
                    while (my == job && !q.offer(mark, 200, TimeUnit.MILLISECONDS)) { }
                    String part = parts.get(k);
                    if (part == null || part.trim().isEmpty()) continue;
                    t.generateWithCallback(part, sid, speed, new Chunk(q, my));
                }
            } catch (Throwable e) {
                if (my == job) finish(my, "Voice error: " + e.getMessage());
            } finally {
                try {
                    while (my == job && !q.offer(END, 200, java.util.concurrent.TimeUnit.MILLISECONDS)) { }
                } catch (InterruptedException ignored) {
                }
            }
        }).start();
    }

    private void startPlayer(int rate, LinkedBlockingQueue<float[]> q, int my) {
        new Thread(() -> {
            AudioTrack at = null;
            try {
                int min = AudioTrack.getMinBufferSize(rate, AudioFormat.CHANNEL_OUT_MONO, AudioFormat.ENCODING_PCM_FLOAT);
                at = new AudioTrack.Builder()
                        .setAudioAttributes(new AudioAttributes.Builder()
                                .setUsage(AudioAttributes.USAGE_MEDIA)
                                .setContentType(AudioAttributes.CONTENT_TYPE_SPEECH)
                                .build())
                        .setAudioFormat(new AudioFormat.Builder()
                                .setEncoding(AudioFormat.ENCODING_PCM_FLOAT)
                                .setSampleRate(rate)
                                .setChannelMask(AudioFormat.CHANNEL_OUT_MONO)
                                .build())
                        .setBufferSizeInBytes(Math.max(min, rate * 4 / 2))
                        .setTransferMode(AudioTrack.MODE_STREAM)
                        .build();
                track = at;
                paused = false;
                applySpeed(at);
                at.play();
                while (my == job) {
                    float[] s = q.poll(200, java.util.concurrent.TimeUnit.MILLISECONDS);
                    if (s == null) continue;
                    if (s == END || my != job) break;
                    if (s.length == 2 && Float.isNaN(s[0])) {
                        /* wait until the sentence before has finished sounding, then tell the app which sentence starts */
                        JSObject ev = new JSObject();
                        ev.put("k", (int) s[1]);
                        notifyListeners("nvPart", ev);
                        continue;
                    }
                    int off = 0;
                    while (off < s.length && my == job) {
                        while (paused && my == job) Thread.sleep(100);
                        int w = at.write(s, off, Math.min(4096, s.length - off), AudioTrack.WRITE_BLOCKING);
                        if (w <= 0) break;
                        off += w;
                    }
                }
                if (my == job) {
                    /* let the last words finish playing */
                    long wait = 0;
                    while (my == job && wait < 1500) { Thread.sleep(100); wait += 100; }
                }
            } catch (Throwable ignored) {
            } finally {
                if (at != null) {
                    try { at.stop(); } catch (Throwable ignored) { }
                    try { at.release(); } catch (Throwable ignored) { }
                }
                if (track == at) track = null;
                if (my == job) finish(my, null);
            }
        }).start();
    }

    private void finish(int my, String error) {
        PluginCall c;
        synchronized (this) {
            if (my != job) return;
            c = current;
            current = null;
        }
        if (c == null) return;
        if (error != null) c.reject(error);
        else {
            JSObject r = new JSObject();
            r.put("done", true);
            c.resolve(r);
        }
        c.setKeepAlive(false);
    }

    private void stopNow() {
        PluginCall c;
        synchronized (this) {
            job++;
            c = current;
            current = null;
        }
        paused = false;
        AudioTrack at = track;
        if (at != null) {
            try { at.pause(); at.flush(); } catch (Throwable ignored) { }
        }
        if (c != null) {
            JSObject r = new JSObject();
            r.put("stopped", true);
            c.resolve(r);
            c.setKeepAlive(false);
        }
    }

    @PluginMethod
    public void stop(PluginCall call) {
        stopNow();
        call.resolve();
    }

    @PluginMethod
    public void pause(PluginCall call) {
        paused = true;
        AudioTrack at = track;
        if (at != null) {
            try { at.pause(); } catch (Throwable ignored) { }
        }
        call.resolve();
    }

    @PluginMethod
    public void resume(PluginCall call) {
        AudioTrack at = track;
        if (at != null) {
            try { at.play(); } catch (Throwable ignored) { }
        }
        paused = false;
        call.resolve();
    }

    @PluginMethod
    public void setSpeed(PluginCall call) {
        float s = call.getFloat("speed", 1.0f);
        playSpeed = Math.max(0.3f, Math.min(2.0f, s));
        applySpeed(track);
        call.resolve();
    }

    @PluginMethod
    public void version(PluginCall call) {
        JSObject r = new JSObject();
        r.put("v", 5);
        call.resolve(r);
    }

    /* why the app last closed (Android 11+), so a crash can be reported and fixed */
    @PluginMethod
    public void lastExit(PluginCall call) {
        JSObject r = new JSObject();
        try {
            if (Build.VERSION.SDK_INT >= 30) {
                ActivityManager am = (ActivityManager) getContext().getSystemService(Context.ACTIVITY_SERVICE);
                List<ApplicationExitInfo> l = am.getHistoricalProcessExitReasons(getContext().getPackageName(), 0, 1);
                if (!l.isEmpty()) {
                    ApplicationExitInfo e = l.get(0);
                    r.put("reason", e.getReason());
                    r.put("desc", String.valueOf(e.getDescription()));
                    r.put("time", e.getTimestamp());
                    r.put("rssMB", e.getRss() / 1024);
                }
            }
        } catch (Throwable t) {
            r.put("err", t.toString());
        }
        call.resolve(r);
    }

    /* receives each finished sentence from the engine; the engine calls invoke(float[]) by name */
    private final class Chunk implements Function1<float[], Integer> {
        private final LinkedBlockingQueue<float[]> q;
        private final int my;
        Chunk(LinkedBlockingQueue<float[]> q, int my) { this.q = q; this.my = my; }
        @Override
        public Integer invoke(float[] samples) {
            if (my != job) return 0;
            float[] copy = samples.clone();
            try {
                while (my == job && !q.offer(copy, 200, TimeUnit.MILLISECONDS)) { }
            } catch (InterruptedException e) {
                return 0;
            }
            return my == job ? 1 : 0;
        }
    }
}
