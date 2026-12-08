package fr.savignac.inventaire.maggy;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.provider.DocumentsContract;
import android.database.Cursor;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;

@CapacitorPlugin(name="InventoryStorage")
public class InventoryStoragePlugin extends Plugin {
    private static final String[] DIRS={"Photographies","Miniatures","Factures","Plans","Enregistrements","Donnees","Sauvegardes","Exports"};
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
            Uri root=existing?parent:ensure(tree,parent,"Inventaire Maggy");
            if(existing&&child(tree,root,"Donnees")==null)throw new Exception("Sélectionnez le dossier Inventaire Maggy");
            for(String name:DIRS)ensure(tree,root,name);
            getContext().getSharedPreferences("inventory-storage",0).edit().putString("tree",tree.toString()).putString("root",root.toString()).apply();
            JSObject out=new JSObject();out.put("root",root.toString());call.resolve(out);
        }catch(Exception e){call.reject(e.getMessage(),e);}
    }
    @PluginMethod public void status(PluginCall call){
        JSObject out=new JSObject();out.put("root",getContext().getSharedPreferences("inventory-storage",0).getString("root",""));call.resolve(out);
    }
}
