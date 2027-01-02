package no.forge.app;

import android.annotation.SuppressLint;
import android.content.Context;
import android.os.Handler;
import android.os.Looper;
import android.util.Base64;
import android.util.Log;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.util.function.Consumer;
import java.util.zip.GZIPOutputStream;
import org.json.JSONObject;
import org.json.JSONTokener;

/** Den gamle appen (til og med 1.47) hadde spillene i en WebView. Her leses lagringen derfra én gang og legges i en fil. */
final class GammelFramgang {
    /** Adresser den gamle appen kan ha brukt. Den første som har framgang, brukes. */
    static final String[] FRA = {"https://appassets.androidplatform.net/les.html", "file:///android_asset/les.html"};
    /** Samme utvalg som forgeSky.med i index.html, unntatt Forge0-100 med navn på andre. Siden sjekker en gang til. */
    private static final String HENT = "(()=>{const d={};for(const k of Object.keys(localStorage))if(/^forge(?!\\.)/.test(k)&&!/^forge100\\./.test(k))d[k]=localStorage.getItem(k);return JSON.stringify(d)})()";
    private static final int MAKS = 400_000; // en Intent tåler under 1 MB

    private final Context c;
    private final Consumer<String> ferdig;
    private final Handler klokke = new Handler(Looper.getMainLooper());
    private WebView v;
    private int n = -1;
    private boolean slutt;

    GammelFramgang(Context c, Consumer<String> ferdig) { this.c = c; this.ferdig = ferdig; }

    private static File fil(Context c) { return new File(c.getFilesDir(), "framgang.txt"); }

    static boolean finnes(Context c) { return new File(c.getApplicationInfo().dataDir, "app_webview").exists(); }

    /** null = ikke lest ennå, tom = ingenting å ta med */
    static String lagret(Context c) {
        try { return fil(c).exists() ? new String(Files.readAllBytes(fil(c).toPath()), StandardCharsets.US_ASCII) : null; }
        catch (Exception e) { return null; }
    }

    @SuppressLint("SetJavaScriptEnabled")
    void les() {
        try {
            v = new WebView(c);
            v.getSettings().setJavaScriptEnabled(true);
            v.getSettings().setDomStorageEnabled(true);
            v.getSettings().setAllowFileAccess(true);
            v.setWebViewClient(new WebViewClient() {
                @Override
                public WebResourceResponse shouldInterceptRequest(WebView w, WebResourceRequest r) {
                    return "https".equals(r.getUrl().getScheme()) ? new WebResourceResponse("text/html", "utf-8", new ByteArrayInputStream("<!DOCTYPE html>".getBytes())) : null;
                }
                @Override
                public void onPageFinished(WebView w, String u) { if (!slutt && n >= 0 && u.equals(FRA[n])) w.evaluateJavascript(HENT, s -> svar(s)); }
            });
            klokke.postDelayed(() -> slutt(null), 8000);
            neste();
        } catch (Exception e) { Log.w("Forge", "Fikk ikke lest den gamle appen", e); slutt(null); }
    }

    private void neste() {
        if (++n < FRA.length) v.loadUrl(FRA[n]);
        else { lagre(""); slutt(""); }
    }

    private void svar(String s) {
        if (slutt) return;
        try {
            String d = (String) new JSONTokener(s).nextValue();
            if (new JSONObject(d).length() == 0) { neste(); return; }
            ByteArrayOutputStream b = new ByteArrayOutputStream();
            try (GZIPOutputStream z = new GZIPOutputStream(b)) { z.write(d.getBytes(StandardCharsets.UTF_8)); }
            String f = Base64.encodeToString(b.toByteArray(), Base64.URL_SAFE | Base64.NO_WRAP | Base64.NO_PADDING);
            if (f.length() > MAKS) { Log.w("Forge", "For mye framgang: " + f.length()); slutt(null); return; }
            lagre(f);
            slutt(f);
        } catch (Exception e) { Log.w("Forge", "Fikk ikke lest den gamle appen", e); slutt(null); }
    }

    private void lagre(String f) {
        try { Files.write(fil(c).toPath(), f.getBytes(StandardCharsets.US_ASCII)); } catch (Exception e) { Log.w("Forge", "Fikk ikke lagret", e); }
    }

    /** null = ikke lest. Appen åpner likevel, og prøver igjen neste gang. */
    private void slutt(String f) {
        if (slutt) return;
        slutt = true;
        klokke.removeCallbacksAndMessages(null);
        klokke.post(() -> { if (v != null) v.destroy(); });
        ferdig.accept(f);
    }
}
