package fr.savignac.inventaire.maggy;
import android.Manifest;
import android.app.Dialog;
import android.view.ViewGroup;
import android.widget.*;
import androidx.camera.core.*;
import androidx.camera.lifecycle.ProcessCameraProvider;
import androidx.camera.view.PreviewView;
import androidx.core.content.ContextCompat;
import com.getcapacitor.*;
import com.getcapacitor.annotation.*;
import java.io.File;
@CapacitorPlugin(name="RearCamera",permissions={@Permission(alias="camera",strings={Manifest.permission.CAMERA})})
public class RearCameraPlugin extends Plugin {
 @PluginMethod public void capture(PluginCall call){
  if(getPermissionState("camera")!=PermissionState.GRANTED){requestPermissionForAlias("camera",call,"permissionResult");return;}
  show(call);
 }
 @PermissionCallback private void permissionResult(PluginCall call){if(getPermissionState("camera")==PermissionState.GRANTED)show(call);else call.reject("Autorisation caméra refusée");}
 private void show(PluginCall call){getActivity().runOnUiThread(()->{
  Dialog dialog=new Dialog(getActivity(),android.R.style.Theme_Material_Light_NoActionBar);
  LinearLayout layout=new LinearLayout(getActivity());layout.setOrientation(LinearLayout.VERTICAL);
  PreviewView view=new PreviewView(getActivity());layout.addView(view,new LinearLayout.LayoutParams(-1,0,1));
  Button shoot=new Button(getActivity());shoot.setText("Prendre la photo");shoot.setEnabled(false);layout.addView(shoot);
  Button cancel=new Button(getActivity());cancel.setText("Annuler");layout.addView(cancel);
  dialog.setContentView(layout);final boolean[] finished={false};final ProcessCameraProvider[] provider={null};
  dialog.setOnDismissListener(d->{if(provider[0]!=null)provider[0].unbindAll();if(!finished[0]){finished[0]=true;call.reject("cancel");}});
  cancel.setOnClickListener(v->dialog.dismiss());dialog.show();dialog.getWindow().setLayout(-1,-1);
  var future=ProcessCameraProvider.getInstance(getActivity());
  future.addListener(()->{try{
   if(finished[0])return;provider[0]=future.get();Preview preview=new Preview.Builder().build();preview.setSurfaceProvider(view.getSurfaceProvider());
   ImageCapture capture=new ImageCapture.Builder().setCaptureMode(ImageCapture.CAPTURE_MODE_MAXIMIZE_QUALITY).build();
   provider[0].unbindAll();provider[0].bindToLifecycle(getActivity(),CameraSelector.DEFAULT_BACK_CAMERA,preview,capture);
   shoot.setEnabled(true);shoot.setOnClickListener(v->{shoot.setEnabled(false);File file=new File(getContext().getCacheDir(),"capture-"+System.nanoTime()+".jpg");
    capture.takePicture(new ImageCapture.OutputFileOptions.Builder(file).build(),ContextCompat.getMainExecutor(getContext()),new ImageCapture.OnImageSavedCallback(){
     public void onImageSaved(ImageCapture.OutputFileResults result){if(finished[0]){file.delete();return;}finished[0]=true;JSObject out=new JSObject();out.put("path",file.getAbsolutePath());call.resolve(out);dialog.dismiss();}
     public void onError(ImageCaptureException e){if(!finished[0]){finished[0]=true;call.reject(e.getMessage(),e);}dialog.dismiss();}
    });});
  }catch(Exception e){finished[0]=true;call.reject(e.getMessage(),e);dialog.dismiss();}},ContextCompat.getMainExecutor(getContext()));
 });}
}
