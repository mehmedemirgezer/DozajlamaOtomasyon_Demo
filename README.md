# ⚖️ DozajlamaOtomasyon_Demo

**Otomatik tartım ve dozajlama sistemi.** Silolardan reçeteye göre malzeme tartan, **harman (batch) bazlı otomatik tartım sistemi** için örnek bir otomasyon projesi.
Gerçek bir saha projesinden esinlenilmiş, müşteri bilgileri, IP adresleri ve kullanıcı hesapları temizlenmiş **demo** sürümüdür.

| Katman | Teknoloji | Klasör |
|---|---|---|
| PLC | Siemens S7-1500 / S7-1200, TIA Portal V18, **SCL** | [`plc/`](plc/) |
| HMI | Exor JMobile Studio 4.7, 1280x800 dokunmatik panel | [`hmi/`](hmi/) |

![Aktüel reçete ekranı](hmi/ekran-goruntuleri/03-aktuel-recete.png)

## Özellikler
- 6 silo, her biri için **hızlı / yavaş besleme** (iki kademeli dozajlama)
- **Ön kesme (preact)** ile havadaki malzeme payının telafisi
- Kalem bazında **tolerans kontrolü**, terazi oturma süresi
- Reçete yönetimi: 10 reçete, her biri 6 kaleme kadar, harman sayısı
- Boşaltma kapağı kontrolü, zaman aşımı ve kapak arıza alarmları
- Karıştırıcı motoru: geri bildirim ve termik denetimi
- **Simülasyon modu:** Sahaya gitmeden PLCSIM ile tüm akışı test etmek için sanal terazi
- HMI: iş emri listesi, aktüel reçete, manuel silo kontrolü, aktif alarm / alarm geçmişi, kullanıcı yönetimi

## Akış

```mermaid
stateDiagram-v2
    [*] --> Hazir
    Hazir --> Kontrol: START
    Kontrol --> KalemBaslat: Reçete geçerli ve terazi boş
    Kontrol --> Hata: Reçete geçersiz / terazi dolu
    KalemBaslat --> Dozaj
    Dozaj --> KalemSonu: Tolerans içinde
    Dozaj --> Hata: Tolerans dışı / zaman aşımı
    KalemSonu --> KalemBaslat: Sıradaki kalem
    KalemSonu --> Bosaltma: Son kalem
    Bosaltma --> KapakKapat: Terazi boş + süre
    KapakKapat --> HarmanSonu: Kapak kapalı
    HarmanSonu --> Kontrol: Sıradaki harman
    HarmanSonu --> Hazir: Tüm harmanlar bitti
    Hata --> Hazir: RESET
```

Tek bir kalemin dozajlanması:

```
 Ağırlık
   ▲                                   ┌── Hedef ± Tolerans
   │                         ......▄▄▄▄▀▀▀
   │                   ▄▄▀▀▀▀  YAVAŞ   │ ← Ön kesme (OnKesmeKg)
   │             ▄▄▀▀▀▀ ← YavasEsikKg   │
   │       ▄▄▀▀▀▀  HIZLI                │ Sakinleşme → Kontrol
   └──────────────────────────────────────────► Zaman
```

## PLC programı (`plc/src`)

| Dosya | Blok | Görev |
|---|---|---|
| `01_UDT_Tipler.scl` | `typeRecete`, `typeReceteKalem`, `typeDozajParam` | Veri tipleri |
| `02_FB_Motor.scl` | `FB_Motor` | Oto/manuel motor kontrol, geri bildirim ve termik arızası |
| `03_FB_DozajKalem.scl` | `FB_DozajKalem` | Tek kalemi hızlı/yavaş besleme ile tartar |
| `04_FB_TartimSirasi.scl` | `FB_TartimSirasi` | Reçete ve harman sıralayıcısı (durum makinesi) |
| `05_FB_TeraziSimulasyon.scl` | `FB_TeraziSimulasyon` | PLCSIM için sanal terazi |
| `06_DB_Veriler.scl` | `DB_Receteler`, `DB_Sistem`, instance DB'ler | Reçeteler, HMI sinyalleri, parametreler |
| `07_OB1_Main.scl` | `Main` (OB1) | G/Ç eşleme ve blok çağrıları |

### TIA Portal'a aktarma
1. Yeni bir S7-1500 projesi oluşturun.
2. **Program blocks → External source files → Add new external file** ile `plc/src` içindeki dosyaları **numara sırasıyla** ekleyin.
3. Dosyalara sağ tıklayıp **Generate blocks from source** seçin.
4. Derleyin, PLCSIM'e yükleyin. `DB_Sistem.SimulasyonAktif = TRUE` iken terazi sanal çalışır.
5. Test: `DB_Sistem.Hmi.ReceteYukle := TRUE`, ardından `DB_Sistem.Hmi.Basla := TRUE`.

> Not: Kaynak dosyalar TIA Portal V18 SCL sözdizimine göre yazılmıştır. Sürüm farkından kaynaklanan küçük derleme uyarıları çıkabilir.

## HMI projesi (`hmi/DozajlamaOtomasyon_Demo`)
Exor **JMobile Studio** projesi. `dozajlamaotomasyon_demo.jpr` dosyasını JMobile Studio ile açın.

| Ekran | Açıklama |
|---|---|
| Ana sayfa | Aktif kalem, set / tolerans / gerçek ağırlık |
| Reçete (İş emirleri) | 10 satırlık iş emri listesi ve seçim |
| Aktüel reçete | Yüklü reçetenin kalemleri |
| Manuel silolar | 6 kefe/silo için manuel kontrol |
| Kefeler kontrol | Set ve aktüel ürün karşılaştırması |
| Aktif alarm / Alarm geçmişi | Alarm yönetimi |
| Kullanıcı paneli | Kullanıcı girişi ve yetkiler |

Ekran görüntüleri: [`hmi/ekran-goruntuleri`](hmi/ekran-goruntuleri)

> Demo notları: Derleme çıktıları (`.jmxb`, `web/`, `json/`) repoya eklenmedi, JMobile Studio projeyi açınca yeniden üretir. Kullanıcı şifreleri kaldırıldı, ilk açılışta `admin` için yeni şifre belirleyin. Lisanslı Microsoft yazı tipleri (Calibri, Cambria, Tahoma) çıkarıldı, panelde varsayılan yazı tipine düşer. HMI etiket sözlüğü örnek bir PLC projesine aittir ve `plc/` klasöründeki demo blokları ile birebir eşleşmez.

## Dokümanlar
- [G/Ç listesi](docs/io-listesi.md)
- [Alarm / hata kodları](docs/alarm-listesi.md)

## Lisans
[MIT](LICENSE)
