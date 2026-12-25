package fr.contremarche.b;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

/** L'appli est la page web : elle est donc toujours à jour. Tout autre lien s'ouvre dans le navigateur. */
public class Ecran extends Activity {
  private static final String HOTE = "youcefknl.github.io", CHEMIN = "/contre-marche-b/app/";
  private WebView page;

  @Override protected void onCreate(Bundle etat) {
    super.onCreate(etat);
    page = new WebView(this);
    WebSettings r = page.getSettings();
    r.setJavaScriptEnabled(true);
    r.setDomStorageEnabled(true);
    r.setAllowFileAccess(false);
    r.setAllowContentAccess(false);
    page.setWebViewClient(new WebViewClient() {
      @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest q) {
        Uri u = q.getUrl();
        boolean web = "https".equals(u.getScheme());
        if (web && HOTE.equals(u.getHost()) && u.getPath() != null && u.getPath().startsWith(CHEMIN)) return false;
        if (web) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException sansNavigateur) { /* rien à ouvrir */ }
        return true;
      }
    });
    setContentView(page);
    if (etat == null || page.restoreState(etat) == null) page.loadUrl("https://" + HOTE + CHEMIN);
  }
  @Override protected void onSaveInstanceState(Bundle etat) { super.onSaveInstanceState(etat); page.saveState(etat); }
  @Override protected void onPause() { super.onPause(); page.onPause(); }
  @Override protected void onResume() { super.onResume(); page.onResume(); }
  @Override public void onBackPressed() { if (page.canGoBack()) page.goBack(); else super.onBackPressed(); }
}
