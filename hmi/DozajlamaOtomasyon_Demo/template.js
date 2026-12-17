function kullaniciAdiYaz(me, eventInfo) {
    var w = page.getWidget("field1");
    if (!w) return;
    var kullanici = w.getProperty("value");
    if (kullanici == null) kullanici = "";
    // Local tag (PLC olmadan da calisir)
    project.setTag("DenemeKullaniciAdi", kullanici);
    // PLC tag: Ilac1_ScadaDB DB23.DBX102 String[20]
    project.setTag("Ilac_PLC-Blocks-Ilac1_ScadaDB-Ilac1_KullaniciAdi", kullanici);
    cikisBaslat();
}

// ---- PLC / test ile kullanici cikisi ----
// Yarim saniyede bir cikis bitlerine bakar. Bit 1 ise sifirlar ve cikis yaptirir.
var cikisZamanlayici = null;

function bitAktifMi(widgetAdi) {
    var w = page.getWidget(widgetAdi);
    if (!w) return false;
    var v = w.getProperty("value");
    return (v == 1 || v === true || v == "1" || v == "true");
}

function cikisKontrolEt() {
    if (bitAktifMi("fieldCikisLocal")) {
        project.setTag("DenemeCikisYap", 0);
        project.logout();
        return;
    }
    if (bitAktifMi("fieldCikisPlc")) {
        project.setTag("Ilac_PLC-Blocks-Ilac1_ScadaDB-Ilac1_KullaniciCikisYap", 0);
        project.logout();
    }
}

function cikisBaslat() {
    if (cikisZamanlayici != null) return;
    try {
        cikisZamanlayici = page.setInterval(cikisKontrolEt, 500);
    } catch (e) {
        cikisZamanlayici = null;
    }
}

// Sayfa yuklenince zamanlayiciyi otomatik baslat
try { cikisBaslat(); } catch (e) {}
