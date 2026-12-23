package fr.savignac.inventaire.maggy;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle savedInstanceState){
        registerPlugin(InventoryStoragePlugin.class);
        registerPlugin(RearCameraPlugin.class);
        registerPlugin(MaggyUpdatePlugin.class);
        super.onCreate(savedInstanceState);
    }
    @Override public void onBackPressed(){
        if(getBridge()==null||getBridge().getWebView()==null){super.onBackPressed();return;}
        getBridge().getWebView().evaluateJavascript("typeof window.inventoryBack1716 === 'function' ? window.inventoryBack1716() : true", result->{if("false".equals(result))finish();});
    }
}
