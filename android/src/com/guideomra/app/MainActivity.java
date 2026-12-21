package com.guideomra.app;

import android.Manifest;
import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.nio.charset.StandardCharsets;
import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.HashMap;
import java.util.HashSet;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.concurrent.atomic.AtomicBoolean;
import org.json.JSONObject;

/**
 * Enveloppe Android de « Ma Omra ».
 * Les pages viennent du dossier assets/www, servies à une adresse fixe : la progression (localStorage)
 * est gardée d'une version à l'autre. Les mises à jour viennent de GitHub, seulement quand un parent appuie.
 */
public class MainActivity extends Activity {
    static final String HOST = "appassets.androidplatform.net";
    static final String HOME = "https://" + HOST + "/index.html";
    static final int MIC = 3;
    WebView web;
    PermissionRequest pendingMic;
    final String key = newKey();        // connue seulement de la page de l'application
    volatile boolean useLive;           // true : une mise à jour téléchargée complète les fichiers de l'APK
    volatile JSONObject remote;         // dernière version annoncée en ligne
    final AtomicBoolean updating = new AtomicBoolean();

    static String newKey() {
        byte[] b = new byte[16];
        new SecureRandom().nextBytes(b);
        StringBuilder s = new StringBuilder();
        for (byte x : b) s.append(String.format("%02x", x));
        return s.toString();
    }

    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        web = new WebView(this);
        web.setBackgroundColor(Color.rgb(11, 16, 51));
        setContentView(web);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(false);
        s.setTextZoom(100);
        web.addJavascriptInterface(new Bridge(), "AndroidBridge");
        web.setWebViewClient(new Pages());
        web.setWebChromeClient(new Chrome());
        pickSource();
        web.loadUrl(HOME);
    }

    /* ---------- Mises à jour ----------
       version.json donne l'empreinte de chaque fichier. Seuls les fichiers qui ont changé sont téléchargés, dans files/www ;
       les autres restent ceux de l'APK. Rien n'est remplacé tant que tout n'est pas arrivé et vérifié.
       Une mise à jour coupée garde ce qui est arrivé (files/www-recus) et reprend au même endroit. */
    File liveDir() { return new File(getFilesDir(), "www"); }
    int myCode() { try { return getPackageManager().getPackageInfo(getPackageName(), 0).versionCode; } catch (Exception e) { return 0; } }
    static JSONObject json(InputStream in) { try { return new JSONObject(new String(readAll(in), StandardCharsets.UTF_8)); } catch (Exception e) { return new JSONObject(); } }
    JSONObject bundled() { try { return json(getAssets().open("www/version.json")); } catch (IOException e) { return new JSONObject(); } }
    JSONObject live() { try { return json(new FileInputStream(new File(liveDir(), "version.json"))); } catch (IOException e) { return new JSONObject(); } }
    static JSONObject files(JSONObject v) { JSONObject f = v.optJSONObject("files"); return f == null ? new JSONObject() : f; }

    void pickSource() {
        // Appareil éteint pile pendant le remplacement : on remet l'ancienne version, encore complète.
        File old = new File(getFilesDir(), "www-old");
        if (old.isDirectory()) { if (liveDir().isDirectory()) deleteAll(old); else old.renameTo(liveDir()); }
        JSONObject l = live(), b = bundled(), lf = files(l), bf = files(b);
        boolean ok = l.optInt("build") > b.optInt("build") && l.optInt("minApk") <= myCode();
        for (Iterator<String> it = lf.keys(); ok && it.hasNext(); ) {
            String n = it.next();
            ok = new File(liveDir(), n).isFile() || lf.optString(n).equals(bf.optString(n));
        }
        useLive = ok;
    }

    InputStream page(String path) throws IOException {
        File f = new File(liveDir(), path);
        return useLive && f.isFile() ? new FileInputStream(f) : getAssets().open("www/" + path);
    }

    // Fichiers à télécharger pour passer à la version r.
    List<String> toFetch(JSONObject r) throws IOException {
        JSONObject rf = files(r), bf = files(bundled()), lf = files(live());
        List<String> l = new ArrayList<>();
        for (Iterator<String> it = rf.keys(); it.hasNext(); ) {
            String n = it.next();
            if (!n.matches("[A-Za-z0-9._-]+(/[A-Za-z0-9._-]+)*") || n.contains("..")) throw new IOException("nom refusé");
            String h = rf.optString(n);
            if (h.equals(bf.optString(n)) || (h.equals(lf.optString(n)) && new File(liveDir(), n).isFile())) continue;
            l.add(n);
        }
        return l;
    }

    // Bouton « Vérifier » : lit seulement la version annoncée en ligne.
    void checkUpdate() {
        JSONObject o = new JSONObject();
        try {
            String base = bundled().optString("updateUrl");
            if (base.isEmpty()) throw new IOException("pas d'adresse");
            HttpURLConnection c = Telechargement.ouvrir(base + "version.json?t=" + System.currentTimeMillis(), 0);
            int code = c.getResponseCode();
            o.put("reseau", false);     // le site a répondu : si la suite échoue, ce n'est pas le Wi-Fi
            if (code != 200) throw new IOException("HTTP " + code);
            JSONObject r = json(c.getInputStream());
            if (r.optInt("build") <= 0) throw new IOException("réponse illisible");
            remote = r;
            long size = 0;
            JSONObject sizes = r.optJSONObject("sizes");
            if (sizes != null) for (String n : toFetch(r)) size += sizes.optLong(n);
            o.put("ok", true).put("version", r.optString("version")).put("mo", Math.round(size / 1e6))
             .put("nouvelle", r.optInt("build") > (useLive ? live() : bundled()).optInt("build")).put("apk", r.optInt("minApk") > myCode());
        } catch (Exception e) { try { o.put("ok", false); } catch (Exception ignored) {} }
        js("window.__majVue && __majVue(" + o + ")");
    }

    // Bouton « Mettre à jour ».
    void installUpdate() {
        if (!updating.compareAndSet(false, true)) return;      // déjà en cours
        boolean ok = false; String why = "";
        File got = new File(getFilesDir(), "www-recus"), fresh = new File(getFilesDir(), "www-new");
        try {
            JSONObject r = remote;
            String base = bundled().optString("updateUrl");
            if (r == null || r.optInt("minApk") > myCode()) throw new Telechargement.Refus("incompatible");
            JSONObject rf = files(r), bf = files(bundled()), sizes = r.optJSONObject("sizes");
            if (sizes == null) sizes = new JSONObject();
            List<String> need = toFetch(r);
            got.mkdirs();
            // On oublie seulement les morceaux d'une version qui n'existe plus.
            Set<String> wanted = new HashSet<>();
            long total = 0, have = 0;
            for (String n : need) if (wanted.add(rf.getString(n))) total += sizes.optLong(n);
            File[] old = got.listFiles();
            if (old != null) for (File f : old) if (wanted.contains(f.getName().replace(".partiel", ""))) have += f.length(); else f.delete();
            if (getFilesDir().getUsableSpace() < 2 * total - have + 20_000_000) { why = "place"; throw new IOException("place"); }
            final long all = total; final long[] done = {0, 0};
            for (String n : need) Telechargement.chercher(base + n + "?b=" + r.optInt("build"), rf.getString(n), sizes.optLong(n), got, k -> {
                done[0] += k; long now = System.currentTimeMillis();
                if (now - done[1] > 250 || done[0] >= all) { done[1] = now; js("window.__majAvance && __majAvance(" + Math.max(0, Math.min(done[0], all)) + "," + all + ")"); }
            });
            // Tout est là et vérifié : on assemble la nouvelle version, puis on échange les dossiers d'un coup.
            deleteAll(fresh); fresh.mkdirs();
            for (Iterator<String> it = rf.keys(); it.hasNext(); ) {
                String n = it.next(), h = rf.getString(n);
                if (h.equals(bf.optString(n))) continue;
                File from = need.contains(n) ? new File(got, h) : new File(liveDir(), n), to = new File(fresh, n);
                to.getParentFile().mkdirs();
                copy(from, to);
                if (!h.equals(Telechargement.sha256(to))) throw new Telechargement.Refus("fichier abîmé : " + n);
            }
            try (FileOutputStream out = new FileOutputStream(new File(fresh, "version.json"))) { out.write(r.toString().getBytes(StandardCharsets.UTF_8)); }
            File old2 = new File(getFilesDir(), "www-old");
            deleteAll(old2);
            boolean had = liveDir().renameTo(old2);
            if (!fresh.renameTo(liveDir())) { if (had) old2.renameTo(liveDir()); throw new IOException("remplacement impossible"); }
            deleteAll(old2); deleteAll(got);
            ok = true;
        } catch (Telechargement.Refus e) { why = "fichier"; }
        catch (Exception e) {
            // Pas d'Internet : la version actuelle reste intacte, et ce qui est arrivé servira au prochain essai.
            if (why.isEmpty()) why = getFilesDir().getUsableSpace() < 5_000_000 ? "place" : "reseau";
        }
        deleteAll(fresh);
        updating.set(false);
        js("window.__majFinie && __majFinie(" + ok + ",'" + why + "')");
    }

    static void copy(File from, File to) throws IOException {
        try (InputStream in = new FileInputStream(from); FileOutputStream out = new FileOutputStream(to)) {
            byte[] b = new byte[65536];
            for (int n; (n = in.read(b)) > 0; ) out.write(b, 0, n);
        }
    }

    static void deleteAll(File f) {
        File[] kids = f.listFiles();
        if (kids != null) for (File k : kids) deleteAll(k);
        f.delete();
    }

    void js(String code) { web.post(() -> web.evaluateJavascript(code, null)); }

    class Bridge {
        @JavascriptInterface public void checkUpdate(String k) { if (key.equals(k)) new Thread(MainActivity.this::checkUpdate).start(); }
        @JavascriptInterface public void installUpdate(String k) { if (key.equals(k)) new Thread(MainActivity.this::installUpdate).start(); }
        @JavascriptInterface public void reload(String k) { if (key.equals(k)) runOnUiThread(() -> { pickSource(); web.reload(); }); }
        // L'écran reste allumé pendant un exercice.
        @JavascriptInterface public void keepAwake(String k, boolean on) { if (key.equals(k)) runOnUiThread(() -> web.setKeepScreenOn(on)); }
        // La partie Android a changé : le navigateur de la tablette télécharge le nouvel APK, le parent l'ouvre lui-même.
        @JavascriptInterface
        public void openApk(String k) {
            String u = bundled().optString("apkUrl");
            if (!key.equals(k) || !u.startsWith("https://")) return;
            runOnUiThread(() -> { try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(u))); } catch (ActivityNotFoundException ignored) {} });
        }
    }

    /* ---------- Fichiers de l'application ---------- */
    class Pages extends WebViewClient {
        @Override
        public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
            Uri u = request.getUrl();
            if (!HOST.equals(u.getHost())) return null;
            String path = u.getPath() == null || u.getPath().equals("/") ? "index.html" : u.getPath().substring(1);
            Map<String, String> h = new HashMap<>();
            h.put("Cache-Control", "no-cache");
            try {
                if (path.contains("..")) throw new IOException();
                // Le modèle d'écoute et son moteur (34 Mo) passent au fil de l'eau, sans remplir la mémoire.
                if (path.endsWith(".wasm") || path.endsWith(".onnx")) return new WebResourceResponse(mime(path), null, 200, "OK", h, page(path));
                byte[] data = readAll(page(path));
                if (path.equals("index.html")) data = new String(data, StandardCharsets.UTF_8)
                    .replace("</head>", "<script>window.CLE_PONT='" + key + "';</script></head>").getBytes(StandardCharsets.UTF_8);
                boolean son = path.endsWith(".m4a");
                String range = son ? request.getRequestHeaders().get("Range") : null;
                if (son) h.put("Accept-Ranges", "bytes");
                // Le lecteur audio demande les sons par morceaux.
                if (range != null && range.matches("bytes=\\d+-\\d*")) {
                    String[] b = range.substring(6).split("-");
                    int from = Integer.parseInt(b[0]), to = b.length > 1 ? Math.min(Integer.parseInt(b[1]), data.length - 1) : data.length - 1;
                    if (from <= to) {
                        h.put("Content-Range", "bytes " + from + "-" + to + "/" + data.length);
                        h.put("Content-Length", String.valueOf(to - from + 1));
                        return new WebResourceResponse(mime(path), null, 206, "Partial Content", h, new ByteArrayInputStream(Arrays.copyOfRange(data, from, to + 1)));
                    }
                }
                return new WebResourceResponse(mime(path), son ? null : "utf-8", 200, "OK", h, new ByteArrayInputStream(data));
            } catch (IOException e) {
                return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", h, new ByteArrayInputStream(new byte[0]));
            }
        }

        // Mémoire pleine : Android arrête la page. On la rouvre au lieu de fermer l'application.
        @Override
        public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
            recreate();
            return true;
        }

        // Les liens vers d'autres sites s'ouvrent dans le navigateur de la tablette.
        @Override
        public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
            if (!request.isForMainFrame() || HOST.equals(request.getUrl().getHost())) return false;
            try { startActivity(new Intent(Intent.ACTION_VIEW, request.getUrl())); } catch (ActivityNotFoundException ignored) {}
            return true;
        }
    }

    static String mime(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js") || p.endsWith(".mjs")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".m4a")) return "audio/mp4";
        if (p.endsWith(".wasm")) return "application/wasm";
        return "application/octet-stream";
    }

    static byte[] readAll(InputStream in) throws IOException {
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        byte[] buf = new byte[16384];
        for (int n; (n = in.read(buf)) > 0; ) out.write(buf, 0, n);
        in.close();
        return out.toByteArray();
    }

    /* ---------- Micro : demandé seulement quand l'enfant veut s'enregistrer ---------- */
    class Chrome extends WebChromeClient {
        @Override
        public void onPermissionRequest(PermissionRequest request) {
            boolean audio = Arrays.asList(request.getResources()).contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE);
            if (!audio || !HOST.equals(request.getOrigin().getHost())) { request.deny(); return; }
            if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                request.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
            } else {
                pendingMic = request;
                requestPermissions(new String[]{Manifest.permission.RECORD_AUDIO}, MIC);
            }
        }
    }

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] results) {
        if (code != MIC || pendingMic == null) return;
        if (results.length > 0 && results[0] == PackageManager.PERMISSION_GRANTED)
            pendingMic.grant(new String[]{PermissionRequest.RESOURCE_AUDIO_CAPTURE});
        else pendingMic.deny();
        pendingMic = null;
    }

    /* ---------- Cycle de vie ---------- */
    @Override
    public void onBackPressed() {
        // Le bouton retour ferme d'abord la fenêtre ouverte, puis fait comme la flèche ⬅ de la page.
        web.evaluateJavascript("window.__retour ? __retour() : 0", v -> { if (!"1".equals(v)) moveTaskToBack(true); });
    }

    // Quand on quitte l'application, tout s'arrête ; au retour, l'exercice reprend au même endroit.
    @Override protected void onPause() { super.onPause(); web.evaluateJavascript("window.__pause && __pause()", null); web.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); web.evaluateJavascript("window.__reprise && __reprise()", null); }
    @Override protected void onDestroy() { web.destroy(); super.onDestroy(); }
}
