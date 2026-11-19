# Roboders — rakip incelemesi

Asıl rakip Roboders'in, yani babanın bugün kullandığı programın incelemesi.

Roboders babanın bugün fiilen kullandığı program (kullanıcı, 2026-10-08).
Özellik bilgisinin ikinci kaynağı [ASC.md](ASC.md).

**Ürünün adı `Roboders`**, `Robodersi` değil — ikincisi Türkçenin belirtme
hâli. Bu dosyanın adı da o yüzden `ROBODERS.md`.

> **DURUM: R5 bitti, R6'nın araçları hazır (Tur 0, 2026-10-08), canlı tur ve R7 BAŞLAMADI.** Aşağıdakilerin tamamı ürünün
> **kendi tanıtım sayfasından** okundu. Programın **içi görülmedi** — ve
> görülemez de, sebebi aşağıda. Yani bu dosya bir **özellik envanteri
> değil**, envanterin önündeki kapının tarifi.
>
> Son güncelleme: 2026-10-08 · Kaynak: <https://roboders.com/>

---

## Ne olduğu — ölçülen

| Soru | Cevap |
|---|---|
| Ne tür bir şey | **Web uygulaması**, bulut tabanlı. İndirilen bir program yok |
| Erişim | Tarayıcı, her cihazdan |
| Hesap | **Zorunlu.** Demo bile kayıt istiyor |
| Deneme | **5 gün ücretsiz**, kredi kartı istemiyor (`Ücretsiz Dene`) |
| Fiyat | MİNİ ₺1.499,99 · MİDİ ₺2.999,99 · MAXİ ₺4.649,99 **aylık**, KDV dahil |
| Sınırlar | MİNİ 5 proje / 20 öğretmen · MİDİ 10 / 40 · MAXİ 30 / 100 |
| Yıllık | %75 indirim iddiası |

**Konumlanması bizim tam tersimiz, ve bu bir gözlem, bir eleştiri değil:**
onların ilk satırı `Kurulum Gerektirmez` + `Bulut Tabanlı Altyapı` + `Her
Yerden ve Her Cihazdan Erişim`. Bizim o günkü 1–3. ilkelerimiz tam olarak bunun
karşıtıydı: çift tıkla çalışır · sunucu yok · internet gerekmez. 2026-10-08'de
sunucusuz ve çevrimdışı ilkeleri bağlayıcı olmaktan çıktı
([PRINCIPLES.md](PRINCIPLES.md)). Kurulmadan açılan yol ise babanın eski makinesi
yüzünden kalıyor. Yani Roboders'in mimarisinden bir parça (bir servise gönderme
gibi) artık bir ilke yüzünden reddedilmiyor, ama yine ölçülerek alınıyor.

## Tanıtım sayfasının saydığı yetenekler

Sayfanın kendi kelimeleriyle:

- `Bulut Tabanlı Altyapı` · `Mobil ve Ekran Duyarlı Tasarım` ·
  `Kullanıcı Dostu Arayüz` · `Kurulum Gerektirmez` ·
  `Her Yerden ve Her Cihazdan Erişim` · `Eyotek ile Tam Uyumlu Entegrasyon`
- Otomatik ders programı oluşturma ve yönetme
- **Birden çok proje**, her biri ayrı çalışma alanı
- Eyotek'ten öğretmen/sınıf/ders/derslik **içe aktarma**, biten programı
  Eyotek'e **geri gönderme**
- **Ayrı ayrı raporlar: ders · sınıf · öğretmen · derslik programı**
- **Öğretmenlere e-posta ile dağıtım**
- Bütün programlar için yazdırma
- Kullanıcı yönetimi: 1 ana kullanıcı + 3 sınırlı kullanıcı
- Uzak masaüstü desteği ve canlı eğitim

## Uygulamanın İÇİ — fotoğraftan görüldü (2026-08-31)

Kullanıcı `docs/Örnek Fotolar/` altına **33 telefon fotoğrafı** koydu
(2026-08-27 09:53–10:06) ve bir kısmı Roboders'in **çalışan hâli**, babanın
kendi verisiyle. Yani aşağıdakiler tanıtım metni değil, **ekran**.

**Canlı hesaba dokunmadan görüldü** — güvenlik sözleşmesinin en iyi hâli.

### Kabuk

```
roboders        · Projeler · Hesabım        [TR] [koyu tema] [çalıştır] [çıkış]
────────────────────────────────────────────────────────────────────────────
(i)  • Oluştur   • Yayınla   • Yazdır      [5 yuvarlak simge]  [X] [🔗] [✨] [⧉]
                                                        [ Oluştur ] [ ✓ Kaydet ]
```

- **Üç fazlı akış:** `Oluştur → Yayınla → Yazdır`. Bizde böyle bir faz yok;
  program hep canlı. Onlarda **yayınlama** ayrı bir adım, ve raporlar/e-posta
  ondan sonra geliyor.
- **`Kaydet` AÇIK bir düğme.** Bizde kayıt otomatik (400 ms). Bu, ilke 5'in
  bizim lehimize olan tarafı.
- Sağdaki pembe `Oluştur` = otomatik dizme (robot simgesi).
- **Koyu tema var**, dil seçici var.

### Izgara

- **Satır = SINIF** (`410A` · `411A` · `412B` · `413B` · `414D` · `415D` ·
  `430E` · `431E` · `432F` · `450C` · `451C` · `510A` · `511A` · `530D` ·
  `531D` · `310G` · `311G` · `320H` · `433F` · `453H`), sütun = gün × saat.
  **Bizde satır = öğretmen** (sınıfa geçilebiliyor). Sınıf adı **kod + derslik
  harfi** birleşik — bizim `ClassGroup.roomId`'mizin ta kendisi.
- **Kart = ders kısaltması + öğretmen kısaltması** (`MAT1 AV` · `Türkç DE` ·
  `Kimya İSAY` · `GEO KY`). Bizim kart biçimimizle **aynı fikir**.
- **Renk BRANŞA göre**, öğretmene göre değil. Bizde tersi (ekranda hep
  öğretmen rengi). Bu, `B4.2`'nin *"neye göre boyanacağı seçilebilsin"*
  maddesini doğruluyor: rakip başka bir eksen seçmiş.
- **Kapalı saatler pembe `x`** ile, ve **çok fazlalar** — babanın okulunda
  kapalılık kuralın kendisi. Bizim gri taramamızın karşılığı.
- **Altta havuz** var: `410A Kim` · `412B Tür` · `415D Kimya` · `432F Tür`…
  Yani bekleyen kartlar tepsisi **onlarda da alta konmuş** — bizim
  2026-08-27'de ölçerek verdiğimiz kararla aynı yer.

### Raporlar

- **`Sınıf Çarşaf Liste`** görüldü: bütün sınıflar tek sayfada, her hücrede
  **saat + ders + öğretmenin TAM adı**, branşa göre renkli. Bu tam olarak
  `B3.5`, ve artık neye benzemesi gerektiği de belli.

### Görülmeyen — ve tahmin edilmeyecek

Kısıt tanımlama ekranları · öğretmen/sınıf/ders giriş formları · ayarlar ·
`Yayınla` fazının ne yaptığı · e-posta dağıtım ekranı · Eyotek aktarımı.
Bunlar `R6`'nın işi ve **boş bırakılıyorlar** (tuzak 65 · 101).

## Bize ne söylüyor — ilk okuma

Bunlar **karar değil**, R8'e girecek adaylar.

| Onlarda | Bizde | Not |
|---|---|---|
| Birden çok proje | **var** — plan kitaplığı | Aynı fikir |
| Öğretmenlere e-posta ile dağıtım | **yok** → `B3.4`, `B3.8` | Rakip de yapıyor: madde güçlendi. Baba istiyor (2026-10-08). Nasıl yaptıkları açık soru, aşağıda |
| Yazdırma | **var** | |
| Ders · sınıf · öğretmen raporu | **var** (sınıf + öğretmen) | |
| **Derslik programı raporu** | **YOK** | **Yeni aday.** Kâğıda "G dersliğinde bu hafta ne var" diye bakan bir sayfa bizde hiç yok |
| **Ders bazlı rapor** | **YOK** | Ne olduğu belirsiz — ekran görülmeden yazılmaz |
| Eyotek içe/dışa aktarma | yok → `B3.8` | 2026-08-31'de "olmayacak" yazıyordu. 2026-10-08'de baba Eyotek'e gönderme istedi ve onu engelleyen ilke kalktı. İçe aktarma talebi → `B6.2` (aSc XML) |
| Çok kullanıcı / yetki | yok | "Yapılmıyor" listesinden 2026-10-08'de çıktı, istenmedi |
| Bulut | yok | İlke 2026-10-08'de kalktı, istenmedi (TODO §8a'daki sorular açık) |
| Mobil | yok | [PRINCIPLES.md](PRINCIPLES.md)'in "Şu an yapılmıyor" listesinde |

## Roboders'in KENDİ ÇIKTISI, babanın gerçek verisiyle (2026-09-12)

Kullanıcı `docs/RoboDers/Roboders - Print class Weekly Timetable.pdf` dosyasını
koydu: Roboders'in babanın kendi okulu için ürettiği baskı, 12.09.2026 17:23
damgalı. Bu şimdiye kadarki en değerli rakip kaydı, çünkü ilk kez aynı girdi
üstünde iki programın çıktısı karşılaştırılabiliyor.

Dosyadan okunanlar, hepsi doğrudan görülerek:

- **On sekiz sayfa, A4 yatay.** Günde üç sayfa, altı gün. Başlığı `BRY YKS` ve
  `Teacher Wall Poster`, yani satırlar öğretmen sütunlar saat.
- **Öğretmen kısaltmalarının on beşi babanın Mozaik dosyasındakilerle aynı**
  (`AS AV AÖ DE İA KY RY SD HE AG MÇ MB NU GÇ ED`). Üçü başka adla duruyor: Mozaik'teki
  `YM`, `YK` ve `YG` burada `NB`, `NÇ` ve `Mehme`. 2026-09-12'de bundan "iki programa
  aynı veri girilmiş" diye çıkarılmıştı; 2026-09-24'te ölçülünce tutmadı (aşağıda).
- **Hücrede üç şey var:** saat aralığı (`16:50 - 18:20`), branş, ve sınıf artı
  derslik birleşik (`310G`, `414D`). Birleşik yazım babanın kâğıttaki
  alışkanlığıyla aynı, ve bizde `B4.15` ile `B4.3b`'nin konusu.
- **Bloklar birleşmiş hücre olarak çiziliyor**, en uzunu üç saat
  (`16:50 - 19:10 İngilizce 450C`).
- **Üreticisi `Skia/PDF m152`,** yani Roboders'in baskısı da bir tarayıcı
  baskısı. Bizimkiyle aynı yol, farklı tasarım.

Üç yere bakıyor. `R7`'nin rapor ailesi satırları artık bir ekran görmüş sayılır.
`B4.4` ile Bölüm 3 için karşılaştırılacak gerçek bir kâğıt var. Ve en önemlisi
§0'ın en üstteki işine, ama o gün yazıldığı gibi değil: bu çıktı Roboders'teki
verinin çözülebilir olduğunun kanıtı, Mozaik'teki verinin değil.

### Hücre hücre karşılaştırma (2026-09-24)

Baskı `pdftotext -bbox-layout` ile ayrıştırıldı: 217 blok, her biri öğretmen, gün,
saat aralığı ve sınıfıyla. Saat aralıkları Mozaik'in zil düzeniyle ders saatine
çevrildi ve babanın Mozaik planına konup bizim kısıt motorumuzla denetlendi.

- **Sınıfların kapalı saatleri birebir tutuyor.** Hiçbir blok bir sınıfın kapalı
  saatinde değil, yani gün eşlemesi ve sınıf pencereleri iki programda aynı.
- **Öğretmen müsaitliği tutmuyor.** 21 hücrede Roboders, Mozaik'te kapalı olan bir
  öğretmen saatine ders koymuş: KY Cumartesi 9 saat, GÇ Cumartesi 10 saat, AS Pazar
  1. ve 2. saat.
- **Bir kural tutmuyor.** AS Pazar günü 9 saat giriyor, Mozaik'te günlük sınırı 8.
- **Ders listesi küçük farklarla ayrışıyor.** Roboders'te bir sınıf fazla (`210Z`,
  AS, MB ve DE'den beş blok). 413B ve 414D'de MÇ ile MB'nin saatleri yer
  değiştirmiş (3↔2), 415D'nin geometrisini KY yerine `Mehme` veriyor.

Mozaik'teki veri olduğu gibi **kurulamıyor**: OR-Tools CP-SAT 0,1 saniyede
kanıtlıyor. Kurallar sabit kalırsa dört öğretmen saatini açmak yetiyor, ayrıntı ve
babaya giden soru [TODO.md](TODO.md) B5.8 ve §8b'de. Roboders'teki açık saatlerle
aynı veriyi Mozaik'in çözücüsü 2026-09-24'ten beri yaklaşık bir saniyede diziyor
(tuzak 122 ve 125).

## ⛔ R6 GÜVENLİK SÖZLEŞMESİ — SALT OKUNUR, İSTİSNASIZ

> **Hesaptaki veri babanın GERÇEK verisi ve ASLA değiştirilmeyecek.**
> Kullanıcı, 2026-08-31: *"sakın bir şeyleri değiştirme roboderste onlar
> babamın ve değiştirilmemesi gerekiyor asla. Yanlışlık bile yapma."*

Bu bir tercih değil bir **kapı**. Roboders bir bulut uygulaması: orada yapılan
bir değişikliğin `Ctrl+Z`'si yok, yerel bir yedeği yok, ve bizim elimizde
geri alma yolu yok. Bir tıklama bir dönemi götürebilir.

**Turun tek izni: BAKMAK.**

| Serbest | Yasak |
|---|---|
| Sayfa/sekme arası **gezinme** | `Kaydet` · `Sil` · `Ekle` · `Yeni` · `Oluştur` |
| Menü **açmak** (yazmayan) | `Dağıt` · `Dağıtımı başlat` · otomatik dizme |
| **Ekran görüntüsü** almak | `Gönder` · e-posta dağıtımı |
| DOM **anlık görüntüsü** okumak | `Eyotek'e aktar` · içe/dışa aktarma |
| Salt okunur raporlara bakmak | **Herhangi bir forma yazmak** |
| | Sürükle-bırak · hücreye tıklama |

**Üç ek kural:**

1. **Şüphe varsa tıklanmaz, sorulur.** Bir düğmenin yazıp yazmadığı belirsizse
   o düğme basılmaz. Envanterin bir satırı eksik kalması, babanın programının
   bir satırının değişmesinden **ucuzdur**.
2. **Bir diyalog açıldıysa `İptal`/`Kapat` ile çıkılır**, asla `Tamam` ile.
3. **Yazma yolu olan bir ekranda oyalanılmaz.** Görüntü alınır, çıkılır.

**Bu yüzden Roboders envanteri aSc'ninki kadar derin OLMAYACAK, ve bu kabul
edilmiş bir bedel.** aSc'de kendi kurduğumuz sahte bir okulda her düğmeye
basabiliyorduk; burada gerçek bir okulun canlı verisi var. Eksik kalan her
şey `R7`'de **"görülmedi"** diye işaretlenir — tahmin edilerek doldurulmaz
(tuzak 65 · 101).

## R6'nın önündeki engeller

**HESAP VAR** (kullanıcı, 2026-08-31). Yani ilk yazdığım engel — hesap
açılması ve 5 günlük sayacın hemen başlaması — **düştü**. `R6` artık bir
kayıt işi değil, bir **oturum** işi.

Kalan iki engel, ikisi de erişimle ilgili değil **yöntemle**:

1. **Playwright bu depoda görünür kuruluyor.** `.mcp.json`:
   `@playwright/mcp --browser chromium`, `--headless` **yok**. Yani R6 ekranda
   bir Chromium penceresi açar ve odağı alır — kullanıcı başka bir iş
   yaparken koşturulamaz. Bu bir zamanlama kararı. MCP tarayıcısı Roboders
   korumasından da geçmez, o yüzden Roboders'e hiç açılmaz (tuzak 145).
2. **Oturum nasıl açılacak?** Şifrenin sohbete yazılmasına gerek yok ve
   yazılmamalı: pencere açıldığında kullanıcı kendi giriyor, sonra gezinme
   devralınıyor. Alternatifi, hâlihazırda açık bir oturumun kullanılması.

**Karşılaştırma hâlâ geçerli:** aSc bu makinede kuruluydu (`C:\TimeTables`),
süresizdi ve 19 bölümün 528 yardım konusu **dosya olarak** elimizdeydi.
Roboders'te bunların hiçbiri yok — ne yerel kurulum, ne yardım dökümü. Yani
Roboders'in envanteri **yalnız ekrana bakarak** çıkacak, ve turun eksiksiz
olması aSc'dekinden daha önemli: geri dönüp "dosyaya bakayım" diyeceğimiz bir
yer yok.

**Bilinmeyen ve R6'dan önce sorulacak:** hesap **ücretli bir plan mı, yoksa
sürmekte olan bir deneme mi**. İkincisiyse turun kaç günü kaldığı turun
kapsamını belirler.

## R6'nın araçları — Tur 0 (2026-10-08)

Sözleşme artık kodla tutuluyor. Playwright MCP Roboders için **kullanılmaz**: bizim
korumamızdan geçmiyor. Tur yalnız şu üç betikle yapılır, ve Roboders'e gitmeden önce
korumanın kanıtı koşulur:

```
npx playwright test e2e/roboders-koruma.spec.ts   # koruma yerel sunucuya karşı yeşil mi
node scripts/roboders/giris.mjs                    # kullanıcı kendisi girer, oturum saklanır
node scripts/roboders/gez.mjs                      # korumalı, adım adım gezinti
node scripts/roboders/gez.mjs --oto --tiklama 40 --dakika 10 [--alan /yol]
                                                   # korumalı, kendi başına (Tur 0b)
node scripts/roboders/giris.mjs --sil              # tur bitince oturum silinir

# Eyotek: aynı betikler --hedef eyotek ile, ve --alan zorunlu
node scripts/roboders/giris.mjs --hedef eyotek
node scripts/roboders/gez.mjs --hedef eyotek --alan /yol [--oto ...]
node scripts/roboders/giris.mjs --hedef eyotek --sil
```

- **Giriş** (`giris.mjs`) korumasız tek pencere, çünkü giriş bir POST. Betik hiçbir
  şeye tıklamaz ve yazmaz. Şifre kullanıcının klavyesinden Roboders'in formuna gider,
  koda, dosyaya ya da sohbete hiç uğramaz. Oturum `scratch/roboders/oturum.json`'da,
  yalnız bu kullanıcı okuyabilir. Görülmedi: Roboders oturumu `sessionStorage`'da
  tutuyorsa saklanan oturum ikinci pencerede açılmaz.
- **Koruma** (`koruma.mjs`), dört katman. Sayfanın içinde, her çerçevede sayfanın
  betiklerinden önce: yazan fetch ve XHR reddedilir, `sendBeacon` boşa çıkar, sayfa
  çıkışını dinleyemez (tuzak 144). Ağda: yalnız GET ve HEAD çıkar, WebSocket açılmaz,
  service worker koşmaz. Adreste: yazan bir kelime taşıyan GET de durur. Tıklamada:
  adı yazan bir öğe, tablo hücresi, form alanı, sürüklenebilir öğe ve formu gönderen
  düğme reddedilir. Reddedilen her şey `scratch/roboders/engellenen-<tarih>.jsonl`'a
  yazılır: yöntem, sorgusuz adres ve sebep, isteğin gövdesi hiçbir zaman.
- **Gezinti** (`gez.mjs`): `git`, `tikla`, `foto`, `oku`, `geri`, `kapat`. Yazan,
  dolduran, sürükleyen ya da tuşa basan bir komut yok. Her tıklama hedefin adını
  gösterip "e" bekler, hedef tek olmalıdır. Sayfa başına bir görüntü, döngü yok.
  Tur bir sayfayı değil tarayıcıyı kapatarak biter.
- **Otomatik mod** (`gez.mjs --oto`, `otomatik.mjs`, Tur 0b, 2026-10-09). Kullanıcı her
  tıklamanın başında duramadığı için dikkat kodda. Kendiliğinden yalnız gezinme olduğu
  gösterilebilen şeye tıklar: aynı sitede bir sayfaya giden bağlantı (yeni pencere,
  indirme, `javascript:`, adresinde yazan kelime ve `--alan` dışı hariç), sekme, kendisi
  böyle bir bağlantı olan menü öğesi ve menü açan düğme (`aria-haspopup` menü, liste ya
  da ağaç; ya da `aria-expanded="false"`; pencere açan `dialog` değil). Her biri ayrıca
  tıklama kuralından (hücre, form, sürükleme, gönderen düğme, yazan kelime, adsız)
  geçer. Gerisine tıklanmaz ve sorulmaz: sebebiyle "atlandı" listesine girer, liste tur
  sonunda `scratch/roboders/notlar/oto-<zaman>.md`'de. Her tıklamanın öncesi ve sonrası
  ekran görüntüsü `scratch/roboders/ekran/oto-<zaman>/`'de. Ağ koruması aynı. Diyalog
  çıkarsa (koruma onu "İptal"le kapatır), yeni bir pencere açılırsa, tıklama ya da süre
  sınırına gelinirse tur durur. Görünmez (headless) koşar, odağı almaz (tuzak 145).
  Giriş her turun başında yine elle; şifre hiçbir yerde saklanmaz.
- **Görüntüler ve notlar** yalnız `scratch/roboders/ekran/` ve `scratch/roboders/notlar/` altında: depo
  herkese açık ve görüntülerde babanın gerçek verisi var. Bu dosyaya yazılan notlarda
  öğretmenler yalnız kısaltmasıyla geçer.
- **Kanıt.** `e2e/roboders-koruma.spec.ts` yargıç olarak sunucunun sayacını kullanıyor.
  Mutasyonla sınandı: ağ kuralı, sayfa katmanı, WebSocket yönlendirmesi, tıklama kuralı,
  diyalog dinleyicisi ve sayfa katmanının günlüğü bozulunca kırmızı. Service worker
  engeli tek başına bozulunca yeşil kalıyor, çünkü router service worker'ın isteğini de
  durduruyor (ölçüldü, TESTFINDINGS 2026-10-08). Otomatik mod için beş test daha
  (2026-10-09): deneme sayfasında yasak her öğe tıklanırsa sunucuya bir iz gönderiyor ve
  hiçbir iz gelmiyor, izinli olanların izleri geliyor, GET dışında istek yok; diyalog,
  tıklama sınırı ve süre sınırı turu durduruyor. On üç mutasyonun on üçü kırmızıya döndü
  (her şeye izin, tıklama kuralı yok, yeni pencere, site, adres kelimesi, indirme, alan,
  `dialog`'u menü saymak, her düğmeyi menü saymak, diyalog, tıklama sınırı, süre sınırı,
  ekran görüntüsü).
- **Eyotek ayarı** (2026-10-09, Eyotek turunun hazırlığı; Eyotek açılmadı). Aynı üç
  betik `--hedef eyotek` ile Eyotek'e ayarlanır (`koruma.mjs`, `HEDEFLER`); oturum,
  günlük, görüntü ve notlar `scratch/eyotek/` altında. Ayar yalnız ekler, hiçbir kuralı
  gevşetmez. (1) Eyotek'in kendi yazan kelimeleri ortak listenin üstüne: not, kayıt
  (*kaydı* için `kayd`), SMS, mesaj, bildirim, duyuru, yoklama, devamsızlık, ödeme,
  tahsil, tahakkuk, fatura, borç, taksit, makbuz, iade, iptal, satış, sınav, puan,
  karne, onay, ata, görev, izin (*izni* için `izn`), çıkış, oturum, şifre, WhatsApp.
  Geniş tutuldu (kullanıcının kararı): zararsız okumaları da durdurur, ne durduğu tur
  sonunda atlananlar listesinden okunur. (2) `--alan` zorunlu: Eyotek turu alansız
  başlamaz, ve alan ağda da tutulur, alanın dışına giden ana çerçeve gezintisi (yazılan
  adres, bağlantı, betik) hiç açılmaz; sayfanın kendi veri istekleri yalnız öteki
  kurallarla yargılanır. El turunda `git` ve `tikla` da alanı sorar. (3) Adresteki
  camelCase birleşme bir kelime başı sayılır (`OgrenciNotGir`), bu Roboders için de
  geçerli ve yalnız sıkılaştırıyor. Bilinmeyen: Eyotek'te okulun giriş adresi.
  Başlangıç herkese açık site (`www.eyotek.com.tr`), giriş elle yapılır; uygulama
  başka bir alan adındaysa `HEDEFLER.eyotek.site` tek satırla değişir.
  Kanıt aynı dosyada, yerel sunucuya karşı, beş test: Eyotek'in kelimeleri ve
  Roboders'in onlardan etkilenmediği, alansız turun başlamadığı (ve açık bağlam
  bırakmadığı), alanın dışının yazılan adresle de betikle de açılmadığı ama alanın
  içinin ve sayfanın veri isteğinin açıldığı, otomatik turun yalnız alanın içindeki
  gezinmeye tıkladığı. On mutasyonun onu kırmızı (iki kelime, Eyotek listesinin yok
  sayılması, camelCase, ağdaki alan, üst çerçeve, iki "alan zorunlu" kapısı, otomatik
  kararın listesi ve alanı). Hazırlıkta bulunan bir test kusuru: deneme sayfasındaki
  üç işaret (`y-kaydet`, `y-menu-sil`, `y-kaldir`) korumanın kendi kelimelerini
  taşıyordu, yani ağ onları tıklansa da keserdi; nötr adlar aldılar ve her işaretin
  korumadan geçtiğini soran bir test eklendi.

**Canlı yarı bekliyor.** Roboders aynı anda iki oturumda birini kapatmıyor (babanın
gözlemi, 2026-10-08); tur ilk girişten sonra babanın oturumunun düşmediğini yine
doğrular. Yeni cihaz uyarısı bilinmiyor. Eyotek ve e-posta akışına kullanıcı ile
birlikte bakılacak, ve tur onun "başla" demesine kadar Roboders'i açmıyor. Babanın
Eyotek hesabı da var; inceleme boyunca Roboders'e de Eyotek'e de yazılmaz.

## Doğrulanmamış — R7b'de DÜŞTÜ (2026-08-31)

Aramada `nöbet`, `kulüp` ve *"bir derse bir ana öğretmen ve birden çok yardımcı
öğretmen"* satırları çıkmıştı, kaynağı **büyük ihtimalle Eyotek'in kendi modül
sayfaları** sanılıyordu — Roboders'in değil, Eyotek Roboders'in entegre olduğu
okul yönetim sistemi.

**Ölçüldü, hipotez doğrulandı.** `site:roboders.com` ile kısıtlanmış arama
(`nöbet kulüp yardımcı öğretmen`) **sıfır sonuç** verdi — bu üç kavramdan
hiçbiri `roboders.com`'un kendi sayfalarında geçmiyor. Sınırsız aramada çıkan
sonuçların **hiçbiri** `roboders.com` değildi; hepsi `eyotek.com.tr`'nin kendi
modül sayfalarıydı (`Ders ve Nöbet Programı Modülü`, `Sorum Var`, `Öğrenci`,
`Kullanıcı Yetkilendirme` gibi) ve web aramasının kendi özet cümleleri bu
sayfaların içeriğini Roboders'e ait gibi **birbirine karıştırıyordu** —
hiçbirinin doğrudan alıntısı ya da `roboders.com` kaynağı yoktu.

**Sonuç: üçü de Roboders envanterinden düşer.** `roboders.com`'un tek gerçek
sayfasında (`R5`'te ölçüldü, `/ozellikler` 404) bu üç özellik hiç
geçmiyor — bu, aracın kendisinde olmadığı anlamına gelmez, yalnızca **tanıtım
sayfasından çıkarılamayacağı** anlamına gelir. `R6` (canlı hesap turu)
bunları yine de görebilir, ama tahmin edilerek buraya yazılmayacaklar
(tuzak 65 · 101).

> **Nöbet ayrıca babaya sorulacak bir soru** (§8b) ve cevabı Eyotek'in bir
> modülü olmasından çıkmaz — babanın okulunda nöbet varsa, o ihtiyaç
> Roboders'in sunup sunmadığından bağımsız olarak Mozaik'e girebilir.

## Açık sorular — gönderme (2026-10-08)

Baba, Roboders'te tek tıkla her öğretmenin kendi programının Eyotek sistemine
gittiğini söylüyor, ve Mozaik'ten öğretmenlere e-postayla da göndermek istiyor
([TODO.md](TODO.md) B3.8). Bunun Roboders'te nasıl yapıldığı **görülmedi**:
"Görülmeyen" bölümündeki `Yayınla` fazı, e-posta dağıtım ekranı ve Eyotek aktarımı
hâlâ boş. Tahmin edilmeyecek, R6'da ya da babaya sorularak cevaplanacak:

- Tek tık neyi gönderiyor? Bir dosya mı (PDF, görsel), bir bağlantı mı, Eyotek'in
  içinde bir kayıt mı?
- Eyotek'e giden yol Roboders'in kendi sunucusundan mı geçiyor, okulun Eyotek
  hesabıyla mı?
- E-posta dağıtımı Roboders'in sunucusundan mı gidiyor, kullanıcının kendi posta
  hesabından mı? Öğretmenin e-posta adresi nerede tutuluyor: Roboders'te mi,
  Eyotek'ten mi geliyor?
- Eyotek'in dışarıya açık bir arayüzü (API) var mı, ve Roboders'ten başka bir
  programa açık mı? (Herkese açık sayfalarda bulunamadı, aşağıda.)

### Tur 1, web yarısı (2026-10-08): Eyotek'in kendi sayfalarından

Yalnız herkese açık sayfalar okundu, `roboders.com`'a gidilmedi. Alıntılar sayfanın ham
HTML'inde birebir doğrulandı (yazımları sayfadaki gibi).

- **Roboders ile Eyotek aynı şirketin ürünleri (Turtek Yazılım).** Eyotek'in modül
  sayfası (`eyotek.com.tr/moduller/ders-nobet-programi`): *"Firmamıza ait olan Roboders
  bulut ders dağıtım robotu ile tam entegre çalışır."* Haberler sayfası (`/yenilikler`,
  "ROBODERS ENTEGRASYONU", 05.06.2025): *"yine şirketimiz tarafından üretilen Roboders
  (Bulut Ders Dağıtım Robotu)"*. Turtek'in projeler sayfası Roboders'i aynı listede
  sayıyor. Yani "tek tıkla Eyotek'e" bir kardeş ürün entegrasyonu; yukarıdaki "Eyotek
  Roboders'in entegre olduğu okul yönetim sistemi" cümlesi doğru ama eksikti.
- **Aktarım iki yönlü.** Aynı sayfa: *"Eyotek sistemde bulunan dersler, öğretmenler,
  sınıflar ve derslikler, Roboders sisteme otomatik aktarilabilmekte, daha sonra
  Roboders sistemde üretilen ders programı da Eyotek sisteme otomatik olarak
  aktarilabilmektedir."* Eyotek'in kendisi dizmiyor: *"Eyotek sistem otomatik ders
  programı yapmaz."*
- **Öğretmen programını Eyotek'te görüyor:** *"Öğretmen Ders Programları
  kullanıcıların sistemlerine yansıtılır. Ayrıca çıktı alınabilir."*; *"Öğrenci, veli
  ve tüm personel otomatik olarak birer Eyotek kullanıcısıdır."*; mobil uygulamada
  "Personel Haftalık Çalışma Planı Görüntüleme" (`/yenilikler`).
- **Bildirim SMS ve push:** *"Gönderilen SMS iletileri kurumsal başlıklı ve
  ücretlidir."*, *"Bildirimler ise sınırsız ve ücretsizdir."* E-posta Eyotek'in hiçbir
  herkese açık sayfasında bir özellik olarak geçmiyor.
- **Dışarıya açık arayüz bulunamadı.** Ana sayfa, kurumsal, ücretler, haberler ve dört
  modül sayfasında API, webhook ya da geliştirici sayfası yok; `api.eyotek.com.tr` ve
  `destek.eyotek.com.tr`'nin DNS kaydı yok. Ders programını dosyadan **içe** alan bir
  yol yazmıyor; yalnız dışa: *"Sistemin veri içeren sayfalarında Excel dosyasına
  verileri aktarabilme özelliği vardır."* Özel istek: *"sadece size özel bir çalışma
  olacaksa özel olarak ücretlendirilir"*.
- **R7b'nin üç satırı doğrulandı:** "bir ana öğretmen, birden çok yardımcı öğretmen"
  ve nöbet cümleleri Eyotek'in modül sayfasında birebir duruyor.

Roboders'in kendi tarafı (Yayınla fazı, Eyotek'e aktar, e-posta ekranı) hâlâ
görülmedi; R6'nın canlı yarısını bekliyor. Babaya ve Turtek'e gidecek sorular
[TODO.md](TODO.md) §8b'de.

## Yeniden üretmek

R5 tamamen web'den, sessizce yapıldı — açılan bir tarayıcı penceresi yok:

```
WebSearch  "Robodersi ders programı hazırlama"   -> roboders.com bulundu
WebFetch   https://roboders.com/                 -> özellik ve fiyat dökümü
WebFetch   https://roboders.com/ozellikler       -> 404, ayrı özellik sayfası YOK
```
