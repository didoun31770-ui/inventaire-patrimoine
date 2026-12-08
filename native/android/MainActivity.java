package fr.savignac.inventaire.maggy;
import android.os.Bundle;
import com.getcapacitor.BridgeActivity;
public class MainActivity extends BridgeActivity {
    @Override public void onCreate(Bundle savedInstanceState){
        registerPlugin(InventoryStoragePlugin.class);
        registerPlugin(RearCameraPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
