# Alarm / Hata Kodları (`DB_Sistem.Durum.HataKodu`)

| Kod | Açıklama | Ne yapılmalı |
|---|---|---|
| 0 | Hata yok | |
| 1 | Reçete geçersiz (kalem sayısı, harman sayısı veya silo numarası hatalı) | Reçeteyi kontrol edin |
| 2 | Başlangıçta terazi boş değil | Teraziyi boşaltın, RESET |
| 3 | Kalem tolerans dışında | Gerçekleşen miktarı kontrol edin, parametreleri (ön kesme) ayarlayın |
| 4 | Dozaj zaman aşımı | Silo boş veya besleme arızası, kontrol edin |
| 5 | Boşaltma kapağı kapanmadı | Kapak ve sensörü kontrol edin |
| 9 | Acil stop basılı | Acil stop'u çözün, RESET |
