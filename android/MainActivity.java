package games.takeortrap.offline;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.*;
import android.view.*;
import android.graphics.Color;
import android.net.Uri;
import java.io.*;
public class MainActivity extends Activity {
 private WebView game;
 @Override protected void onCreate(Bundle b) {
  super.onCreate(b);
  game=new WebView(this);
  game.setBackgroundColor(Color.rgb(246,243,233));
  getWindow().setStatusBarColor(Color.rgb(246,243,233));
  getWindow().setNavigationBarColor(Color.rgb(246,243,233));
  game.setSystemUiVisibility(View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR|View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR);
  android.widget.FrameLayout root=new android.widget.FrameLayout(this);root.setBackgroundColor(Color.rgb(246,243,233));root.addView(game);root.setOnApplyWindowInsetsListener((v,i)->{v.setPadding(i.getSystemWindowInsetLeft(),i.getSystemWindowInsetTop(),i.getSystemWindowInsetRight(),i.getSystemWindowInsetBottom());return i;});
  WebSettings s=game.getSettings();
  s.setJavaScriptEnabled(true);s.setDomStorageEnabled(true);
  s.setAllowFileAccess(false);s.setAllowContentAccess(false);
  game.setWebViewClient(new WebViewClient(){
   public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r){Uri uri=r.getUrl();
    if("https".equals(uri.getScheme())&&("dixit18.github.io".equals(uri.getHost())||"github.com".equals(uri.getHost()))){
     try{startActivity(new android.content.Intent(android.content.Intent.ACTION_VIEW,uri));}
     catch(android.content.ActivityNotFoundException ignored){}
    }
    return true;}
  });

  setContentView(root);
  game.loadUrl("file:///android_asset/index.html");
 }
 @Override public void onBackPressed(){
  game.evaluateJavascript("document.querySelector('dialog').open",v->{
   if("true".equals(v))game.evaluateJavascript("document.querySelector('dialog').close()",null);
   else finish();
  });
 }
 @Override protected void onPause(){game.onPause();super.onPause();}
 @Override protected void onResume(){super.onResume();game.onResume();}
 @Override protected void onDestroy(){game.destroy();super.onDestroy();}
}
