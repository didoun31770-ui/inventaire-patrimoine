package fr.savignac.inventaire.maggy;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle savedInstanceState){
        registerPlugin(InventoryStoragePlugin.class);
        registerPlugin(RearCameraPlugin.class);
        super.onCreate(savedInstanceState);
    }
    @Override public void onBackPressed(){
        if(getBridge()==null||getBridge().getWebView()==null){super.onBackPressed();return;}
        getBridge().getWebView().evaluateJavascript("(function(){var ds=document.querySelectorAll('dialog[open]');if(ds.length){var d=ds[ds.length-1];var e=new Event('cancel',{cancelable:true});if(d.dispatchEvent(e)&&d.open)d.close();return true;}if(confirm('Quitter Inventaire ?'))return false;return true;})()", result->{if("false".equals(result))finish();});
    }
}
