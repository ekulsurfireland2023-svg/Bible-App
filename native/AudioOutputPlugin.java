package com.ekulsurfireland.bible;

import android.content.Context;
import android.content.Intent;
import android.os.Build;
import android.provider.Settings;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/* Opens Android's own speaker picker (the output switcher), which lists nearby and paired
   speakers such as an Echo Dot and connects with one tap. */
@CapacitorPlugin(name = "AudioOutput")
public class AudioOutputPlugin extends Plugin {

    private boolean tryStart(Intent i) {
        try {
            i.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            getActivity().startActivity(i);
            return true;
        } catch (Throwable t) {
            return false;
        }
    }

    @PluginMethod
    public void showPicker(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            boolean ok = false;
            try {
                Class<?> c = Class.forName("androidx.mediarouter.app.SystemOutputSwitcherDialogController");
                Object r = c.getMethod("showDialog", Context.class).invoke(null, getActivity());
                ok = Boolean.TRUE.equals(r);
            } catch (Throwable t) { ok = false; }
            if (!ok && Build.VERSION.SDK_INT >= 30) {
                Intent i = new Intent("android.settings.panel.action.MEDIA_OUTPUT");
                i.putExtra("com.android.settings.panel.extra.PACKAGE_NAME", getContext().getPackageName());
                ok = tryStart(i);
            }
            String how = ok ? "picker" : "bluetooth";
            if (!ok) ok = tryStart(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));
            JSObject res = new JSObject();
            res.put("shown", ok);
            res.put("how", how);
            call.resolve(res);
        });
    }

    @PluginMethod
    public void openBluetooth(PluginCall call) {
        getActivity().runOnUiThread(() -> {
            boolean ok = tryStart(new Intent(Settings.ACTION_BLUETOOTH_SETTINGS));
            JSObject res = new JSObject();
            res.put("shown", ok);
            call.resolve(res);
        });
    }
}
