package fr.savignac.inventaire.maggy;

import android.content.Intent;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.os.Build;
import java.io.File;
import java.util.Arrays;
import java.net.URL;
import javax.net.ssl.HttpsURLConnection;
import java.io.InputStream;
import java.io.FileOutputStream;
import java.security.MessageDigest;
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

    private File downloadVerified(String version, String expectedHash) throws Exception {
        if (!version.matches("[0-9]{1,6}\\.[0-9]{1,6}(\\.[0-9]{1,6})?")
                || !expectedHash.matches("[a-fA-F0-9]{64}")) throw new SecurityException("Métadonnées invalides");
        File file = File.createTempFile("maggy-update-", ".apk", getContext().getCacheDir());
        HttpsURLConnection connection = null;
        boolean verified = false;
        try {
            URL url = new URL("https://github.com/didoun31770-ui/inventaire-patrimoine/releases/download/maggy-v"
                    + version + "/inventaire-maggy.apk");
            for (int i=0; i<5; i++) {
                String host = url.getHost();
                if (!"https".equals(url.getProtocol()) || !("github.com".equals(host)
                        || "release-assets.githubusercontent.com".equals(host)
                        || "objects.githubusercontent.com".equals(host))) throw new SecurityException("Source interdite");
                connection = (HttpsURLConnection) url.openConnection();
                connection.setInstanceFollowRedirects(false);
                connection.setConnectTimeout(15000);
                connection.setReadTimeout(30000);
                int status = connection.getResponseCode();
                if (status == 200) break;
                if (status < 300 || status >= 400) throw new java.io.IOException("HTTP " + status);
                String location = connection.getHeaderField("Location");
                connection.disconnect(); connection = null;
                if (location == null) throw new java.io.IOException("Redirection invalide");
                url = new URL(url, location);
            }
            if (connection == null || connection.getResponseCode() != 200) throw new java.io.IOException("Téléchargement indisponible");
            MessageDigest digest = MessageDigest.getInstance("SHA-256");
            long total = 0;
            try (InputStream in = connection.getInputStream(); FileOutputStream out = new FileOutputStream(file)) {
                byte[] buffer = new byte[65536]; int n;
                while ((n = in.read(buffer)) != -1) {
                    total += n;
                    if (total > 100L * 1024 * 1024) throw new java.io.IOException("APK trop volumineux");
                    digest.update(buffer, 0, n); out.write(buffer, 0, n);
                }
            }
            StringBuilder hash = new StringBuilder();
            for (byte b : digest.digest()) hash.append(String.format(java.util.Locale.ROOT, "%02x", b & 255));
            if (!hash.toString().equalsIgnoreCase(expectedHash)) throw new SecurityException("Empreinte SHA-256 différente");
            verifyCandidate(file, version);
            verified = true;
            return file;
        } finally {
            if (connection != null) connection.disconnect();
            if (!verified) file.delete();
        }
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
