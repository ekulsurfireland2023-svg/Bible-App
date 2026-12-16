package t.v;
import android.app.Activity;
import android.content.Context;
import android.content.res.AssetManager;
import android.os.Bundle;
import android.util.Log;
import com.k2fsa.sherpa.onnx.OfflineTts;
import com.k2fsa.sherpa.onnx.OfflineTtsConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsKokoroModelConfig;
import com.k2fsa.sherpa.onnx.OfflineTtsModelConfig;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;

public class Main extends Activity {
    private static final String MODEL_DIR = "kokoro-multi-lang-v1_0";
    private volatile OfflineTts tts;
    private final Object initLock = new Object();
    private OfflineTts engine() throws Exception {
        if (tts != null) return tts;
        synchronized (initLock) {
            if (tts != null) return tts;
            Context ctx = this;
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
            k.setLexicon(MODEL_DIR + "/lexicon-gb-en.txt");
            OfflineTtsModelConfig m = new OfflineTtsModelConfig();
            m.setKokoro(k);
            m.setNumThreads(Math.max(2, Math.min(4, Runtime.getRuntime().availableProcessors() - 1)));
            m.setDebug(false);
            m.setProvider("cpu");
            OfflineTtsConfig c = new OfflineTtsConfig();
            c.setModel(m);
            c.setMaxNumSentences(1);
            tts = new OfflineTts(am, c);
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


    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        new Thread(() -> {
            try {
                Log.i("VOICETEST", "start");
                long t0 = System.currentTimeMillis();
                OfflineTts t = engine();
                Log.i("VOICETEST", "loaded in " + (System.currentTimeMillis() - t0) + " ms, speakers " + t.numSpeakers() + ", rate " + t.sampleRate());
                final int[] n = {0};
                long t1 = System.currentTimeMillis();
                t.generateWithCallback("The prophet Zephaniah spoke to the nation of Judah. The Lord your God is in your midst.", 26, 1.0f, new Cb(n));
                Log.i("VOICETEST", "generated " + n[0] + " samples in " + (System.currentTimeMillis() - t1) + " ms");
                Log.i("VOICETEST", "DONE OK");
            } catch (Throwable e) {
                Log.e("VOICETEST", "FAILED", e);
            }
        }).start();
    }

    static final class Cb implements kotlin.jvm.functions.Function1<float[], Integer> {
        final int[] n; Cb(int[] n) { this.n = n; }
        @Override public Integer invoke(float[] s) { n[0] += s.length; Log.i("VOICETEST", "chunk " + s.length); return 1; }
    }
}
