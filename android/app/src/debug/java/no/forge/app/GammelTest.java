package no.forge.app;

import android.app.Activity;
import android.os.Bundle;
import android.util.Log;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;

/** Bare i testen: lagrer framgang slik den gamle appen gjorde. fra = nummeret i GammelFramgang.FRA. */
public class GammelTest extends Activity {
    @Override
    protected void onCreate(Bundle b) {
        super.onCreate(b);
        WebView v = new WebView(this);
        v.getSettings().setJavaScriptEnabled(true);
        v.getSettings().setDomStorageEnabled(true);
        v.getSettings().setAllowFileAccess(true);
        v.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
                return "https".equals(r.getUrl().getScheme()) ? new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream("<!DOCTYPE html>".getBytes())) : null;
            }
            @Override
            public void onPageFinished(WebView w, String u) {
                w.evaluateJavascript("localStorage['forgeslide.best']='4321';localStorage['forgewater.solved']='{\"1\":7}';localStorage['forge100.log']='[\"Kari\"]';localStorage.length", s -> Log.i("ForgeTest", "lagret " + s));
            }
        });
        setContentView(v);
        v.loadUrl(GammelFramgang.FRA[getIntent().getIntExtra("fra", 0)]);
    }
}
