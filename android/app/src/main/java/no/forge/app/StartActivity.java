package no.forge.app;

import android.net.Uri;
import com.google.androidbrowserhelper.trusted.LauncherActivity;

/** Åpner spillene i Chrome uten adresselinje (Trusted Web Activity). Framgang fra den gamle appen følger med etter #app=. */
public class StartActivity extends LauncherActivity {
    private String framgang;

    @Override
    protected boolean shouldLaunchImmediately() {
        framgang = GammelFramgang.lagret(this);
        if (framgang != null || !GammelFramgang.finnes(this)) return true;
        new GammelFramgang(this, f -> { framgang = f; launchTwa(); }).les();
        return false;
    }

    /** Sendes med hver gang: siden husker hva den har tatt inn, så ingenting går tapt om den første starten ble avbrutt. */
    @Override
    protected Uri getLaunchingUrl() {
        Uri u = super.getLaunchingUrl();
        return framgang == null || framgang.isEmpty() || u.getFragment() != null ? u : u.buildUpon().encodedFragment("app=" + framgang).build();
    }
}
