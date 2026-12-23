package fr.savignac.inventaire.maggy;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import java.io.File;
import java.util.Arrays;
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

    // Only private cache files may be passed to this verification routine.
    private void verifyCandidate(File apk, String version) throws Exception {
        PackageManager pm = getContext().getPackageManager();
        int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
        PackageInfo installed = pm.getPackageInfo(getContext().getPackageName(), flags);
        PackageInfo candidate = pm.getPackageArchiveInfo(apk.getAbsolutePath(), flags);
        if (candidate == null || !installed.packageName.equals(candidate.packageName)
                || !version.equals(candidate.versionName)) throw new SecurityException("APK incompatible");
        long oldCode = Build.VERSION.SDK_INT >= 28 ? installed.getLongVersionCode() : installed.versionCode;
        long newCode = Build.VERSION.SDK_INT >= 28 ? candidate.getLongVersionCode() : candidate.versionCode;
        if (newCode <= oldCode) throw new SecurityException("Version non croissante");
        android.content.pm.Signature[] oldSignatures = Build.VERSION.SDK_INT >= 28
                ? installed.signingInfo.getApkContentsSigners() : installed.signatures;
        android.content.pm.Signature[] newSignatures = Build.VERSION.SDK_INT >= 28
                ? candidate.signingInfo.getApkContentsSigners() : candidate.signatures;
        if (oldSignatures == null || newSignatures == null || oldSignatures.length == 0
                || !Arrays.equals(oldSignatures, newSignatures)) throw new SecurityException("Signature différente");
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
