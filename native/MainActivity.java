package com.ekulsurfireland.bible;

import android.os.Bundle;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        registerPlugin(AudioOutputPlugin.class);
        registerPlugin(NaturalVoicePlugin.class);
        super.onCreate(savedInstanceState);
    }
}
