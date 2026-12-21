package com.guideomra.app;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.security.MessageDigest;

/**
 * Télécharge un fichier et le vérifie. Une coupure de Wi-Fi, ou l'application fermée au milieu, ne fait rien perdre :
 * ce qui est arrivé reste dans « empreinte.partiel », et la suite est demandée à partir de là.
 */
final class Telechargement {
    interface Avance { void recu(long octets); }

    /** Le site a répondu, mais pas avec le bon fichier : réessayer tout de suite ne sert à rien. */
    static final class Refus extends IOException { Refus(String m) { super(m); } }

    static int[] ATTENTES = {2000, 4000, 8000, 15000};   // entre deux essais, en millisecondes

    /** Rend le fichier complet et vérifié, rangé dans dossier sous le nom de son empreinte. */
    static File chercher(String adresse, String empreinte, long taille, File dossier, Avance avance) throws IOException {
        File fini = new File(dossier, empreinte), partiel = new File(dossier, empreinte + ".partiel");
        if (fini.isFile()) { if (empreinte.equals(sha256(fini))) { avance.recu(fini.length()); return fini; } fini.delete(); }
        long vu = 0;
        for (int essai = 0, abime = 0; ; ) {
            long avant = partiel.length();
            try {
                morceau(adresse, taille, partiel, vu, avance);
                if (empreinte.equals(sha256(partiel))) {
                    if (!partiel.renameTo(fini)) throw new Refus("rangement impossible");
                    return fini;
                }
                partiel.delete(); avance.recu(-Math.max(vu, 0)); vu = 0;
                if (++abime >= 2) throw new Refus("fichier abîmé : " + adresse);
            } catch (Refus e) { throw e; }
            catch (IOException e) {
                if (dossier.getUsableSpace() < 1_000_000) throw e;
                vu = Math.max(vu, partiel.length());
                if (partiel.length() > avant) essai = 0;            // ça avance : on ne compte pas cet échec
                if (essai >= ATTENTES.length) throw e;
                try { Thread.sleep(ATTENTES[essai++]); } catch (InterruptedException i) { throw new IOException(i); }
            }
        }
    }

    // Demande la fin du fichier et l'ajoute à ce qui est déjà là. vu : octets déjà annoncés à l'écran.
    private static void morceau(String adresse, long taille, File partiel, long vu, Avance avance) throws IOException {
        long deja = partiel.length();
        if (taille > 0 && deja > taille) { partiel.delete(); deja = 0; }
        if (deja > vu) { avance.recu(deja - vu); vu = deja; }
        if (taille > 0 && deja == taille) return;
        HttpURLConnection c = ouvrir(adresse, deja);
        try {
            int code = c.getResponseCode();
            if (code == 416) { partiel.delete(); throw new IOException("reprise refusée"); }
            if (code == 404 || code == 403 || code == 410) throw new Refus("HTTP " + code);
            if (code != 200 && code != 206) throw new IOException("HTTP " + code);
            boolean suite = code == 206 && deja > 0;              // sinon le site renvoie tout le fichier
            long ecrit = suite ? deja : 0;
            try (InputStream in = c.getInputStream(); FileOutputStream out = new FileOutputStream(partiel, suite)) {
                byte[] b = new byte[32768];
                for (int n; (n = in.read(b)) > 0; ) {
                    out.write(b, 0, n); ecrit += n;
                    if (ecrit > vu) { avance.recu(ecrit - vu); vu = ecrit; }
                }
            }
            if (taille > 0 && ecrit < taille) throw new IOException("coupé");
        } finally { c.disconnect(); }
    }

    static HttpURLConnection ouvrir(String adresse, long depuis) throws IOException {
        HttpURLConnection c = (HttpURLConnection) new URL(adresse).openConnection();
        c.setConnectTimeout(10000); c.setReadTimeout(20000); c.setUseCaches(false);
        c.setRequestProperty("Accept-Encoding", "identity");      // sinon les octets reçus ne sont pas ceux du fichier
        if (depuis > 0) c.setRequestProperty("Range", "bytes=" + depuis + "-");
        return c;
    }

    static String sha256(File f) throws IOException {
        try (InputStream in = new FileInputStream(f)) {
            MessageDigest d = MessageDigest.getInstance("SHA-256");
            byte[] b = new byte[65536];
            for (int n; (n = in.read(b)) > 0; ) d.update(b, 0, n);
            StringBuilder s = new StringBuilder();
            for (byte x : d.digest()) s.append(String.format("%02x", x));
            return s.toString();
        } catch (java.security.NoSuchAlgorithmException e) { throw new IOException(e); }
    }
}
