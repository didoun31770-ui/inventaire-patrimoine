package fr.savignac.inventaire.maggy;

import android.content.Intent;
import android.net.Uri;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.JSObject;
import com.getcapacitor.annotation.CapacitorPlugin;

@CapacitorPlugin(name="MaggyUpdate")
public class MaggyUpdatePlugin extends Plugin {
    @PluginMethod
    public void installedVersion(PluginCall call) {
        try {
            JSObject result = new JSObject();
            result.put("version", getContext().getPackageManager()
                .getPackageInfo(getContext().getPackageName(), 0).versionName);
            call.resolve(result);
        } catch (Exception e) { call.reject("Version indisponible"); }
    }

    @PluginMethod
    public void openDownload(PluginCall call) {
        String version = call.getString("version", "");
        if (!version.matches("[0-9]{1,6}\\.[0-9]{1,6}(\\.[0-9]{1,6})?")) {
            call.reject("Version invalide"); return;
        }
        String url = "https://github.com/didoun31770-ui/inventaire-patrimoine/releases/download/maggy-v"
            + version + "/inventaire-maggy.apk";
        try {
            getActivity().startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)));
            call.resolve();
        } catch (Exception e) { call.reject("Impossible d’ouvrir le téléchargement"); }
    }
}
