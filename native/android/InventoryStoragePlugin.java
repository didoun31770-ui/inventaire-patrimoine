package fr.savignac.inventaire.maggy;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.database.Cursor;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;

@CapacitorPlugin(name="InventoryStorage",permissions={@Permission(alias="microphone",strings={android.Manifest.permission.RECORD_AUDIO}),@Permission(alias="camera",strings={android.Manifest.permission.CAMERA})})
public class InventoryStoragePlugin extends Plugin {
    private String inventoryName(){return getContext().getApplicationInfo().loadLabel(getContext().getPackageManager()).toString();}
    private String archivePrefix(){return inventoryName().replaceAll("[^A-Za-z0-9_-]+","-");}
    private static final String[] DIRS={"Photographies","Miniatures","Factures","Plans","Enregistrements","Donnees","Sauvegardes","Exports"};
    @PluginMethod public void accessStatus(PluginCall call){
        JSObject out=new JSObject();out.put("microphone",getPermissionState("microphone").toString());out.put("camera",getPermissionState("camera").toString());call.resolve(out);
    }
    @PluginMethod public void authorizeAccess(PluginCall call){
        String alias=call.getString("alias","");
        if(!alias.equals("camera")&&!alias.equals("microphone")){call.reject("Autorisation inconnue");return;}
        if(getPermissionState(alias)==PermissionState.GRANTED){accessStatus(call);return;}
        requestPermissionForAlias(alias,call,"accessResult");
    }
    @PermissionCallback private void accessResult(PluginCall call){accessStatus(call);}
    @PluginMethod public void openAppSettings(PluginCall call){
        try{getActivity().startActivity(new Intent(android.provider.Settings.ACTION_APPLICATION_DETAILS_SETTINGS,Uri.parse("package:"+getContext().getPackageName())));call.resolve();}catch(Exception e){call.reject(e.getMessage(),e);}
    }
    @PluginMethod public void probeStorage(PluginCall call){
        new Thread(()->{
            Uri probe=null;JSObject out=new JSObject();
            try{
                Uri t=tree(),r=root(),parent=child(t,r,"Donnees");
                if(parent==null)throw new Exception("Dossier Donnees absent");
                byte[] expected=java.util.UUID.randomUUID().toString().getBytes(java.nio.charset.StandardCharsets.UTF_8);
                probe=DocumentsContract.createDocument(getContext().getContentResolver(),parent,"application/octet-stream","Test-acces-"+java.util.UUID.randomUUID()+".tmp");
                if(probe==null)throw new Exception("Création impossible");
                try(java.io.OutputStream stream=getContext().getContentResolver().openOutputStream(probe,"wt")){if(stream==null)throw new Exception("Écriture impossible");stream.write(expected);}
                try(java.io.InputStream stream=getContext().getContentResolver().openInputStream(probe)){if(stream==null)throw new Exception("Lecture impossible");for(byte b:expected)if(stream.read()!=(b&255))throw new Exception("Lecture différente");if(stream.read()!=-1)throw new Exception("Taille différente");}
                if(!DocumentsContract.deleteDocument(getContext().getContentResolver(),probe))throw new Exception("Nettoyage impossible");probe=null;out.put("ok",true);
            }catch(Exception e){out.put("ok",false);out.put("message",e.getMessage());}finally{if(probe!=null)try{DocumentsContract.deleteDocument(getContext().getContentResolver(),probe);}catch(Exception ignored){}}
            call.resolve(out);
        }).start();
    }
    @PluginMethod public void choose(PluginCall call) {
        Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT_TREE);
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION|Intent.FLAG_GRANT_PERSISTABLE_URI_PERMISSION|Intent.FLAG_GRANT_PREFIX_URI_PERMISSION);
        startActivityForResult(call,intent,"chosen");
    }
    private Uri child(Uri tree,Uri parent,String name) throws Exception {
        Uri children=DocumentsContract.buildChildDocumentsUriUsingTree(tree,DocumentsContract.getDocumentId(parent));
        try(Cursor c=getContext().getContentResolver().query(children,new String[]{DocumentsContract.Document.COLUMN_DOCUMENT_ID,DocumentsContract.Document.COLUMN_DISPLAY_NAME,DocumentsContract.Document.COLUMN_MIME_TYPE},null,null,null)){
            if(c==null)throw new Exception("Dossier inaccessible");
            while(c.moveToNext())if(name.equals(c.getString(1))){
                if(!DocumentsContract.Document.MIME_TYPE_DIR.equals(c.getString(2)))throw new Exception("Nom déjà utilisé : "+name);
                return DocumentsContract.buildDocumentUriUsingTree(tree,c.getString(0));
            }
        }
        return null;
    }
    private Uri ensure(Uri tree,Uri parent,String name) throws Exception {
        Uri existing=child(tree,parent,name);
        if(existing!=null)return existing;
        Uri created=DocumentsContract.createDocument(getContext().getContentResolver(),parent,DocumentsContract.Document.MIME_TYPE_DIR,name);
        if(created==null)throw new Exception("Création impossible : "+name);
        return created;
    }
    @ActivityCallback private void chosen(PluginCall call,ActivityResult result){
        if(call==null)return;
        if(result.getResultCode()!=Activity.RESULT_OK||result.getData()==null){call.reject("Sélection annulée");return;}
        try{
            Intent data=result.getData();Uri tree=data.getData();
            if(tree==null)throw new Exception("Dossier absent");
            int flags=data.getFlags()&(Intent.FLAG_GRANT_READ_URI_PERMISSION|Intent.FLAG_GRANT_WRITE_URI_PERMISSION);
            if((flags&Intent.FLAG_GRANT_WRITE_URI_PERMISSION)==0)throw new Exception("Autorisation d’écriture requise");
            getContext().getContentResolver().takePersistableUriPermission(tree,flags);
            Uri parent=DocumentsContract.buildDocumentUriUsingTree(tree,DocumentsContract.getTreeDocumentId(tree));
            boolean existing=call.getBoolean("existing",false);
            Uri root=existing?parent:ensure(tree,parent,inventoryName());
            if(existing&&child(tree,root,"Donnees")==null)throw new Exception("Sélectionnez le dossier "+inventoryName());
            for(String name:DIRS)ensure(tree,root,name);
            getContext().getSharedPreferences("inventory-storage",0).edit().putString("tree",tree.toString()).putString("root",root.toString()).apply();
            JSObject out=new JSObject();out.put("root",root.toString());call.resolve(out);
        }catch(Exception e){call.reject(e.getMessage(),e);}
    }
    private void hideMedia(Uri tree,Uri parent) throws Exception {
        Uri children=DocumentsContract.buildChildDocumentsUriUsingTree(tree,DocumentsContract.getDocumentId(parent));
        try(Cursor c=getContext().getContentResolver().query(children,new String[]{DocumentsContract.Document.COLUMN_DISPLAY_NAME},null,null,null)){
            if(c==null)throw new Exception("Dossier inaccessible");
            while(c.moveToNext())if(".nomedia".equals(c.getString(0)))return;
        }
        Uri marker=DocumentsContract.createDocument(getContext().getContentResolver(),parent,"application/octet-stream",".nomedia");
        if(marker==null)throw new Exception("Création du fichier .nomedia impossible");
    }
    @PluginMethod public void excludeGallery(PluginCall call){
        try{hideMedia(tree(),root());call.resolve();}catch(Exception e){call.reject(e.getMessage(),e);}
    }
    private Uri tree() throws Exception {
        String s=getContext().getSharedPreferences("inventory-storage",0).getString("tree","");
        if(s.isEmpty())throw new Exception("Sélectionnez un dossier");
        return Uri.parse(s);
    }
    private Uri root() throws Exception {
        String s=getContext().getSharedPreferences("inventory-storage",0).getString("root","");
        if(s.isEmpty())throw new Exception("Sélectionnez un dossier");
        return Uri.parse(s);
    }
    private Uri file(String folder,String name,boolean create,String mime) throws Exception {
        if(!java.util.Arrays.asList(DIRS).contains(folder)||!name.matches("[A-Za-z0-9._-]{1,160}")||name.equals(".")||name.equals(".."))throw new Exception("Chemin invalide");
        Uri tree=tree(),parent=ensure(tree,root(),folder);
        Uri children=DocumentsContract.buildChildDocumentsUriUsingTree(tree,DocumentsContract.getDocumentId(parent));
        try(Cursor c=getContext().getContentResolver().query(children,new String[]{DocumentsContract.Document.COLUMN_DOCUMENT_ID,DocumentsContract.Document.COLUMN_DISPLAY_NAME,DocumentsContract.Document.COLUMN_MIME_TYPE},null,null,null)){
            if(c==null)throw new Exception("Dossier inaccessible");
            while(c.moveToNext())if(name.equals(c.getString(1))){
                if(DocumentsContract.Document.MIME_TYPE_DIR.equals(c.getString(2)))throw new Exception("Fichier attendu");
                return DocumentsContract.buildDocumentUriUsingTree(tree,c.getString(0));
            }
        }
        if(!create)return null;
        Uri u=DocumentsContract.createDocument(getContext().getContentResolver(),parent,mime,name);
        if(u==null)throw new Exception("Création impossible");
        return u;
    }
    @PluginMethod public void write(PluginCall call){
        try{
            String folder=call.getString("folder",""),name=call.getString("name",""),mime=call.getString("mime","application/octet-stream");
            byte[] bytes=android.util.Base64.decode(call.getString("bytes",""),android.util.Base64.DEFAULT);
            Uri u=file(folder,name,true,mime);
            try(java.io.OutputStream out=getContext().getContentResolver().openOutputStream(u,"wt")){
                if(out==null)throw new Exception("Écriture impossible");
                out.write(bytes);out.flush();
            }
            call.resolve();
        }catch(Exception e){call.reject(e.getMessage(),e);}
    }
    @PluginMethod public void read(PluginCall call){
        try{
            Uri u=file(call.getString("folder",""),call.getString("name",""),false,"");
            JSObject result=new JSObject();result.put("exists",u!=null);
            if(u!=null){
                try(java.io.InputStream in=getContext().getContentResolver().openInputStream(u);java.io.ByteArrayOutputStream out=new java.io.ByteArrayOutputStream()){
                    if(in==null)throw new Exception("Lecture impossible");
                    byte[] buf=new byte[32768];int n;while((n=in.read(buf))!=-1)out.write(buf,0,n);
                    result.put("bytes",android.util.Base64.encodeToString(out.toByteArray(),android.util.Base64.NO_WRAP));
                }
            }
            call.resolve(result);
        }catch(Exception e){call.reject(e.getMessage(),e);}
    }
    @PluginMethod public void shareDocument(PluginCall call){
        try{
            String folder=call.getString("folder",""),name=call.getString("name",""),mime=call.getString("mime","application/octet-stream");
            Uri u=file(folder,name,false,mime);
            if(u==null)throw new Exception("Fichier introuvable");
            Intent intent=new Intent(Intent.ACTION_SEND);
            intent.setType(mime);intent.putExtra(Intent.EXTRA_STREAM,u);
            intent.setClipData(android.content.ClipData.newRawUri(name,u));
            intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            String description=call.getString("description","");
            if(!description.isEmpty())intent.putExtra(Intent.EXTRA_TEXT,description);
            getActivity().runOnUiThread(()->{try{if(Boolean.TRUE.equals(call.getBoolean("preferLens",false)) && mime.startsWith("image/")){ for(String pkg:new String[]{"com.google.ar.lens","com.google.android.googlequicksearchbox"}){try{Intent direct=new Intent(intent);direct.setPackage(pkg);getActivity().startActivity(direct);JSObject result=new JSObject();result.put("direct",true);call.resolve(result);return;}catch(android.content.ActivityNotFoundException | SecurityException ignored){}} } getActivity().startActivity(Intent.createChooser(intent,"Partager avec"));JSObject result=new JSObject();result.put("direct",false);call.resolve(result);}catch(Exception e){call.reject(e.getMessage(),e);}});
        }catch(Exception e){call.reject(e.getMessage(),e);}
    }

    @PluginMethod public void archiveInstalledApk(PluginCall call){
        try{
            android.content.pm.ApplicationInfo info=getContext().getApplicationInfo();
            if(info.splitSourceDirs!=null&&info.splitSourceDirs.length>0)
                throw new Exception("Installation fractionnée : APK autonome indisponible");
            java.io.File apk=new java.io.File(info.sourceDir);
            if(!apk.isFile()||apk.length()==0)throw new Exception("APK installé inaccessible");
            String name=archivePrefix()+"-"+System.currentTimeMillis()+".apk";
            Uri dest=file("Sauvegardes",name,true,"application/vnd.android.package-archive");
            java.security.MessageDigest digest=java.security.MessageDigest.getInstance("SHA-256");
            try(java.io.InputStream in=new java.io.FileInputStream(apk);java.io.OutputStream out=getContext().getContentResolver().openOutputStream(dest,"wt")){
                if(out==null)throw new Exception("Écriture APK impossible");
                byte[] buf=new byte[65536];int n;while((n=in.read(buf))!=-1){out.write(buf,0,n);digest.update(buf,0,n);}
            }
            byte[] expected=digest.digest();digest.reset();long size=0;
            try(java.io.InputStream in=getContext().getContentResolver().openInputStream(dest)){
                if(in==null)throw new Exception("Vérification APK impossible");
                byte[] buf=new byte[65536];int n;while((n=in.read(buf))!=-1){digest.update(buf,0,n);size+=n;}
            }
            if(size!=apk.length()||!java.security.MessageDigest.isEqual(expected,digest.digest()))throw new Exception("Copie APK altérée");
            StringBuilder hex=new StringBuilder();for(byte v:expected)hex.append(String.format(java.util.Locale.ROOT,"%02x",v&255));
            JSObject result=new JSObject();result.put("folder","Sauvegardes");result.put("name",name);result.put("size",size);result.put("sha256",hex.toString());call.resolve(result);
        }catch(Exception e){call.reject(e.getMessage(),e);}
    }

    @PluginMethod public void streamMediaArchive(PluginCall call){
        final JSArray media=call.getArray("media");
        final String metadata=call.getString("metadata");
        if(media==null||metadata==null){call.reject("Instantané absent");return;}
        new Thread(()->{
            Uri dest=null;
            try{
                long required=metadata.getBytes(java.nio.charset.StandardCharsets.UTF_8).length+1048576L;
                boolean sizeKnown=true;
                for(int i=0;i<media.length();i++){
                    org.json.JSONObject ref=media.getJSONObject(i);
                    Uri u=file(ref.getString("folder"),ref.getString("name"),false,"");
                    if(u==null)throw new Exception("Média absent");
                    long size=documentSize(u);
                    if(size<0)sizeKnown=false;else required=Math.addExact(required,Math.addExact(size,size/100+1024));
                }
                if(call.getBoolean("autonomous",false)){
                    long apkSize=new java.io.File(getContext().getApplicationInfo().sourceDir).length();
                    required=Math.addExact(required,apkSize+apkSize/100+1024);
                    for(String doc:new String[]{"notice-utilisation.pdf","guide-restauration.pdf"}){
                        try(java.io.InputStream in=getContext().getAssets().open("public/documentation/"+doc)){
                            byte[] buffer=new byte[65536];int n;long size=0;
                            while((n=in.read(buffer))!=-1)size+=n;
                            required=Math.addExact(required,size+size/100+1024);
                        }
                    }
                }
                if(sizeKnown)requireArchiveSpace(required);
                String token=java.util.UUID.randomUUID().toString();
                String name=archivePrefix()+"-"+token+".zip";
                String temporary="Export-en-cours-"+token+".zip";
                dest=file("Sauvegardes",temporary,true,"application/zip");
                org.json.JSONArray manifest=new org.json.JSONArray();
                java.util.HashSet<String> seen=new java.util.HashSet<>();
                try(java.io.OutputStream raw=getContext().getContentResolver().openOutputStream(dest,"wt")){
                    if(raw==null)throw new Exception("Écriture impossible");
                    try(java.util.zip.ZipOutputStream zip=new java.util.zip.ZipOutputStream(new java.io.BufferedOutputStream(raw))){
                        zip.setLevel(0);
                        byte[] meta=metadata.getBytes(java.nio.charset.StandardCharsets.UTF_8);
                        String metaPath="Donnees/inventaire-references.json";
                        zip.putNextEntry(new java.util.zip.ZipEntry(metaPath));zip.write(meta);zip.closeEntry();
                        manifest.put(new org.json.JSONObject().put("path",metaPath).put("size",meta.length).put("sha256",archiveHex(java.security.MessageDigest.getInstance("SHA-256").digest(meta))));
                        byte[] buf=new byte[65536];
                        for(int i=0;i<media.length();i++){
                            org.json.JSONObject ref=media.getJSONObject(i);
                            String folder=ref.getString("folder"),filename=ref.getString("name"),expected=ref.getString("digest");
                            if(!java.util.Arrays.asList("Plans","Enregistrements","Factures","Miniatures","Photographies").contains(folder)||!expected.matches("[a-f0-9]{64}")||!filename.matches("[a-f0-9]{64}\\.[a-z0-9]+")||!filename.startsWith(expected+"."))throw new Exception("Référence média invalide");
                            String path=folder+"/"+filename;
                            if(!seen.add(path))throw new Exception("Référence dupliquée");
                            Uri src=file(folder,filename,false,"");
                            if(src==null)throw new Exception("Média absent : "+filename);
                            java.security.MessageDigest digest=java.security.MessageDigest.getInstance("SHA-256");long size=0;
                            zip.putNextEntry(new java.util.zip.ZipEntry(path));
                            try(java.io.InputStream in=getContext().getContentResolver().openInputStream(src)){
                                if(in==null)throw new Exception("Lecture impossible");
                                int n;while((n=in.read(buf))!=-1){zip.write(buf,0,n);digest.update(buf,0,n);size+=n;}
                            }
                            zip.closeEntry();
                            String hash=archiveHex(digest.digest());
                            if(!expected.equals(hash))throw new Exception("Média altéré : "+filename);
                            manifest.put(new org.json.JSONObject().put("path",path).put("size",size).put("sha256",hash));
                        }
                        if(call.getBoolean("autonomous",false)){
                            android.content.pm.ApplicationInfo info=getContext().getApplicationInfo();
                            if(info.splitSourceDirs!=null&&info.splitSourceDirs.length>0)throw new Exception("APK fractionné non pris en charge");
                            String prefix="00 - Application et documentation/";
                            try(java.io.InputStream in=new java.io.FileInputStream(info.sourceDir)){
                                appendArchiveStream(zip,in,prefix+archivePrefix()+".apk",manifest,false);
                            }
                            String[][] docs={{"notice-utilisation.pdf","Notice-generale-utilisation.pdf"},{"guide-restauration.pdf","Guide-reinstallation-restauration.pdf"}};
                            for(String[] doc:docs){
                                try(java.io.InputStream in=getContext().getAssets().open("public/documentation/"+doc[0])){
                                    appendArchiveStream(zip,in,prefix+doc[1],manifest,true);
                                }
                            }
                        }
                        zip.putNextEntry(new java.util.zip.ZipEntry("manifeste-integrite.json"));
                        zip.write(new org.json.JSONObject().put("format",2).put("files",manifest).toString().getBytes(java.nio.charset.StandardCharsets.UTF_8));zip.closeEntry();
                    }
                }
                Uri renamed=DocumentsContract.renameDocument(getContext().getContentResolver(),dest,name);
                if(renamed==null)throw new Exception("Finalisation de l’archive impossible");
                dest=renamed;
                JSObject result=new JSObject();result.put("folder","Sauvegardes");result.put("name",name);result.put("mediaCount",media.length());call.resolve(result);
            }catch(Exception e){
                if(dest!=null)try{DocumentsContract.deleteDocument(getContext().getContentResolver(),dest);}catch(Exception ignored){}
                call.reject(e.getMessage(),e);
            }
        }).start();
    }
    private static void appendArchiveStream(java.util.zip.ZipOutputStream zip,java.io.InputStream in,String path,org.json.JSONArray manifest,boolean pdf) throws Exception{
        java.security.MessageDigest digest=java.security.MessageDigest.getInstance("SHA-256");
        byte[] buf=new byte[65536];long size=0;
        zip.putNextEntry(new java.util.zip.ZipEntry(path));
        if(pdf){
            byte[] header=new byte[5];new java.io.DataInputStream(in).readFully(header);
            if(!"%PDF-".equals(new String(header,java.nio.charset.StandardCharsets.US_ASCII)))throw new Exception("Notice PDF invalide : "+path);
            zip.write(header);digest.update(header);size=5;
        }
        int n;while((n=in.read(buf))!=-1){zip.write(buf,0,n);digest.update(buf,0,n);size+=n;}
        if(size==0)throw new Exception("Fichier vide : "+path);
        zip.closeEntry();
        manifest.put(new org.json.JSONObject().put("path",path).put("size",size).put("sha256",archiveHex(digest.digest())));
    }


    @PluginMethod public void listInterruptedImports(PluginCall call){
        try{
            Uri tree=tree(),parent=ensure(tree,root(),"Sauvegardes");
            Uri children=DocumentsContract.buildChildDocumentsUriUsingTree(tree,DocumentsContract.getDocumentId(parent));
            JSArray files=new JSArray();
            try(Cursor c=getContext().getContentResolver().query(children,new String[]{DocumentsContract.Document.COLUMN_DISPLAY_NAME,DocumentsContract.Document.COLUMN_MIME_TYPE,DocumentsContract.Document.COLUMN_SIZE},null,null,null)){
                if(c==null)throw new Exception("Dossier inaccessible");
                while(c.moveToNext()){
                    String name=c.getString(0);
                    if(name!=null&&name.matches("(?:Import|Export-en-cours)-[a-f0-9-]{36}\\.zip")&&!DocumentsContract.Document.MIME_TYPE_DIR.equals(c.getString(1))){
                        JSObject item=new JSObject();item.put("name",name);item.put("size",c.isNull(2)?-1:c.getLong(2));files.put(item);
                    }
                }
            }
            JSObject result=new JSObject();result.put("files",files);call.resolve(result);
        }catch(Exception e){call.reject(e.getMessage(),e);}
    }
    @PluginMethod public void discardImportedArchive(PluginCall call){
        try{
            String name=call.getString("name","");
            if(!name.matches("(?:Import|Export-en-cours)-[a-f0-9-]{36}\\.zip"))throw new Exception("Seules les copies temporaires peuvent être supprimées");
            Uri uri=file("Sauvegardes",name,false,"");
            if(uri!=null&&!DocumentsContract.deleteDocument(getContext().getContentResolver(),uri))throw new Exception("Suppression impossible");
            call.resolve();
        }catch(Exception e){call.reject(e.getMessage(),e);}
    }
    private long documentSize(Uri uri){
        try(Cursor c=getContext().getContentResolver().query(uri,new String[]{android.provider.OpenableColumns.SIZE},null,null,null)){
            if(c!=null&&c.moveToFirst()&&!c.isNull(0))return c.getLong(0);
        }catch(Exception ignored){}
        return -1;
    }
    private long archiveAvailableBytes(){
        try{
            Uri tree=tree();
            Uri roots=DocumentsContract.buildRootsUri(tree.getAuthority());
            String documentId=DocumentsContract.getTreeDocumentId(tree);
            try(Cursor c=getContext().getContentResolver().query(roots,new String[]{DocumentsContract.Root.COLUMN_DOCUMENT_ID,DocumentsContract.Root.COLUMN_AVAILABLE_BYTES},null,null,null)){
                if(c!=null)while(c.moveToNext()){
                    String rootId=c.getString(0);
                    if(rootId!=null&&!c.isNull(1)&&(documentId.equals(rootId)||(rootId.endsWith(":")&&documentId.startsWith(rootId))||documentId.startsWith(rootId+"/")))return c.getLong(1);
                }
            }
        }catch(Exception ignored){}
        return -1;
    }
    private void requireArchiveSpace(long required) throws Exception{
        long available=archiveAvailableBytes();
        if(required>=0&&available>=0&&available<required)throw new Exception("Espace de stockage insuffisant : "+required+" octets nécessaires, "+available+" disponibles");
    }
    @PluginMethod public void chooseArchive(PluginCall call){
        Intent intent=new Intent(Intent.ACTION_OPEN_DOCUMENT);
        intent.addCategory(Intent.CATEGORY_OPENABLE);
        intent.setType("*/*");
        intent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
        startActivityForResult(call,intent,"archiveChosen");
    }
    @ActivityCallback private void archiveChosen(PluginCall call,ActivityResult result){
        if(call==null)return;
        if(result.getResultCode()!=Activity.RESULT_OK||result.getData()==null||result.getData().getData()==null){call.reject("Sélection annulée");return;}
        final Uri source=result.getData().getData();
        new Thread(()->{
            Uri dest=null;
            try{
                requireArchiveSpace(documentSize(source));
                String name="Import-"+java.util.UUID.randomUUID()+".zip";
                dest=file("Sauvegardes",name,true,"application/zip");
                try(java.io.InputStream in=getContext().getContentResolver().openInputStream(source);
                    java.io.OutputStream out=getContext().getContentResolver().openOutputStream(dest,"wt")){
                    if(in==null||out==null)throw new Exception("Archive inaccessible");
                    byte[] buf=new byte[65536];int n;long size=0;
                    while((n=in.read(buf))!=-1){size+=n;if(size>101L*1024*1024*1024)throw new Exception("Archive trop volumineuse");out.write(buf,0,n);}
                    if(size==0)throw new Exception("Archive vide");
                }
                JSObject response=new JSObject();response.put("name",name);call.resolve(response);
            }catch(Exception e){
                if(dest!=null)try{DocumentsContract.deleteDocument(getContext().getContentResolver(),dest);}catch(Exception ignored){}
                call.reject(e.getMessage(),e);
            }
        }).start();
    }
    @PluginMethod public void verifyMediaArchive(PluginCall call){
        final String name=call.getString("name","");
        new Thread(()->{
            try{
                Uri src=file("Sauvegardes",name,false,"");
                if(src==null)throw new Exception("Archive absente");
                String archiveDigest=digestDocument(src);
                java.util.HashMap<String,org.json.JSONObject> actual=new java.util.HashMap<>();
                String metadata=null;
                org.json.JSONObject manifest=null;
                try(java.io.InputStream raw=getContext().getContentResolver().openInputStream(src)){
                    if(raw==null)throw new Exception("Lecture impossible");
                    try(java.util.zip.ZipInputStream zip=new java.util.zip.ZipInputStream(new java.io.BufferedInputStream(raw))){
                        java.util.zip.ZipEntry entry;byte[] buf=new byte[65536];long total=0;
                        while((entry=zip.getNextEntry())!=null){
                            String path=entry.getName();
                            if(entry.isDirectory()||actual.containsKey(path)||path.startsWith("/")||path.contains("\\")||java.util.Arrays.asList(path.split("/")).contains(".."))throw new Exception("Chemin ZIP invalide");
                            java.security.MessageDigest digest=java.security.MessageDigest.getInstance("SHA-256");
                            boolean isManifest=path.equals("manifeste-integrite.json");
                            java.io.ByteArrayOutputStream m=(isManifest||path.equals("Donnees/inventaire-references.json"))?new java.io.ByteArrayOutputStream():null;
                            if(isManifest&&manifest!=null)throw new Exception("Manifeste dupliqué");
                            long size=0;int n;
                            while((n=zip.read(buf))!=-1){
                                size+=n;total+=n;
                                if(total>100L*1024*1024*1024)throw new Exception("Archive trop volumineuse");
                                digest.update(buf,0,n);
                                if(m!=null){if(size>16L*1024*1024)throw new Exception("Manifeste trop volumineux");m.write(buf,0,n);}
                            }
                            if(isManifest)manifest=new org.json.JSONObject(m.toString("UTF-8"));
                            else {if(m!=null)metadata=m.toString("UTF-8");actual.put(path,new org.json.JSONObject().put("size",size).put("sha256",archiveHex(digest.digest())));}
                            zip.closeEntry();
                            if(actual.size()>100000)throw new Exception("Trop de fichiers");
                        }
                    }
                }
                if(manifest==null||manifest.getInt("format")!=2)throw new Exception("Manifeste absent ou incompatible");
                org.json.JSONArray files=manifest.getJSONArray("files");
                java.util.HashSet<String> seen=new java.util.HashSet<>();
                for(int i=0;i<files.length();i++){
                    org.json.JSONObject expected=files.getJSONObject(i);String path=expected.getString("path");
                    org.json.JSONObject found=actual.get(path);
                    if(!seen.add(path)||found==null||found.getLong("size")!=expected.getLong("size")||!found.getString("sha256").equals(expected.getString("sha256")))throw new Exception("Fichier absent ou altéré : "+path);
                }
                if(seen.size()!=actual.size()||!seen.contains("Donnees/inventaire-references.json"))throw new Exception("Archive incomplète");
                long missingBytes=0;
                for(String path:seen){
                    String[] parts=path.split("/",-1);
                    if(parts.length==2&&java.util.Arrays.asList("Plans","Enregistrements","Factures","Miniatures","Photographies").contains(parts[0])){
                        if(!parts[1].matches("[a-f0-9]{64}\\.[a-z0-9]+"))throw new Exception("Nom média invalide");
                        if(file(parts[0],parts[1],false,"")==null)missingBytes=Math.addExact(missingBytes,actual.get(path).getLong("size"));
                    }
                }

                if(!archiveDigest.equals(digestDocument(src)))throw new Exception("Archive modifiée pendant la vérification");
                JSObject result=new JSObject();result.put("verified",true);result.put("files",seen.size());result.put("metadata",metadata);result.put("missingBytes",missingBytes);result.put("archiveDigest",archiveDigest);call.resolve(result);
            }catch(Exception e){call.reject(e.getMessage(),e);}
        }).start();
    }

    @PluginMethod public void restoreArchiveMedia(PluginCall call){
        final String name=call.getString("name","");
        new Thread(()->{
            java.util.ArrayList<Uri> created=new java.util.ArrayList<>();
            try{
                Uri src=file("Sauvegardes",name,false,"");
                if(src==null)throw new Exception("Archive absente");
                String expectedArchive=call.getString("archiveDigest","");
                if(!expectedArchive.matches("[a-f0-9]{64}")||!expectedArchive.equals(digestDocument(src)))throw new Exception("Archive modifiée ou non vérifiée");
                requireArchiveSpace(Long.parseLong(call.getString("requiredBytes","0")));
                int restored=0,reused=0;
                java.util.HashSet<String> seen=new java.util.HashSet<>();
                try(java.io.InputStream raw=getContext().getContentResolver().openInputStream(src)){
                    if(raw==null)throw new Exception("Lecture impossible");
                    try(java.util.zip.ZipInputStream zip=new java.util.zip.ZipInputStream(new java.io.BufferedInputStream(raw))){
                        java.util.zip.ZipEntry entry;byte[] buf=new byte[65536];long total=0;
                        while((entry=zip.getNextEntry())!=null){
                            String path=entry.getName();
                            if(!seen.add(path)||seen.size()>100000)throw new Exception("Index ZIP invalide");
                            String[] parts=path.split("/",-1);
                            boolean media=parts.length==2&&java.util.Arrays.asList("Plans","Enregistrements","Factures","Miniatures","Photographies").contains(parts[0]);
                            Uri dest=null;java.io.OutputStream out=null;String expected=null;
                            if(media){
                                if(!parts[1].matches("[a-f0-9]{64}\\.[a-z0-9]+"))throw new Exception("Nom média invalide");
                                expected=parts[1].substring(0,64);
                                dest=file(parts[0],parts[1],false,"");
                                if(dest!=null){
                                    if(!expected.equals(digestDocument(dest)))throw new Exception("Média existant altéré : "+parts[1]);
                                    reused++;
                                }else{
                                    dest=file(parts[0],parts[1],true,"application/octet-stream");created.add(dest);
                                    out=getContext().getContentResolver().openOutputStream(dest,"wt");
                                    if(out==null)throw new Exception("Écriture impossible");
                                }
                            }
                            java.security.MessageDigest digest=java.security.MessageDigest.getInstance("SHA-256");
                            try(java.io.OutputStream target=out){
                                int n;while((n=zip.read(buf))!=-1){
                                    total+=n;if(total>100L*1024*1024*1024)throw new Exception("Archive trop volumineuse");
                                    if(media){digest.update(buf,0,n);if(target!=null)target.write(buf,0,n);}
                                }
                            }
                            if(media){
                                if(!expected.equals(archiveHex(digest.digest()))||!expected.equals(digestDocument(dest)))throw new Exception("Média altéré : "+path);
                                if(out!=null)restored++;
                            }
                            zip.closeEntry();
                        }
                    }
                }
                if(!expectedArchive.equals(digestDocument(src)))throw new Exception("Archive modifiée pendant la restauration");
                JSObject result=new JSObject();result.put("restored",restored);result.put("reused",reused);call.resolve(result);
            }catch(Exception e){
                for(Uri u:created)try{DocumentsContract.deleteDocument(getContext().getContentResolver(),u);}catch(Exception ignored){}
                call.reject(e.getMessage(),e);
            }
        }).start();
    }
    @PluginMethod public void verifyStoredMedia(PluginCall call){
        new Thread(()->{
            try{
                String folder=call.getString("folder",""),name=call.getString("name",""),digest=call.getString("digest","");
                if(!java.util.Arrays.asList("Plans","Enregistrements","Factures","Miniatures","Photographies").contains(folder)||!digest.matches("[a-f0-9]{64}")||!name.startsWith(digest+"."))throw new Exception("Référence invalide");
                Uri uri=file(folder,name,false,"");
                if(uri==null||!digest.equals(digestDocument(uri)))throw new Exception("Média absent ou altéré : "+name);
                JSObject result=new JSObject();result.put("verified",true);call.resolve(result);
            }catch(Exception e){call.reject(e.getMessage(),e);}
        }).start();
    }
    private String digestDocument(Uri uri) throws Exception{
        java.security.MessageDigest digest=java.security.MessageDigest.getInstance("SHA-256");
        try(java.io.InputStream in=getContext().getContentResolver().openInputStream(uri)){
            if(in==null)throw new Exception("Lecture impossible");
            byte[] buf=new byte[65536];int n;while((n=in.read(buf))!=-1)digest.update(buf,0,n);
        }
        return archiveHex(digest.digest());
    }
    private static String archiveHex(byte[] bytes){
        StringBuilder out=new StringBuilder();for(byte b:bytes)out.append(String.format(java.util.Locale.ROOT,"%02x",b&255));return out.toString();
    }
    @PluginMethod public void status(PluginCall call){
        JSObject out=new JSObject();out.put("root",getContext().getSharedPreferences("inventory-storage",0).getString("root",""));call.resolve(out);
    }
}
