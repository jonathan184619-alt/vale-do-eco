package br.paintball.tatico;
import android.app.*;import android.content.*;import android.graphics.Color;import android.net.Uri;import android.os.*;import android.view.*;import android.webkit.*;import java.io.*;
/** Abre o jogo, que vai dentro do aplicativo, em tela cheia e na horizontal. */
public class Jogo extends Activity{
 static final String HOST="appassets.androidplatform.net";WebView w;
 static String mime(String p){return p.endsWith(".html")?"text/html":p.endsWith(".js")?"text/javascript":p.endsWith(".json")||p.endsWith(".webmanifest")?"application/json":p.endsWith(".webp")?"image/webp":p.endsWith(".mp3")?"audio/mpeg":p.endsWith(".glb")?"model/gltf-binary":"application/octet-stream";}
 @Override protected void onCreate(Bundle b){super.onCreate(b);Window win=getWindow();win.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON|WindowManager.LayoutParams.FLAG_FULLSCREEN);
  try{WindowManager.LayoutParams a=win.getAttributes();a.getClass().getField("layoutInDisplayCutoutMode").setInt(a,1);win.setAttributes(a);}catch(Exception e){}
  w=new WebView(this);w.setBackgroundColor(Color.rgb(16,20,23));w.setOverScrollMode(View.OVER_SCROLL_NEVER);w.setHapticFeedbackEnabled(false);w.setLongClickable(false);w.setOnLongClickListener(new View.OnLongClickListener(){public boolean onLongClick(View v){return true;}});
  WebSettings s=w.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);s.setMediaPlaybackRequiresUserGesture(false);s.setAllowFileAccess(false);s.setAllowContentAccess(false);s.setSupportZoom(false);s.setTextZoom(100);
  w.addJavascriptInterface(new Ponte(),"App");w.setWebChromeClient(new WebChromeClient());
  w.setWebViewClient(new WebViewClient(){
   @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest r){Uri u=r.getUrl();if(!HOST.equals(u.getHost()))return null;String p=u.getPath();p=p==null||p.length()<2?"index.html":p.substring(1);
    try{InputStream i=getAssets().open(p);String m=mime(p);return new WebResourceResponse(m,m.startsWith("text")||m.endsWith("json")?"utf-8":null,i);}catch(IOException e){return new WebResourceResponse("text/plain","utf-8",404,"Nao encontrado",null,new ByteArrayInputStream(new byte[0]));}}
   public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){return !HOST.equals(r.getUrl().getHost());}});
  setContentView(w);tela();w.loadUrl("https://"+HOST+"/index.html");}
 void tela(){getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_LAYOUT_STABLE|View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN|View.SYSTEM_UI_FLAG_HIDE_NAVIGATION|View.SYSTEM_UI_FLAG_FULLSCREEN|View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY);}
 @Override public void onWindowFocusChanged(boolean f){super.onWindowFocusChanged(f);if(f)tela();}
 @Override protected void onPause(){super.onPause();w.onPause();}
 @Override protected void onResume(){super.onResume();w.onResume();tela();}
 @Override protected void onDestroy(){w.destroy();super.onDestroy();}
 @Override public void onBackPressed(){new AlertDialog.Builder(this).setMessage("Sair do jogo?").setPositiveButton("Sair",new DialogInterface.OnClickListener(){public void onClick(DialogInterface d,int i){finish();}}).setNegativeButton("Continuar",null).show();}
 class Ponte{@JavascriptInterface public void share(final String t){runOnUiThread(new Runnable(){public void run(){Intent i=new Intent(Intent.ACTION_SEND);i.setType("text/plain");i.putExtra(Intent.EXTRA_TEXT,t);startActivity(Intent.createChooser(i,"Enviar convite"));}});}}
}
