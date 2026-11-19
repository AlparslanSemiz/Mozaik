# Kararlar ve denenip bırakılanlar

Duruşun ne zaman ve neden değiştiği, ve denenip bırakılan yolların tarihli kaydı.

Bu dosya baştan sona okunmak için değil, "bu neden böyle" ya da "bu daha önce
denendi mi" sorusu için var. Bir duruşun değişmesi de, bir şeyi yapmamaya karar
vermek de bir karardır: çürütülmüş bir teori kaydı olmazsa aylar sonra yeniden
üretilir ve bir iş planına dönüşür.

Kayıtlar en yeni üstte. Her kayıt ne değiştiğini ve gerekçesini söyler. Bir kuralın
yerine yenisi gelince eski kuralın kaydı silinir ve yeni kayıt onu anan bir geçmiş
satırı taşımaz: dosyada bir kuralın yalnız bugünkü hâli durur, eskisi git geçmişinde.
Denenip bırakılan bir yol **denendi** diye işaretlidir ve kalır, çünkü yeniden
denenmesini önleyen kayıt odur.

## Eski ilke numaraları

İlkeler 2026-09-11'e kadar numaralıydı ve numaralar iki kez kaydı. Eski kayıtlarda,
[WORKLOG.md](WORKLOG.md)'de, [TODO.md](TODO.md)'de ve bazı yorumlarda geçen
"ilke N" şöyle okunur (kaydın tarihine bak):

| Numara | 2026-08-24 ile 2026-08-29 arası | 2026-08-30 ile 2026-09-10 arası | Bugünkü adı |
|---|---|---|---|
| 1 | Kurulum yok | Çift tıkla çalışır | Çift tıkla çalışır |
| 2 | Sunucu yok | Sunucu yok | kaldırıldı (2026-10-08) |
| 3 | İnternet gerekmez | İnternet gerekmez | kaldırıldı (2026-10-08) |
| 4 | Türkçe, tek dil | Türkçe kaynak dildir | Türkçe kaynak dil |
| 5 | Bir dönem kullanılmadan özellik eklenmez | Veri kaybı kabul edilemez | 5 eskiden: kaldırıldı · 5 yeniden: Veri kaybı olmaz |
| 6 | Veri kaybı kabul edilemez | Kolay kullanılabilir ve yenilikçi | Veri kaybı olmaz · Kullanılabilirlik |
| 7 | Hedef makine yavaş | Şık ve modern | Hedef makine · Görsel kalite |
| 8 | yok | Hedef makine yavaş | Hedef makine |

İkinci dönemde CLAUDE.md'nin "güncelleme" bölümü hedef makineye hâlâ 7 diyordu,
yani o dönemde "ilke 7" iki şeyi kastedebilir. `DESIGN.md`'nin "İlke 7 artık bir
varsayım değil" cümlesi hedef makineyi kastediyor.

---

### 2026-11-19 · Refactor turları açık, 2026-10-24'ün teyidi

**Ne.** Alp (2026-11-19): refactor genel olarak yapılabilir. Bu yeni bir izin değil, 2026-10-24
kuralının teyidi: tur davranış değiştirmez, kendi dalında yürür, bulduğu hatayı TODO §8k'ye
yazar, veri kaybı riskinde durur. CLAUDE.md'deki "Yeni refactor turu açılmıyor (DECISIONS
2026-10-23)" cümlesini Alp 2026-10-24'te kaldırmıştı (15420c1), bir birleştirme geri getirdi
(e225856); cümle 2026-10-24'ün kuralını anıyor.

---

### 2026-11-19 · Dördüncü denetim turunun bitirilmesi (`denetim/tur4-bitir`)

2026-11-17 gecesi kesilen iki yarım commit'ten (`denetim/tur4-css` 63af984, `denetim/tur4-tsx` 3b10c18) alınanlar ve bırakılanlar. Alınmayan: reddedilen bırakmada sebebin "öbür kart eski yere geçemiyor" olması (sınıfın kendi dersi de oradaysa bu bir takas değil, hücre zaten reddedilir; cümle var olmayan bir çıkış ima ediyordu, öğretmenin o saatte başka sınıfta olduğu doğru sebep), derslik çakışmasında dersin ve öğretmenin adı ve `Son gün, tarihten önce olamaz` bildirimi (ham boyut payı: üçü birlikte ~1,5 kB, eşik yükseltilmedi), paletten `Kalanı diz`in odağı `Hepsi yerleşti`ye götürmesi (modül düzeyinde süreli bir bayrak; koşu `Hepsi yerleşti`yle bitmezse iki dakika içindeki ilgisiz bir koşu odağı çalabilirdi), koyu temada yer tutucunun soluklaştırılması (yalnız eğiklik alındı: 2026-11-15'te az gören okur için `--muted`'a yükseltilmişti) ve `? Yardım`ın dar çubuktaki hâli (site denetiminde `font-size: 0` ile çözülmüştü; yarım dalın `display: none`'ı adı erişilebilirlik ağacından da silerdi). Plan seçici yarım daldaki gibi hiç daralmayan değil: 1280'de Kaydet'i ikinci satıra itiyordu; önce okul adı, sonra seçici (en az 6rem) daralır.

---

### 2026-11-17 · Üçüncü denetim turu: davranış ve erişilebilirlik (`denetim/tur3-dav`)

Kararlar: Esc ızgaradayken ya da bildirimdeyken en yeni bildirimi kapatır; pencere, menü, tutulan sürükleme ve öneri önizlemesi Esc'i önce alır. Bildirim kapanınca (düğme, süre, Esc) odak geldiği yere döner. `Geri al`ı bir geçmiş adımı olmayan bildirim (plan değişimi) gizli "Ctrl+Z" cümlesi taşımaz. Örnek okul yüklenince adı `Plan N` olan plan `Örnek Kurs (örnek)` olur, kullanıcının verdiği ad kalır; `Geri al` adı geri verir. Sabit kartı fareyle çekmek yalnız uyarır, sürükleme kuralı değişmedi (sabit dersin sürüklenebilmesi Alp'e sorulacak). Sebep cümleleri öğretmeni tam adıyla, dersi branş adıyla söyler; takasta iki taraf gün ve saatle ayrılır. Kendi okulumla başla'da örnek planın adı o yolda değiştirilmedi: aynı turda iki plan yazması bayat kütüphaneyle plan düşürür.

### 2026-11-17 · Denetim turu 3: tek adlar ve çeviri (`denetim/tur3-metin`)

"Açık" üç şey demesin diye tema `Açık renk` / `Koyu renk`, ekran hareketleri `Tam` / `Az` / `Kapalı`
oldu; `Açık` yalnız açık saat. Yerleşmemiş saatin tek adı `bekliyor` (çip, sonuç şeridi,
`Bekleyen dersleri…` ipucu); dizilmiş saat `yerleşmiş` saat oldu. Tam yerleşince şerit `Bütün {n} saat
yerleşti` der (sayı toplam yerleşik saat). Kurallar'daki `0 = sınır yok` cümlesi kalktı, çünkü
boşluk kurallarında yanlıştı: kuralı kapatan `Seviye`yi `Yok` yapmaktır. Kesin seçeneği olmayan üç kuralda ipucu yalnız
`Programın durumu`'nda saydığını söyler; `Uyar` adı geçmez. Kapalı saatler
ipucu öğretmende ve sınıfta tek cümle. Türkçe metinde kesme `’`, tırnak `“…”`; `i18n.test.ts` iki
işareti dört sözlükte yakalar. Çeviri: `Yeniden yap` en/es/fr `Place again`/`Colocar de nuevo`/`Placer à nouveau`
(Redo ile karışmasın), de `Neu einplanen`; Almanca kapalı saat her yerde `gesperrt`, yerleştirme fiili `einplanen`;
İngilizce `tray` ve sıra sayısı için `period`; es/fr kapalı kalıbı `{ne_zaman} … para {kim}`.

---

### 2026-11-17 · İkinci denetim turu: TSX, metin, erişilebilirlik (`denetim/tur2-tsx`)

Alp'in onayıyla, denetimin ikinci turu. Kararlar: yokluğun tek kökü `yok` (`Yok olanlar`,
`Yok olan ekle…`, `{Ad} bugün yok olarak işaretle`); `Gelmeyen` ve `gelmiyor` ekrandan kalktı (SD3).
Örnek okul açıkken `Kendi okulumla başla` örneğe dokunmaz, boş bir plan açar ve örneği plan
seçicide bırakır (veri silmenin yerine ayrı plan); `Geri al` örnek plana döner ve hâlâ boş olan yeni planı
düşürür. Örnek okulun tanısı okul adı (`Örnek Kurs`), ayrı bir işaret saklanmadı. Bildirimler: aynı anda
en çok üç, fare ya da odak yalnız 30 sn'ye kadar tutar, başka bir değişiklik olunca eskisinin
`Geri al`ı kalkar. Sıra sayıları noktalı yazılır (`Salı 6. saatte kapalı`); sınıf adına ek
getirilmez (`530'da` demek sayının okunuşuna bağlı), `530 sınıfında` kaldı. Boş planın durum çipi
`empty` düzeyinde ve nötr, yeşil değil. Kişi sayfasının düğme satırı sarmalayıcısız ve işin sırasıyla.

---

### 2026-11-16 · Denetim turu: kişi sayfası, listeler, yazdır, okul bilgileri (`denetim/kisi`)

Babanın gözüyle denetim, Alp'in onayıyla. Baba programı bugün Excel'de yapıp PDF'e çevirip
öğretmenlere gönderiyor; hedef PDF'in doğrudan Mozaik'ten çıkması. Kararlar: öğretmenin sayfasında tek
tıkla `PDF kaydet` (adres ya da numara aranmaz); `Yazdır ve gönder` öğretmenlerle açılır, son seçim
saklanmaz (bir tercih daha kaydetmek bir soru daha demek); sağ ray işin sırasıyla Yazdır, Sayfa
düzeni (`Renkli bas` içinde), Sayfada ne olsun, Gönder, Çıktı özeti. `Bugün yok…` tıklamada yazmaz,
pencere açar ve yalnız `Bugün gelmiyor olarak işaretle` yazar (eski hâlde pencerede Vazgeç yoktu, bir
tıklama kayıt ve geri alma adımı bırakıyordu). Özet yalnız sorunu gösterir; tam tablolar sorun
listesinin Daha fazla'sında. K5'e not: `+ Yeni öğretmen` ve `+ Yeni sınıf` listenin sonundaki satır
olarak kalır, başlıkta bir kopyası da durur (yirmi beş adın sonu bir ekran uzakta). K1'e not: Dersler'in
Daha fazla'sı kalktı, bütün dersler sağ listenin `Hepsi` satırı; `Kurallar` başka sekmeye atladığı için
kalktı. Okul bilgileri şeridinde Planlar ve yedek ile Hakkında ayrı bir grup, Daha fazla yok. Kişi
sayfasında 2. branş, cinsiyet ve renk `Diğer bilgiler` altında katlı, ders satırındaki aktarma kutusu
satırın `…` menüsünde (17 rem'lik bir kutu her satırda sayfanın yarısıydı). Bildirimler 10 s, `Geri
al`lı 20 s. **Denenmedi, bırakıldı:** Okul bilgileri'nin Daha fazla'sına `Başlarken listesini göster`
ve `Örnek okulu yükle` koymak; ikisi bugün Başlarken ve Hakkında'da duruyor, taşımak onların onay
sorusunu da taşımak demek.

### 2026-11-16 · Program ve ızgara: elle konan sabit, Kalanı diz, tek Yeniden yap (`denetim/program`)

Denetimden çıkan ve Alp'in onayladığı (2026-11-16 22:35) sekiz değişiklik. Karar ve gerekçeler:

- **Elle konan ders kendiliğinden sabitlenir** (plan A1, S2). Sürükleyip ya da klavyeyle bırakılan
  her blok ve takasta yer değiştiren her blok, bırakıldığı yerde sabitlenir; şema aynı, var olan
  `pinned`. Bildirim `Geri al` taşır ve taşıma ile sabitleme tek adım. **Gerekçe.** Baba elle
  düzelttiğini bir sonraki dizmede kaybederse güveni gider ve "sabitlemeyi hatırla" diye ayrı bir
  iş babaya yeni bir şey öğretmek demek. **Bedeli.** Sabit kart sürüklenmez, yani bir dersi iki kez
  elle taşımak için önce raptiyeye basmak gerekir; sağ tık menüsünde `Sabitle`/`Sabitlemeyi kaldır`
  bu yüzden ilk madde.
- **Ana düğmenin tek adı `Kalanı diz`**, her durumda: boş haftada "kalan" bütün derslerdir, ilk
  dizme için ayrı bir ad (`Programı yap`) yok (SD3: bir kavram, bir ad). Sabitlenenlere ve elle
  konanlara dokunmaz. Yer değiştiren dersler sayı yerine adlarıyla söylenir (en çok üç ad ve "ve N
  ders daha"). Bekleyen ders yokken ve hafta sağlamken düğme yok, yerinde `Hepsi yerleşti` okuması:
  sönük bir ana düğme "neden basamıyorum" diye soruyordu; hafta bozuksa `Yeniden yap` (bugünkü kural).
- **Tek `Yeniden yap`.** `Başka bir dizilim` (sonra `Başka bir program yap`) düğmesi kalktı; `Yeniden
  yap` her basışta sabitlenmemişleri bir sonraki tohumla başka bir haftaya dizer. **Gerekçe.** İki
  düğme babaya "ikisi ne farklı" diye bir soru bırakıyordu ve ikisi de sabitleneni korur, sabitlenmemişi
  yeniden dizer.
- **Dizili haftada havuz gizli.** Bekleyen ders yokken çekmecenin tamamı gizlenir, ızgara yer
  kazanır; bir ders havuza dönünce geri gelir. "Hepsi yerleşti" okuması şeride taşındı.
- **Reddedilen bırakma susmaz.** Fare ile engelli bir hücreye bırakınca sebep, klavye yolunun
  `onRefuse`'uyla aynı metinle bildirim olur ve şerit çubuğunda 5,5 sn kalır.
- **Kart sağ tık menüsünün ilk maddesi `Sabitle`/`Sabitlemeyi kaldır`**, `title`'ı ne yaptığını söyler.
- **Plan kopyası Dosya ▾'da** (`Bu planın kopyası`, `Yeni dönem için kopyala`'nın yanında); Program'ın
  Daha fazla'sından kalktı. Birden çok program taşıyan eski bir dosyada aynı madde `Ayrı plan yap`
  (davranış aynı), açık programı silmek Program'ın Daha fazla'sında kaldı.
- **Soru çözüm girişi** (Alp, 2026-11-16): Öğretmen görünümünde boş hücreye tık tek maddelik küçük
  bir menü açar, `Soru çözüm saati` (iki tık, kazayla eklenmez); konan hücrede tık `Kaldır`. Kod
  sonra, plan belgesinde.

---

### 2026-11-16 · Denetim turu: tek adlar (`denetim/metin`)

Babanın gözüyle yapılan arayüz denetimi, aynı şeye ekranda iki ad verilen yerleri
buldu (SD3: her kavrama ekranda tek ad). Karar: ekranda yalnız saat sayılır, havuzun
başı, sonuç satırı ve Kontrol'ün özeti "ders" saymaz. Kapalı saat her yerde `Kapalı
saatler` ve `Açık saat`; "müsait" ve "gelemediği saatler" ekrandan kalktı. Kural
sınırını aşan şey `aşım` (ihlal değil), seviyesi `Yok`/`Tercih`/`Kesin`. Araç şeridi
`Düğme satırı`, şeridin grup etiketi `Göster`, hareket `Ekran hareketleri`.
Toplu seçim `Hepsini seç`/`Hiçbirini seçme`, "tüm/tümü" yerine `Bütün`. Kişi
sayfasında `Bugün yok…` (bir günlük yokluk), listede `Kapalı gün` (haftalık kapalı
gün). Gerekçe: ikinci bir ad, babaya ikinci bir şey öğretmek demek. Başlarken'in üç
gizleme düğmesi (`Listeyi daralt`, `Listeyi kapat`, `Bir daha gösterme`) tek düğmeye
indirilmedi: biri kayıtlı bir tercihin (`ders-programi-ilk-adimlar`) kendisi, biri
başka bir anahtar, davranış değişikliği olurdu.

---

### 2026-11-16 · Lisans MIT'ten PolyForm Noncommercial 1.0.0'a (`lisans/polyform`)

**Ne.** Bu commit'ten sonraki kod PolyForm Noncommercial License 1.0.0 altında (`LICENSE`, `package.json`, `src-tauri/Cargo.toml`, README). v2.2.0 ve öncesi MIT olarak kalır; yayınlanmış sürümlerin lisansı geri alınamaz. IBM Plex bildirimi `NOTICE`'e taşındı.

**Gerekçe.** Alp'in kararı: Mozaik ileride ticari kurumlara ("Mozaik Kurum") lisansla satılacak; kişiler, öğretmenler, kâr amacı gütmeyen ve kamu eğitim kurumları ücretsiz kullanır. Ticari lisans için iletişim: alparslansemiz.com/en/contact/.

### 2026-11-16 · Web adresinde ziyaret sayımı: Cloudflare Web Analytics, yalnız sitede (`web-analitik`)

Alp tüm sitelerimizde ziyaret ölçümü istedi ("mozaike de kur"). Neden: uygulamayı bizden başka açan var mı, bilinmiyordu (GitHub'da dış iz yok, Pages ziyaret saymıyor). Ne: `vite.site.config.ts` içindeki satır içi betik, yalnız `adres.json`'daki yeni kökende Cloudflare'in çerezsiz beacon'ını ekler. Gönderilen: sayfa adresi, gelinen sayfa, tarayıcı, ülke ve yüklenme süreleri (Web Vitals); programdan hiçbir şey. Neden böyle: `dist/index.html` (çift tıklanan) hiç almaz, site yine tek dosya kalır (`site.yml`'in `<script src=` denetimi), ağ yoksa ya da engellenirse beacon yüklenmez ve hiçbir şey değişmez, açılış ona bağlı değil. Servis çalışanı yalnız kendi kökenini işlediği için beacon önbelleğe girmez. Denenmeyen: `<script src>` ile eklemek (tek dosya denetimini gevşetirdi), çift tıklanan dosyaya koymak (orada ağ isteği hiç yok, `site.spec.ts`).

### 2026-11-16 · Eyotek kalktı

**Ne.** Eyotek'e gönderme ve Eyotek turu yapılmayacak: baba artık Eyotek kullanmıyor (Alp).
Öğretmene program yalnız Mozaik'ten gider: öğretmen PDF'i ve Öğretmene gönder (PDF,
WhatsApp, e-posta). Soru çözüm saatleri planında (S5) da Eyotek yok. Bu, 2026-10-09'un
"Turtek'e sorulmayacak; B3.8'de Eyotek e-postadan önce" kararının yerine geçer.
`scripts/roboders/`'in `--hedef eyotek` ayarı kullanılmıyor; Roboders korumasının içinde
olduğu için şimdi sökülmedi, koruma bir dahaki sefere elden geçerken çıkarılır.

**Gerekçe.** Kullanıcının bilgisi.

### 2026-11-16 · Izgaranın kapalı saati ve iğnesi çizimle, metin ve SVG değil (`hiz/acilis-2`)

- **Ne değişti.** Kapalı saatin "×"'i hücrenin arka planında iki çizgi; kartın iğnesi düğmenin
  `::before`'unda bir maske. Anlam aynı yerde: hücrenin `aria-label`'ı ("kapalı" / "müsait değil"),
  düğmenin `aria-label`'ı ve `aria-pressed`'i. Baskıda ve zorunlu renklerde çarpı yine glif
  (arka plan orada çizilmez). Çarpı glife ölçülerek çizildi, piksel piksel aynı değil (tuzak 222).
- **Bırakılan.** Kartların satır içi `background` stilini sınıfa çevirmek: satır içi kısaltma
  `background-image`'ı da sıfırlıyor, yani bir sınıfa taşımak `.card.conflict`'in köşe kamasını
  ve `.mark-opened`'ın taramasını bugün olmadıkları biçimde görünür yapabilir; bu bir görünüş
  kararı, hız işinin içinde verilmedi (WORKLOG).

---

### 2026-11-16 · Babanın gözüyle kullanılabilirlik turu: on bulgu (`sade/inceleme`)

Baba gibi tıklanan bir turun bulguları, Alp hepsini onayladı. Ters çevirdikleri ve seçilen yol:

- **Ana düğme hep işe yarar.** Bekleyen ders yokken hafta bozuksa (kapalı saatte ders, kesin kural ihlali) ana düğmenin yerinde
  `Yeniden yap` durur (sabitlenen yerinde kalır); hafta sağlamsa yerinde düğme değil `Hepsi yerleşti` okuması.
  Durum çipi bekleyen saat varken sarı (2026-11-15'ten beri "sorun değil" diye yeşildi).
- **Yeniden dizmek bir silme değil.** `Yeniden yap` ve yer değiştiren
  `Kalanı diz` silmeden-önce yuvasına yine yazar ama yuva sonraki açılışta
  önerilmez (`quiet`); bildirimleri `Önceki programa dön` der. Gerçek silmenin şeridi nötr renkte.
- **Excel yapıştırmada sütunlar tanınır.** Başlık satırı ya da hücreler (bilinen branş, ≤ 4 harf
  büyük harf kısa ad, E/K, adres); hücrelerin söylemediği eski sıraya düşer ama hiçbir zaman
  "Kısa ad"a. Önizleme eklenecek olanın tablosu, sütun başına seçimle.
- **Ad, baş harf değil.** Satır başında soyadı (on harfe kadar), kartta saat başına iki harf
  sığıyorsa soyadı; öğretmen seçicileri "Ad Soyad · Branş". Ölçülen taban (`--cell-min`) bu
  yüzden büyümesin diye sığma bir harf bütçesiyle karar veriliyor, ölçülerek değil.
- **Yazı büyüklüğü dört adlı basamak** (%100/%115/%130/%150), Görünüm'de, `?` menüsünde ve
  Ctrl+K'de. Kayıtlı eski değer (örn. %80) **en yakına çekilmiyor**, olduğu gibi çiziliyor ve en
  yakın basamak basılı görünüyor: babanın makinesinde %80 Windows ölçeklemesine karşı seçilmişti
  ve kendiliğinden büyüyen ekran istenmeyen bir sürpriz olurdu.
- **Dar üst bar bilerek iki satır:** 75em altında sekmeler kendi satırına geçer, `?` tek başına
  alta düşmez.
- **Başlarken'de derslik sorulmuyor:** okulu tanıt'ın düğmesi addan sonra öğretmene gider.
- Hakkında'da `Her şeyi sil` kendi panelinde; sitede `Güncellemeleri denetle` yok (kendini
  günceller), exe'de var; sürümün tek tarihi Sürüm satırında.

**Bedeli.** Boyut ≤ 0 B brotli şartıyla: Teknik bilgiler'den iki geliştirici cümlesi, örnek
okulun boş plandaki soru gövdesi, Müsaitlik ızgarasının paragraf ipucu (başlıkların kendi
`title`'ı var), Planlar'ın geri al cümlesi, Bütün planlar'ın içindekiler cümlesi ve yedi ölü CSS
kuralı kalktı.

### 2026-11-16 · Öğretmene PDF ve WhatsApp: dosyayı sayfa yazar, göndereni kullanıcı (B3.4, `ozellik/gonder`)

**Alp'in onayı, öntanımlar dahil:** her kâğıtta tarih açık, renk açık.

- **PDF elle yazılıyor (`pure/paper/pdf.ts`), yazdırma penceresinden değil.** Yazdırma yolu
  zaten bir PDF veriyor ("PDF olarak kaydet", dosya adı artık kişinin adı), ama baba için her
  seferinde dört adım: pencere, hedef, Kaydet, klasör. Sayfanın yazdığı dosya tek tıklama ve
  plan dosyası gibi İndirilenler'e iner (exe'de de, tuzak 132). Kütüphane yok: bir sayfa
  çizgi, kutu ve yazı 2,8 kB ham, 1,3 kB brotli; bir PDF kütüphanesi 100–300 kB. Yazı tipi
  gömülmüyor: Helvetica her okuyucuda var, Türkçe harfler Latin-5'in yerlerinde, standart
  glif adlarıyla. **Bedeli:** yazı genişliği tahmin (ölçü tablosu yok), ortalama bir kılın
  kadar kayabilir; ve bütçe aşıldı (aşağıda).
- **WhatsApp tek düğme:** önce PDF kaydedilir, sonra `https://wa.me/<numara>?text=` aynı
  tıklamanın içinde açılır (tarayıcıda yeni sekme, exe'de `whatsapp_ac` ile varsayılan
  tarayıcı; exe penceresi WhatsApp'ın sitesine dönüşmesin diye). Bir satır dosyanın adını ve
  "ataşla ekleyin"i söyler. **Bırakılan: Web Share API (dosyalı `navigator.share`).** Windows'ta
  Chrome'da var, ama numarayı seçemiyor, Windows'un paylaşım penceresi babaya yeni bir ekran,
  WebView2'de ve `file://`'da ölçülmedi.
- **E-posta yolu aynı kaldı, PDF'i ekliyor:** `mailto:` dosya taşıyamaz; düğme önce PDF'i kaydeder
  ve satır "iletiye ekleyin" der. Exe'den "ekli ileti aç" (MAPI) Windows'ta yeni bir yerel kod
  ve ölçülemeyen bir e-posta programı demek, yapılmadı.
- **Telefon State'te (şema v19; v18 İkame'nin),** e-posta ile aynı kural ve aynı KVKK notu. Yalnız kullanıcının
  tıkladığı `wa.me` bağlantısına girer; Türkiye'nin yazılış biçimleri (0532…, 532…) 90'a çevrilir.
- **Ölçülen boyut, ve aşılan bütçe:** dal, 3B ve İkame'nin üstüne +2,8 kB brotli (301,91 →
  304,68 kB, eşik 306; ham 1 168,5 → 1 178,0 kB). Bütçe 1,5 kB'tı; PDF yazıcısı tek başına 1,3 kB. Tek dosyalı derlemede
  tembel yüklenen bir parça yok (`vite-plugin-singlefile` her şeyi satır içine alır, tuzak 19),
  yani PDF yazıcısı ya pakette ya hiç yok. Karar Alp'in (WORKLOG'da seçenekler).

### 2026-11-16 · İkame ve hafta istisnası: taban haftanın üstünde tarihli bir katman (`ozellik/ikame`, şema v18)

**Karar (Alp'in önceliği "İkame ve hafta istisnası").** Taban hafta saf kalır: tarihli her
değişiklik `State.dated`'da, iki listede durur. `absent` bir öğretmenin ya da sınıfın bir tarih
aralığında gelmediğini, `covers` o tarihte bir sınıfın bir saatine kimin girdiğini (ya da
`null`, "boş geçsin") söyler. Izgara, havuz, Kontrol, kâğıt ve çözücü onu okumaz; bir tarih
geçince kayıt bir şey değiştirmez (kendiliğinden biter) ama silinmez, çünkü ikameler öğretmenin
adalet sayısı. Ayrıntı [DATA.md](DATA.md)'de.

- **Hafta istisnası.** Gezi ya da sınav haftası bir sınıfın o günlerde gelmemesi: dersleri ikame
  istemez, öğretmenleri boş sayılır. Tek bir ders de yalnız o tarih boş geçer ya da aynı günün
  boş bir saatine taşınır (`Cover.to`, koordinatörün kararı, aynı v18); taşıma başka güne değil,
  çünkü o tarihin sayfası tek günün sayfası ve hedef saati sınıfı ve öğretmeni boş olan saatler.
  Izgara o haftayı önerinin önizlemesiyle aynı yoldan, salt okunur ve işaretli çizer;
  düzenlenen hep temel hafta (`Temel haftaya dön`).
- **Öneri sırası:** o saatte ders vermeyen, başka bir saate ikame girmemiş, kendi saatlerinde
  müsait ve o gün gelmeyen olmayan öğretmenler; önce aynı branş (birinci ya da ikinci), sonra bu
  hafta en az ikameye girmiş, sonra o gün zaten okulda olan. Seçim babanındır; Mozaik kimseyi
  kendiliğinden atamaz.
- **Girişler:** kişi sayfasında `Gelmiyor…` (bugün, sayfadaki tarih değişince tek günlük yokluk
  o güne taşınır) ve Program şeridinde tek bir tarih çipi (`Bugün kim yok?`, bu hafta değişiklik
  varsa `Bu hafta: 18–22 Kasım, 3 değişiklik`). Tarih sayfasının tek ana düğmesi `Yazdır`
  (İkame listesi). Yerleri yeni dosyalarda (`ui/dated/`), aşama 3B'nin sekmelerine ve şeridine
  dokunmadan: çip Program şeridine tek satırla giriyor, 3B onu yeni şeride taşır.
- **Şema v18, ve eski kopya.** Alan sürüm artırılmadan eklenseydi eski kopya dosyayı açar ve ilk
  kayıtta alanı silerdi; artırıldığı için eski kopya "daha yeni bir sürüm" der ve dokunmaz.
- **Bırakılan:** tatil günü (`off`, bir tarihin bütün dersleri) yazıldı ve bütçe yüzünden
  çıkarıldı (koordinatör: şimdilik yok); dersi ızgarada sürükleyerek taşımak yok, taşıma tarih
  sayfasının seçicisinden.
- **Gönderme:** İkame listesi bugün yalnız basılıyor (Yazdır'dan PDF de). WhatsApp ve e-posta
  "gönder" işiyle (aşama 4).
### 2026-11-16 · Beş görev sekmesi, sorun listesi çipte, ikinci diziliş bir plan (Sadeleşme aşama 3B, K1–K3)

**Değişen (K1).** Yedi yer yerine beş iş, bu sırayla ve Alt+1..5: **Program · Öğretmenler ·
Sınıflar · Yazdır ve gönder · Okul bilgileri**. Eski sekmelerin içeriğinin gittiği yer LAYOUT
"Sekmeler"de tablo olarak. Kısaca: Okul'un dört listesinden Öğretmenler ve Sınıflar kendi
sekmesi, Derslikler ve Branşlar Okul bilgileri'nin bölümü; Dersler iki kapıdan, Öğretmenler ve
Sınıflar şeritlerinin `Dersler` düğmesi (o kişinin ders formu ve listesi), genel liste ikisinin
Daha fazla'sında (`Bütün dersler tek listede`), kişi sayfasında da `Ders gir`; Ayarlar'ın beş
bölümü ve iki liste Okul bilgileri'nde tek şeritte (`Zil ve günler · Derslikler · Branşlar ·
Kurallar · Görünüm`, Planlar ve yedek ile Hakkında Daha fazla'da). Başlarken Okul bilgileri'nin
okul verisi bölümlerinin başında; boş plan oraya açılır. **Gerekçe.** Babanın "neyin nerede
olduğunu anlayamıyorum"u: sekmeler bir işi değil bir veri türünü adlandırıyordu, ve bir öğretmenin
işi dört sekmeye dağılıyordu.

- **Müsaitlik sekmesi kalktı**, kişi sayfasına katlandı (aşama 2'den beri ızgara orada). Okul
  geneli bir düzenleme yolu **bırakılmadı**: saatler kişi kişi girilir ve listeden sayfaya bir
  tıklama; gerçek bir "herkesi birden düzenle" işi bulunmadı. Sekmenin iki kısayolu, `Bütün
  haftayı aç` ve `Bütün haftayı kapat`, kişi sayfasına geldi. "Haftanın darlığı" ısı tablosu
  kalktı: yalnız okunan bir özetti; takılmanın sebebini sorun listesi kişinin adıyla söylüyor ve
  yük tabloları orada. Saatleri gösterme tercihi (`ders-programi-musaitlik-saat`) kalktı: kişi
  sayfası saatleri hep gösteriyor; eski bir değer okunmuyor, Veriler nerede'de tarihsel satır.
- **Sekme kimlikleri saklanmıyor**: açılış veriye göre seçiliyor (ders varsa Program, yoksa Okul
  bilgileri). Taşınacak kayıtlı bir sekme yok; eski yedi kimliğin yeni yeri `toolState.ts`'teki
  `OLD_TAB`'ta.

**Değişen (K2).** Dosya ▾ → `Bu planın kopyası` yeni bir **plan** açar (açık
planın verisi ve haftası) ve üst çubuğun plan seçicisi onunla görünür. Seçenek menüsü (seçim,
kopya, boş seçenek, yeniden adlandır, sil) ve şeritteki `Seçenek` okuması kalktı; ekranda yalnız
"plan" var. Veri modeli değişmedi (`programs[]`). Birden çok seçenek taşıyan eski bir dosya
açılır: her seçeneği üst çubuk seçicisinde planın adının altında bir satır ("Plan 1 · Seçenek
2"); açık olan Dosya ▾'da `Ayrı plan yap` ile kendi adını taşıyan bir plan olur (bir kopya,
eskisi yerinde kalır; sonra her plan gibi Planlar ve yedek'te adlandırılır) ya da silinir. **Bilerek kabul edilen.** Kopya ayrı bir plan olduğu için
sonradan eklenen bir öğretmen öbürüne geçmez; iki dizilişi karşılaştırmak veri girildikten sonra
yapılan bir iş.

**Değişen (K3).** Kontrol sekmesi kalktı. Durum çipi sorun listesini açar (sağdan bir sayfa,
`ProblemList.tsx`): hüküm, haftanın sayıları, kapalı saatte kalan dersler, kural ihlalleri,
yerleşemeyen dersler, İpuçları, ve Daha fazla'da üç yük tablosu; satırların `Göster`'i listeyi
kapatıp Program'da gösterir, `Müsaitlik'te aç` `Sayfasını aç` oldu. Havuzdaki dersin sağ tık
menüsünün başında `Neden yerleşmedi?` listeyi o dersin satırında açar (sebep ve kimin sayfası),
ızgaranın satırındaki "Ayrıntı: Kontrol sekmesi." yazısı `Ayrıntı` düğmesi oldu.

**Ters çevirdikleri.** LAYOUT "Sekmeler" (yedi sekme, "Okul yalnız listeleri, Ayarlar yalnız
ayarları tutar"), "Durum çipi … Kontrol'e götürür", LAYOUT "Kontrol" ve "Müsaitlik" bölümleri,
Program şeridinin `Seçenek` grubu; DECISIONS 2026-08-27 "Dersler kendi sekmesi", 2026-08-28 "İki
sekme ve bir bölüm yeniden adlandırıldı" ve "Branşlar Okul'a, Ayarlar beş bölüm" (üçü silindi,
bu dosyanın kuralı; Branşlar'ın gerekçesi, öğretmen listeden branş seçer, bölüm sırasında
yaşıyor).

### 2026-11-16 · Açılışta ızgara ilk boyamadan sonra görünür (`hiz/acilis`)

- **Ne değişti.** Babanın haftasıyla açılışta ızgaranın tablosu ilk boyamada yerini tutar ama
  saydamdır (`data-fitting`, `opacity: 0`), `gridFit` iki tabanını ilk boyamadan sonraki karede
  yazar ve saydamlığı kaldırır (~2 kare). Kabuk
  ve havuz önce, ızgara ~2 kare sonra görünür; önceden hepsi birlikte ve daha geç geliyordu.
  Son hâl (taban, sütunlar, tablo genişliği, çekmece boyu) iki derlemede aynı, 1920 ve 1366'da
  ölçüldü. Her Grid bağlanışında böyle (açılıştan başka bir yeniden bağlanış da tabloyu ~2 kare
  boş gösterir; önceden bir kare tabansız çiziyordu). Gerekçe: aynı iki yazı ilk karede ~270 ms, ilk boyamadan sonra ~35 ms (4× CPU, tuzak 221).
- **Ayrıca.** İki taban arka arkaya okunup sonra yazılıyor (araya yazı girince tablo bir kez daha
  yerleşiyordu); Plex açılışta isteniyor (tuzak 220); ilk React çizimi `startTransition` içinde.
- **Denendi, bırakıldı.** (1) `@property … inherits: false` ile `--cell-min`/`--head-min`: stil
  geçişi kısalmadı, çünkü onlardan türeyen `--cell-w` miras kalıyor. (2) Çekmecenin `fit`'ini
  rAF'a almak: ilk yerleşim ilk kareye kayıyor ve ikinci yerleşimle aynı göreve düşüyor, en uzun
  görev büyüyor. (3) Tabanları depoda saklayıp ilk yerleşimden önce yazmak: ikinci yerleşimi
  tümden kaldırırdı, ama yeni bir depolama anahtarı (Veriler nerede satırı, dört dilde etiket)
  ister ve CI'ın taze profilli ölçümü onu hiç göremez; açık soru olarak WORKLOG'da.

---

### 2026-11-16 · Tek ızgara düzeni, toplu sabitleme ve geçici görünüm yok, günlük kopyalar (Sadeleşme aşama 3A, K6–K8)

- **K6, ters çevirdikleri.** Izgaranın varsayılanı Rahat'tı ("babanın bildiği ızgara",
  yana kayan); artık tek düzen eski Sığdır ve seçici yok. Bunun bedeli açıkça yazılı:
  Rahat'ta kartın satırları 14/13 px'ti (2026-11-15), ızgarada 12 px. Izgara saati çizmiyor (başlığın
  `title`'ında). Arayüz yoğunluğu (2026-08-27, "Program ferahlığı … genel arayüz
  ferahlığından farklı olsun") da kalktı: liste satırları ve paneller bugünkü Rahat
  ölçüsünde. Eski kayıtlı değerler okunmuyor, silinmiyor, Veriler nerede'de kalıyor.
  **Alp'in kararı (b), aynı gün:** Sığdır'ın "hafta her zaman sığar, yazı kesilir"
  sözleşmesi (2026-09-01) ve 9 px tabanı (2026-09-26) ters çevrildi. Sütun en geniş
  dersin okunduğu genişlikten dar olmaz (yazıdan ölçülür, `--cell-min`), sığmayan hafta
  görünür bir çubukla yana kayar, kart yazısı hiçbir yerde 11 px'in altına inmez.
  Örnek okulda kesik ders 1920 %150 ve 1366 %125/%150'de 317–319/376'dan 0'a indi;
  1920 %100'de hafta hâlâ sığıyor (WORKLOG).
- **K7.** Sağ tık menüsünün iki kapısı ve arkalarındaki her şey kalktı, çözücünün
  `exclusions` seçeneği dahil (yalnız geçici görünüm kullanıyordu). Başlıklarda menü
  yok. LAYOUT'un "Sağ tık menüsü" kuralı (üst düzeyde sık olan, kapı arkasında nadir
  olan) kapısız kaldı.
- **K8 · Günlük kopyalar localStorage'da, klasörde değil.** Exe'nin ve klasör seçmiş
  tarayıcının günlük paketleri zaten var ama yalnız klasörü olanda; Eski hâline dön her
  teslim yolunda aynı çalışsın diye kopyalar kaydın kendi deposunda, aynı kota
  kuralıyla (plan önce gelir) ve aynı kapıdan (VK1, okunamayan plan). Yedi gün (aSc ve
  Roboders'te karşılığı yok; "geçen haftanın aynı günü" dahil olsun diye bir hafta).
  Bir günün kopyası o günün SONUNDAKİ hâl: ertesi çalışılan günün ilk kaydı alır, gün
  boyunca yazım yok. Geri dönmeden önce şimdiki hâl bugünün kopyası olur; günün sonu
  ertesi gün onun yerini alır (dönüşten önceki hâl silmeden-önce yuvasında kalır).
  Dolu depoda kopyalar silmeden-önce yuvasından önce yer açar. **Denendi, bırakıldı:** oturum yedek
  zincirini (`yedek-0..2`) günlüğe çevirmek: zincir plan başına değil açılıştaki plana
  ait ve kayıtlı metnin biçimi tarih taşımıyor.

### 2026-11-16 · Kişi sayfası: bir kişi tek yerde (Sadeleşme aşama 2, K5)

**Değişen.** Okul'un öğretmen ve sınıf listeleri düz yazı; ada tıklayınca sağda kişinin sayfası
açılır ve bir öğretmen ya da sınıf yalnız orada düzenlenir (`InspectorSheet.tsx`). Sayfa işin
sırasıyla: Bilgiler, Gelemediği saatler (Müsaitlik ızgarasının kendisi, `common/AvailGrid.tsx`,
saatleriyle), dersleri (haftalık saat ve başka öğretmene aktar), Sınırları, ve `Yazdır`, `Gönder`,
`Sil`. **Gerekçe.** Bulunurluk testi: bir öğretmenin bilgisi altı yere dağılmıştı (Okul tablosu,
Müsaitlik, Dersler, Kurallar, panel, Çıktı) ve baba kişiye göre düşünüyor ("Ayşe Hoca salı
gelemiyor"); öğretmen satırı on iki kontroldü.

- **Ters çevirdiği: 2026-08-30 "Varlık paneli düzenliyor".** O kayıt paneli Okul satırıyla aynı
  fonksiyonlara bağlı ikinci bir düzenleme yeri yapıyordu; artık satırda kutu yok, panel tek yer.
  Kayıt silindi (bu dosyanın kuralı), metni git geçmişinde.
- **Satırdan kalkanlar:** Cinsiyet, E-posta, 2. branş, üç sınır kutusu, sınıfın günlük sınırı,
  renk düğmesi, ad, kısa ad, branş ve derslik kutuları, `Ayrıntı` ve `Sil`. Silme sayfanın en
  altında, eskisi gibi sorusuz, bildirimde `Geri al` ve öncesinin kopyası (`keepBefore`).
- **Ekleme listenin sonunda bir satır (ve başlıkta bir kopya, 2026-11-16 `denetim/kisi`):** `+ Yeni öğretmen`, `+ Yeni sınıf` boş bir kişi sayfası
  açar, `Ekle` onu yeni kişinin sayfası yapar (sıradaki iş gelemediği saatler). Toplu ekleme
  liste başlığındaki `Excel'den yapıştır`. Tek tek yirmi beş öğretmen girmek eskisinden bir
  tıklama uzun; kabul edildi, çünkü dönemde bir kez yapılıyor ve yapıştırma duruyor.
- **Sınırlar tek yerde:** okul geneli Ayarlar → Kurallar'da (aşama 3'te Okul bilgileri'ne
  gidecek), kişiye özel yalnız kişi sayfasında; her kutunun yanında hangisinin geçerli olduğu
  (`Okul ayarı geçerli: N` ya da `Kendi sayısı; okul ayarı: N`). Kişinin sayısı okulunkinin yerine
  geçer. Dersler'deki `Günde ↑` kaldı: o dersin kendi sayısı, sınıfınkinin de yerine geçen üçüncü
  katman, aynı kural değil.
- **Yazdır iki tıklama:** sayfa tek kişinin kâğıdını Çıktı'ya gitmeden basar (`PrintOne.tsx`);
  Çıktı'nın onay listeleri değişmez, çünkü tek kişi basmak bir sonraki çıktının kararı değil.
  **Gönder** Çıktı'daki e-posta yolunun aynısı; WhatsApp ve PDF aşama 4.
- **Müsaitlik sekmesi kaldı** (aşama 3 sekmeleri yeniden kuracak), başlığında `Sayfasını aç`.

### 2026-11-16 · Linux sürümü: tek AppImage, kendini güncelliyor, hiçbir şeyi engellemiyor (`platform/linux`)

**Karar (Alp'in hedefi, 2026-11-16: "her yerde, güzelce"; Windows ve web önce).** Linux'a bir
Release dosyası: `Mozaik-linux-x86_64.AppImage`, ilk kurulum da güncelleme de o. `.deb` ve
`.rpm` yok. Linux işi `surum.yml`'de Mac'in kuralıyla: `sign` ve `publish` onu bekler ama
sonucunu şart koşmaz, gelmezse dosyası ve `linux_appimage*` alanları o sürümde yok ve bir uyarı
söyler. Ayrıntı [BUILD.md](BUILD.md)'de ("Linux", "Güncelleme").

**Eski kaydın yeniden tartılması.** 2026-10-10'un "Linux Release'e girmiyor, `surum.yml`'e
Linux işi eklenmiyor" kuralının gerekçesi ikiydi: o iş akışına eklenen her iş babanın exe'sini
bekletir ya da düşürür, ve WebKitGTK kasıyor. Birincisi 2026-11-16'da Mac için çözüldü
(`always()`, aşağıda "Windows ve web önce"); Linux aynı kapıdan geçiyor ve `kontrat.test.ts` onu
ölçüyor, yani bugün geçerli değil. İkincisi hâlâ doğru ve kalıyor: WebKitGTK Chromium kadar akıcı
değil ve `test:webkit`'in kırmızıları ayrılmadı (2026-10-09). Ama Mac 2026-11-15'ten beri WebKit
(WKWebView) ile teslim ediliyor, yani "WebKit hiçbir teslim yolunun motoru olmayacak" zaten
değişmişti; ve babanın yolu Windows olduğu için Linux'taki bir yavaşlık onu etkilemez. Linux'ta
Chrome'un app modu çalışan tek seçenek değil artık: Chrome isteyen, `~/GitHub/Mozaikler/Mozaik`
klonu isteyen ve güncellemesi elle olan bir yol, kendi CP-SAT'ı olan ve kendini güncelleyen bir
programdan bir kullanıcı için daha kötü. App modu geliştirme makinesinde kalıyor.

**Neden AppImage, neden yalnız o.**
- **WebKitGTK uyumu.** AppImage WebKitGTK'yı ve GTK'yı kendi taşıyor; Ubuntu 22.04'ün 2.4x'i ile
  Fedora'nın daha yenisi arasındaki fark önemsizleşiyor. `.deb` sistemin `libwebkit2gtk-4.1-0`'ına
  bağlanır (Ubuntu 22.04+, Debian 12+) ve Fedora'da hiç açılmaz; `.rpm` 2026-10-10'da bırakılmıştı.
  Ekran kartı sürücüleri (libGL, EGL) AppImage'da da sistemden gelir; DMA-BUF kapalı (tuzak 130).
- **Taban glibc.** Program derlendiği sistemin glibc'sini ister: yayın Ubuntu 22.04'te (2.35)
  derleniyor, yani Ubuntu 22.04 ve 24.04, Debian 12, Fedora 36+ açar; Debian 11 açmaz. OR-Tools'un
  Ubuntu arşivleri de derlendikleri sürüme bağlı; AlmaLinux 8.10 arşivinin kapanışı en çok glibc
  2.26 ve GLIBCXX 3.4.22 istiyor (ölçüldü, 99 kütüphane, 65 MB), o seçildi.
- **Kendini güncelleme.** AppImage tek dosya, Windows'un tek başına exe'si gibi: yanına indirilir,
  tek `rename` ile yer değiştirir (Linux'ta atomik; çalışan kopya eski dosyayı açık tutar),
  `.eski` sabit bağla korunur. Aynı iki kilit (özet ve minisign, yorum
  `mozaik <sürüm> Mozaik-linux-x86_64.AppImage`), aynı üç düğme, arayüzde yeni metin yok. `.deb`
  kendini güncelleyemezdi (`/usr/bin` root'un): ya paket yöneticisi (bir depo, imza anahtarı,
  sunucu) ya da "yeni .deb'i indirin" cümlesi, ve o cümle için Ayarlar'ın metni değişirdi.
- **CP-SAT.** Kütüphane yalnız AppImage'ın salt okunur bağlamasındaki `usr/lib/Mozaik`'ten
  yüklenir (`cpsat.rs`, `linux_yolu`: bağlar çözülmüş,
  bağlamanın içinde, başkalarının yazamadığı; tuzak 178), `MOZAIK_ORTOOLS` yalnız debug'da.

**Önerilip bırakılan: `.deb` yanında.** Bir hedef daha bedava görünür ama güncellemesiz bir
kopya ve onun için ayrı bir Ayarlar metni demek; bir AppImage bir dağıtımda açılmazsa ilk çare
olarak kalıyor (sistemin WebKitGTK'sı ve sürücüleriyle).

**Ölçülmeyen.** Gerçek bir masaüstünde AppImage'ın açılışı, FUSE'suz bir Ubuntu 24.04'te ne
olduğu, eski sürümden yenisine uçtan uca güncelleme ve WebKitGTK'da CP-SAT'lı bir arama: bu dal
Mac'te yazıldı, Linux'ta yalnız CI koşacak (`linux.yml`).

### 2026-11-16 · Sadeleşme (Alp onayladı, K1–K8)

**Karar (Alp, 2026-11-16).** Babanın şikâyeti "çok seçenek var, karışık, neyin nerede olduğunu
anlayamıyorum". Beş araştırma (236 kontrol türünün envanteri, 20 işlik bulunurluk testi, 152 ekran
görüntüsü, kelime yükü, yaşlı kullanıcı ilkeleri) aynı yere çıktı: sorun okunurluk değil miktar.
Önerinin sekiz kararının sekizi de onaylandı. İlke: tek sade düzen, mod düğmesi yok; her ekranda
bir ana düğme, az kullanılan her şey her ekranda aynı köşedeki tek bir "Daha fazla"da, yardım
"?" arkasında, ekranda en çok iki yardım cümlesi.

- **K1 · Beş görev sekmesi:** Program · Öğretmenler · Sınıflar · Yazdır ve gönder · Okul bilgileri,
  bugünkü yedi sekmenin (Okul, Müsaitlik, Dersler, Program, Kontrol, Çıktı, Ayarlar) yerine.
  Ters çevirdiği: LAYOUT "Sekmeler" (yedi sekme, "Okul yalnız listeleri, Ayarlar yalnız ayarları
  tutar"), DECISIONS 2026-08-27 "Dersler kendi sekmesi", 2026-08-28 "İki sekme ve bir bölüm yeniden
  adlandırıldı". Aşama 3B'de yapıldı (yukarıdaki kayıt).
- **K2 · Plan ve Seçenek tek kavram:** gündelik ekranda yalnız "plan"; ikinci diziliş "Bu programın
  kopyası" ile açılır ve ancak o zaman görünür. Ters çevirdiği: TODO SD3'ün terim haritasındaki
  ayrı **seçenek** kavramı, LAYOUT "Program" şeridinin `Seçenek` grubu. Aşama 3B'de yapıldı.
- **K3 · Kontrol sekmesi kalkar:** sorunlar durum çipinin açtığı listede, yerleşmeyen derse
  tıklayınca neden ve çözüm. Ters çevirdiği: LAYOUT "Kontrol" ve "Durum çipi … Kontrol'e götürür".
  Aşama 3B'de yapıldı.
- **K4a · Yeni adlar:** "Otomatik diz (N kart)" → "Kalanı diz", "Baştan diz" → "Yeniden yap",
  "Danışman" → "İpuçları", kural seviyesi "Engel / Uyarı" → "Kesin / Tercih", "N saat havuzda" →
  "N saat yerleşmedi". **K4b · ekranda "kart" yerine "ders"**: iç adlar, veri ve dosya adları
  "kart" kalır, yalnız görünen söz değişir. Ters çevirdiği: TODO SD3'ün haritasında **kart**,
  **diz** fiili, **Engel/Uyarı**, Danışman **notları**. Aşama 1'de yapıldı.
- **K5 · Listeler düz yazı, düzenleme kişi sayfasında:** öğretmen ve sınıf satırı kutu değil yazı,
  tıklayınca sağda sayfası açılır. Ters çevirdiği: DECISIONS 2026-08-30 "Varlık paneli düzenliyor"
  ile Okul satırının yan yana düzenlemesi (iki yerde düzenleme), LAYOUT "Okul" satır kutuları.
  Aşama 2'de yapıldı (aşağıdaki kayıt).
- **K6 · Sığdır / Ferah / Rahat kalkar:** ızgara ekrana kendiliğinden sığar, yazı boyu Ayarlar'da.
  Ters çevirdiği: LAYOUT "Izgara · Yoğunluk", DESIGN "Tek istisna Sığdır" (DECISIONS 2026-09-26
  "Sığdır kesmiyor, küçültüyor"). Aşama 3; aşama 1 yoğunluğu yalnız Daha fazla'ya taşıdı.
- **K7 · Geçici görünüm ve toplu sabitleme kalkar:** kart üstündeki sabitleme ve "Tüm programı
  sabitle" kalır. Ters çevirdiği: LAYOUT "Geçici görünüm" ve sağ tık menüsünün `Toplu sabitle` ve
  `Geçici görünüm` kapıları. Aşama 3.
- **K8 · Yeni: "Eski hâline dön":** Dosya menüsünde tarihli günlük kopyalar. Aşama 3, veri koruma
  işiyle birlikte; Dosya menüsünde yeri bir TODO notuyla ayrıldı.

**Aşama 1'in (Sakinleştirme) bu dalda ters çevirdikleri**, kararlardan bağımsız olarak önerinin
"hemen yapılabilir" kısmı: LAYOUT "Üst çubuk"un plan seçicisi tek planda da görünür kuralı (artık
yalnız ikinci plan olunca), "Dosyaya kaydet ve dosyadan aç üst çubukta" (artık sade bir **Kaydet**
ve **Dosya ▾**), "Temanın düğmesi üst çubukta da var" ve 2026-08-30'un Görünüm şeridindeki tema
kopyası (tema artık yalnız Ayarlar → Görünüm'de), "Katlama düğmesi üst çubukta" (artık Ayarlar →
Görünüm ve Ctrl+K), "Şerit okurken kendiliğinden de çekilir" (artık seçilmedikçe kapalı; açıkça
seçmiş makine seçimini korur), DESIGN'ın bölüm renkleri ve "Seçili sekme düz bir dolgu" (artık tek
nötr seçili sekme; renk yalnız veri ve durum için), şeritte basılı düğmenin dolu bölüm rengi
(artık bir segment: açık zemin ve alt çizgi, dolu yalnız ana düğme), Başlarken'in dokuz adımı
(2026-11-15; artık beş iş).
### 2026-11-16 · Çözücü ilk yasal haftada durmuyor: iyileştirme, tohum, yakın yeniden dizme (`cozucu/iyilestirme`)

Alp'in kararı (2026-11-16): "daha iyi program" öncelik. Denetim ölçtü: arama ilk yasal haftada
duruyor, boşluk yalnız eşitlik bozan bir anahtar, Uyar kuralları ve boşluk/en az sınırları hiç
okunmuyor; `Baştan diz` aynı veride hep aynı haftayı veriyor; tıkanma cümlesi açığı değil tek
bir kapalı hücreyi söylüyor. Dört karar:

- **Aramadan sonra bir iyileştirme geçişi** (`pure/solver/improve.ts`). Bütün blokları taşır ya
  da takas eder (sınıfın içinde aynı boyda pencereyle, ya da aynı öğretmenin başka sınıftaki
  aynı boy bloğuyla); her adım `blocker()`'dan geçer, sabit ve tutulan hücre oynamaz, kartın
  ızgaradan okunuşu (`placedBlocks`) değişmez. Hedef sırayla: Engelle'deki en az/boşluk ihlali,
  Uyar ihlalleri, bir dersin güne yığılması, öğretmen boşluğu, öğretmen günü, sınıf boşluğu, geç
  saat. Hedef hiç artmaz (yalnız iyileşen ya da eşit adım). Bütçe adım değil **puanlanan aday
  sayısı** (300 000), yani tohum her makinede aynı haftayı verir; 4 s'lik duvar saati yalnız
  emniyet. Geçiş yalnız **bitmiş** haftada koşar: tıkanmış hafta öneri aramasının ilk tahmini ve
  boşluğu toplanmış bir hafta daha kötü bir tahmin (babanın dosyasında en az saat yolu 4 yerine
  5, `relaxFullCourse.test.ts`).
- **Denendi, bırakıldı: tekmeli yerel arama** (iterated local search, en iyi haftaya geri dönen
  30 tekme). Babanın haftasında 118 yerine 114 boşluk, ama geçişi bu makinede ~30 ms'den ~400 ms'ye
  çıkarıyordu ve brotli eşiğini 120 B aşıyordu. Kod oturumun scratch'inde.
- **Tohum:** `Yeniden yap`ın her basışı bir sonraki tohum. Tohum 0 eskisi
  gibi; başka tohum aramanın eşit aday sırasını ve gün sırasını karıştırır.
- **Otomatik diz yerleşmişi önce tutar, sığmazsa yakınında yeniden dizer** (`relay`): tutulan
  hafta bir kartı yersiz bırakırsa sabitlenmemiş hafta, kendisi ipucu olarak, yeniden dizilir ve
  ancak her kart yerleşirse alınır; ipucu sıralamanın ilk anahtarı, onarımda eşitlik bozan ve
  geçişte kurallardan hemen sonra gelen katman. İkinci koşunun onarım sabrı 50/blok (ilki 500):
  yakın hafta erken bulunur ya da hiç; babanın kurulamayan haftası önerileri 0,7 s geç görür.
  Bir şey yer değiştirdiyse bildirim hangi derslerin yer değiştirdiğini adlarıyla söyler, `Geri al` ile.
- **Tıkanma cümlesi önce açığı söyler** (`shortfall.ts`): "AY: 18 saat ders, 15 müsait saat; 3
  saat açılmalı", sınıf ve paylaşılan derslik için de; açık yoksa bağlayan "aynı gün olmasın"
  çifti. Bunlar listenin başına geçer. Derslik değiştirme önerisi ayrı bir iş (TODO B5.14).

### 2026-11-16 · Sözlükler derlemede paketleniyor, sıkıştırılmış saklama bırakıldı (`boyut/kucult`)

**Ölçülen.** Kaynak haritasıyla sayıldı: `dist/index.html`'in betiği 1 186 kB, bunun 425 kB'ı
dört sözlük, 178 kB'ı react-dom. Her sözlük bütün Türkçe cümleyle anahtarlandığı için aynı
1 221 cümle dosyada dört kez duruyordu. Öneri worker'ı çift gömülü değil: sayfanın kendi
betiğinden bir `blob:` (2026-09-25 kaydı). Font 32,5 kB'lık tek bir woff2 (`npm run font`'un
reçetesi zaten dar), CSS'te kullanılmayan sınıf üç tane, knip'in bulgusu yok.

**Karar.** Derlemenin eklentisi (`scripts/sozluk-paket.mjs`, iki vite yapılandırmasında da)
`lang/{en,de,es,fr}.ts`'in yerine birer `registerPaket` çağrısı yazıyor: anahtarlar paylaşılan
tek bir dizge, her dilin çevirileri aynı sırada `~` ile birleşmiş bir dizge. `sozlukOf` dili
ilk istendiğinde nesneye açıyor, yani Türkçe bir açılış ve her öneri worker'ı dört 1 221
anahtarlı nesneyi hiç kurmuyor. Ham boy −164 kB, brotli −9,7 kB, açılış ölçüldüğü kadarıyla
kötüleşmedi (WORKLOG). Kaynak dosyalar, geliştirme sunucusu ve vitest değişmedi;
`paket.test.ts` paketin kaynakla anahtar anahtar aynı olduğunu ölçüyor.

**Denendi, bırakıldı: çevirileri sıkıştırılmış saklamak.** Dört dilin çevirileri
deflate'lenip base64 olarak gömülünce (açılışı `DecompressionStream` yapacaktı) ham boy 124 kB
daha inerdi, ama brotli hâli 9,2 kB büyürdü (paketli dosyada 292,3 → 301,5 kB, bugünkü
`main` birleşmeden önce ölçüldü): sıkıştırılmış veriyi brotli
sıkıştıramaz, base64 da bedelini ekler. Bugün bağlayıcı olan eşik brotli olduğu için
yanlış yöne bir takas, üstelik `t()` eşzamanlı ve dil değişimi beklemeye dönerdi.

**Denendi, bırakıldı: anahtarların sırası.** Anahtarları sıralamak ya da dört çeviriyi anahtar
başına yan yana koymak brotli'de ±2 kB içinde kaldı (sıralı −0,3 kB, iç içe +2,5 kB).

**Kalan.** Brotli hâlinin büyük parçaları çevirilerin kendisi (~56 kB) ve react-dom (~46 kB).
İkisini küçültmek bir özellik kaybı ya da bir kütüphane değişimi; bu dalda yapılmadı.

### 2026-11-16 · İmza anahtarı `release` ortamında, exe'nin sayfası CSP altında (`guvenlik/sertlestirme`)

**Karar (Alp, 2026-11-16).** İkinci güvenlik denetiminin en ağır bulgusu: imza anahtarı bir depo
sırrıydı, yani her dalın her iş akışı onu okuyabilirdi, ve bu anahtar babanın exe'sinin neyi
kuracağına karar veriyor. Sır `release` adlı bir GitHub ortamına taşınıyor ve o ortamı yalnız
`v*` etiketleri kullanabiliyor. **Onaylayıcı yok:** tek bakımcılı bir depoda onay düğmesi kendine
onay vermek olurdu, koruma etiket kuralından ve etiketi yalnız yöneticinin açabilmesinden geliyor.
İmza kendi işine (`sign`) ayrıldı: anahtarı gören iş kod derlemiyor, npm koşturmuyor, yazma
token'ı taşımıyor. Ayarların kendisi BUILD.md'de, "Yayın güvenliği".

Aynı dalda dört küçük kapı:
- **Yayın derlemesi betiksiz ve önbelleksiz.** `npm ci --ignore-scripts` (betiği olan tek paket
  macOS'un `fsevents`'i), npm ve Rust önbellekleri `surum.yml`'den çıktı. Bedel birkaç dakika.
- **CSP.** 2026-11-15'te "exe'de ölçülmeden yanlışsa sessizce kırılıyor" diye bırakılmıştı.
  Ölçüm yolu bulundu: Tauri'nin politikaya eklediklerini aynı hesapla kurup derlenmiş sayfayı o
  başlık altında Chromium'da açmak (`e2e/csp.spec.ts`). `style-src` `'unsafe-inline'` taşıyor,
  çünkü Radix çalışma anında `<style>` yazıyor; Tauri'nin oraya nonce eklemesi kapatıldı (tuzak
  159). `withGlobalTauri` açık kaldı: kapatmak `@tauri-apps/api`'yi `dist`'e sokmak ve sahte
  köprüyle koşan E2E'yi yeniden yazmak demekti, kazancı ise sayfadaki bir betiğin köprüyü bulması
  zorlaşırdı, ki CSP o betiğin gelişini zaten kapatıyor. Gerçek WebView2'de doğrulama
  `exe-windows.yml`'in işi.
- **CP-SAT yalnız kurulu kopyadan.** Tek başına `Mozaik.exe` İndirilenler'de durur, yanına
  `ortools.dll` adlı her dosya bırakılabilir. Kütüphane yalnız `uninstall.exe`'nin yanındaki
  exe'de, `LoadLibraryExW` ile ve yalnız kendi klasörü ve System32'de arayarak açılıyor;
  `MOZAIK_ORTOOLS` yalnız debug derlemede.
- **İndirme sınırlı, kurulum kendi klasöründe.** `boyut`'u aşan ilk parçada durulur (en çok 256
  MB), kurulum her seferinde `%TEMP%` altında yeni ve tahmin edilemez adlı bir klasöre yazılır.
- **Mac (main'e birleştikten sonra).** Mac arşivlerini de `sign` imzalıyor, `publish`'le aynı
  kuralla (iki dosyası da gelen mimari); Mac işi de betiksiz, önbelleksiz ve SHA'ya sabit; Mac
  indirmesi de sınırlı. Sertleştirilmiş çalışma zamanı her zaman açık. Seçenekler: (a) dylib'leri
  "aynı kimlikle" imzalamak, ad-hoc'ta ekip kimliği olmadığı için imkânsız; (b)
  `disable-library-validation` yalnız ad-hoc pakette. (b) seçildi, ölçerek: ad-hoc ve
  `--options runtime` imzalı bir süreç paketin dylib'ini "different Team IDs" ile reddetti, istisnayla
  CP-SAT'ın küçük modeli geçti; paket açıldı ve 20 s ayakta kaldı. Açılan güncelleme paketindeki
  her bağ paketin içinde kalmalı (`icerde_mi`).

### 2026-11-16 · 2.2.0'dan kuruluma: aynı sürümde öneri, bekleyici, eski dosya kalır (`guncelleme/windows-yolu`)

**Karar.** Windows denetiminin bulguları (TRAPS 161–164), Alp'in verdiği işle. Baba 2.2.0'da,
tek başına exe'de; bir sonraki sürüm ona kurulumu ve CP-SAT'ı güvenle getirmeli.

- **Aynı sürümde geçiş.** 2.2.0 kurulum alanlarını tanımaz ve tek başına exe'yi takas eder;
  o exe aynı numarayla sorduğu için 2026-11-15'in köprüsü kurulumu hiç önermezdi. Artık
  kurulmamış bir kopya (`kurulu_mu` değil, yalnız Windows) aynı sürümün imzalı kurulumunu
  `gecis` olarak görür; Hakkında "Mozaik'i bu bilgisayara kurun: öneri araması (CP-SAT) için
  gerekli" der. Kurulu kopya aynı sürümde güncel kalır. Güncellemeden sonraki ilk açılışta
  (`--guncellendi` ya da 2.2.0'ın bıraktığı `.eski`) şerit bir kez öneriyor; ağa yine yalnız
  düğmeyle çıkılıyor.
- **Bekleyici ve `/P`.** Kurulum `/S` yerine `/P /R` ile (ilerleme çubuğu; bir hata bir kutu),
  ve program kurulumu kendisi değil, geçici klasöre kopyalanmış bir bekleyici
  (`Mozaik-kurulum-bekleyici.exe`) çalıştırıyor: Tauri'nin kurulumu çalışan her `Mozaik.exe`'yi
  kapatır, bekleyici o adı taşımadığı için kalır. Kurulum bitmezse eski kopyayı
  `--kurulum-olmadi <kod>` ile açar, sayfa kodlu bir uyarı gösterir. **Seçenek:** yalnız `/P`
  (bekleyicisiz) daha basitti ama başarısızlıkta programı kapalı bırakırdı.
- **Eski dosya kalır, kurulan programı açar.** Kurulan program eski kopyayı silmiyor;
  her açılışta yolunu `kurulu-yol.txt`'ye (profil klasöründe) yazıyor, ve tek başına kopya o
  notu bulursa ve kurulan program en az kendisi kadar yeniyse (notun ikinci satırı sürüm; elle
  indirilmiş daha yeni bir exe kendisi açılır) kurulan programı açıp çıkıyor.
  Görev çubuğundaki ve masaüstündeki simge çalışmaya devam ediyor. **Seçenek:** silip yeni
  kısayol açmak; sabitlenmiş simgeyi kırdığı için bırakıldı. **Bedel:** iki program dosyası
  kalıyor (eskisi 4 MB) ve eskisi kaldırılana kadar bir yönlendirici.
- **CP-SAT.** OR-Tools 9.15'in Windows DLL'leri AVX2 istemiyor: `ortools.dll`'in 4,5 milyon
  komutundan 675'i VEX kodlu ve her biri MSVC'nin `__isa_available` denetiminin arkasında
  (AVX-512 yolları da öyle); `highs.dll`'in AVX2 çekirdekleri de çalışma anında seçiliyor ve
  CP-SAT onları çağırmıyor. CPUID kapısı eklenmedi. `CP_PROOF_SUBSOLVERS`'ta kanıtı veren
  `max_lp_sym` ve `core` başa alındı (az işçide listenin sonu düşer), işçi en az 2, ve exe soru
  sürerken kendi sürecini `BELOW_NORMAL`'a indiriyor (sayfa WebView2'nin süreçlerinde).
  İki işçide ölçülmedi.
- **CI.** `guncelleme-windows.yml` yayınlanmış v2.2.0'ı kendi düğmeleriyle koşuyor: adresi
  derlenmiş olduğu için github.com runner'da hosts ve makinenin güvendiği bir sertifikayla
  yerel sunucuya çevriliyor. Yeni `kurulum-windows.yml` kurulumu derleyip bekleyiciyle kuruyor,
  CP-SAT'ı kurulan DLL'lerle koşuyor ve kaldırmanın veriyi bıraktığını ölçüyor; `yayinla`
  ikisini de bekliyor. İkisi de henüz koşmadı.
### 2026-11-16 · Site kendi alt alan adına, planlar sorulup taşınır (`web/kalicilik`)

**Karar (Alp, 2026-11-16).** Web sürümü `https://mozaik.alparslansemiz.com/`'a taşınıyor
(TODO'daki "Sitenin kökeni GitHub Pages depolarınla ortak" sorusunun (a) seçeneği). Gerekçe
kökenin kendisi: `alparslansemiz.github.io` o hesabın bütün Pages sayfalarıyla ortak ve
localStorage kökene bağlı, yani başka bir depo Mozaik'in planlarını okuyabilir ya da
silebilirdi. DNS kaydını ve Pages'in özel alan adını Alp kurar ([BUILD.md](BUILD.md), "Alan
adına geçiş").

**Taşıma.** Yeni köken boş başlar, o yüzden eski kökendeki kopya planları kendisi taşır: yeni
adres cevap verince bir şerit, **Planları taşı** yeni adresi açar ve paketi `postMessage` ile
verir. Köken iki yönde de açıkça yazılı (hiçbir yerde `'*'` yok), kaynak açılan ya da açan
pencere, şekil sıkı; paket Tümünü dosyadan aç'ın okuyucusundan ve sorusundan geçer, yani bir
yabancının verdiği dosyadan fazla güvenilmez. Yeni adres sormadan yazmaz; eski adresteki veri
silinmez; pencere cevap vermezse planlar plan dosyasına iner. Taşımanın açılıp açılmayacağı
derleme anahtarına bağlanmadı, çünkü Pages eski yolu yönlendirdiği anda oradaki kopya bir daha
güncellenemez: kod ondan önce yayında olmalı ve yeni adresin cevap verdiğini kendisi
öğrenmeli. Bu yoklama yalnız site derlemesinde; çift tıklanan dosyada `fetch` yok.

**Aynı turda (web denetimi).** `persist()` sitede bir kez istenir; son plan dosyasının tarihi
görünür ve klasörü olmayan bir tarayıcıda bir haftalık kaydedilmemiş değişiklik tek bir şerit
çıkarır; service worker kabuğu HTTP önbelleğinin arkasından ister; indirmenin blob adresi 30 s
yaşar; `/ders-programi/` için kendini silen bir sayfa (`site/eski-adres/`).

**Yeni adres ayrı bir Pages sitesi (`web/ayri-site`, aynı gün).** İlk plan `Mozaik`
deposuna özel alan adı koymaktı. Bir proje sitesine özel alan adı konunca GitHub eski adresi
yeni adrese 301 ile yönlendirir; eski kökende uygulama yalnız service worker'ı olan
tarayıcılarda açılır, ve eski kökendeki planları okuyabilen tek sayfa odur. Yeni adres bu
yüzden ayrı bir depo (`AlparslanSemiz/mozaik-site`, `gh-pages`), `site.yml` aynı derlemeyi
oraya SSH deploy anahtarıyla iter; eski adres en az bir dönem uygulamayı yayınlamaya devam
eder, sonra bir taşıma sayfası olur ve hiç yönlendirilmez. **Seçenekler:** (a) özel alan
adı bu depoda, bir süre sonra: yönlendirme yine planları bırakır; (b) Cloudflare'de vekil:
DNS'e dokunmayan bir kural ister ve kökeni yine GitHub sayfası olur; (c) ayrı depo: seçildi.

### 2026-11-16 · Windows ve web önce, Mac hiçbir şeyi engellemez (`platform/mac`)

**Karar (Alp, 2026-11-16).** Babanın programı Windows'ta ve sitede; Mac ikinci sırada. `surum.yml`'in
`publish` işi `mac`'i yine bekler ama sonucunu şart koşmaz (`always()`, yalnız `package` ve
`exe` yeşil olmalı), iki mimari birbirini de durdurmaz (`fail-fast: false`). Gelmeyen mimarinin
dosyaları yayına, alanları `surum.json`'a girmez; alanlar isteğe bağlı olduğu için Windows
kopyaları fark etmez, o Mac kopyaları "Mac'in kurabileceği bir paket yok" der ve güncellemez.
Eksik Mac görünür kalır: bir `::warning::` ve iş özetinde "Mac paketi bu sürümde yok". Gelen her
Mac dosyası yine minisign ile imzalanır. `kontrat.test.ts` bu şartları ölçüyor.

### 2026-11-15 · Mac sürümü: Apple imzasız, güncellemesi bizim imzamızla (`platform/mac`)

**Karar (Alp, 2026-11-15).** Mozaik'in bir Mac sürümü şimdi çıkıyor, Apple'ın Developer ID
imzası ve notarization'ı olmadan. Apple Silicon imzasız bir programı hiç çalıştırmadığı için
`.app` yalnız ad-hoc imzalı (`codesign -s -`, `tauri.macos.conf.json`'da `signingIdentity: "-"`).
Bedeli ilk açılış: macOS "geliştirici doğrulanamadı" der, kullanıcı bir kez Sistem Ayarları →
Gizlilik ve Güvenlik → **Yine de Aç** der (README, "Mac"). Sonraki açılışlar sorusuz.

**Güncelleme imzası Apple'dan bağımsız.** Mac kopyası kendini Windows'taki üç düğmeyle günceller ve
aynı iki kilitle: manifestteki SHA-256 ve sürümle dosya adını bağlayan minisign imzası
(`imza_dogru`, `mozaik <sürüm> Mozaik-mac-<mimari>.app.tar.gz`). Apple imzası gelse de bu kalır:
Apple'ınki "bu geliştirici", bizimki "bu sürüm, bu dosya" der.

**Güncellemenin şekli** (`src-tauri/src/update_mac.rs`). Bir Mac programı bir klasör
(`Mozaik.app`), tek dosya değil. İndirme arşivi paketin yanındaki gizli `.Mozaik.app.yeni`
klasörüne yazar; "Şimdi yeniden başlat" arşivi yeniden özetler, sistemin `tar`'ıyla açar, içine
bakar (tek `Mozaik.app`, programı ve `Info.plist`'i var) ve çalışan paketle `renamex_np(RENAME_SWAP)`
ile tek adımda yer değiştirir: hiçbir an o yolda Mozaik'siz geçmez. Yeni süreç hiç başlatılamazsa
takas geri alınır; başlayıp penceresini açamayan bir sürümün geri dönüşü yok, eski paket o zaman
gizli `.Mozaik.app.yeni/acilan/` altında durur (elle ya da dmg'den yeniden kurulur).

**Bilinen risk, denenmedi.** Ad-hoc imzanın kimliği ikilinin özeti, yani her güncelleme macOS'a
yeni bir program: Belgeler izni güncellemeden sonra yeniden sorulabilir, ve macOS 13+'ın "Uygulama
Yönetimi" `/Applications`'taki takası durdurabilir. Bu yerel deneme `/Applications`'ta değil, sahte
bir klasörde yapıldı; ilk gerçek sürümde temiz bir kullanıcıda bakılır (TODO B7.42). Eski paket gizli klasörde kalır, yeni sürümün sayfası yüklenince silinir
(`sweep_old`, Windows'taki `.eski` ile aynı an). `/tmp` değil paketin yanı, çünkü rename yalnız
aynı birimde atomik. Paketin klasörü yazılamıyorsa (dmg'den ya da App Translocation'dan
çalışıyorsa) indirmeden önce tek cümle: "Mozaik'i Uygulamalar klasörüne taşıyın".

**Manifest.** `surum.json`'a mimari başına dört isteğe bağlı alan (`mac_arm64`, `_boyut`,
`_sha256`, `_imza`, aynısı `mac_x86_64`). 2.2.0 ve sonraki Windows kopyaları bilmedikleri alanları
atlar (`kontrat.test.ts`, OPTIONAL; `update.rs`, `a_windows_copy_reads_a_manifest_with_mac_fields`).
Mac kopyası Windows alanlarına hiç bakmaz (`mac_karari`).

**İki mimari, iki dosya; universal değil.** OR-Tools her mimariye ayrı arşiv yayımlıyor; universal
bir paket 99 dylib'i `lipo` ile tek tek birleştirmek ve her Mac'e iki kat (≈2 × 53 MB açık) taşımak
demek. Rust tarafı aynı kaynaktan çapraz derleniyor, iki iş bir matrisin iki satırı.

**CP-SAT Mac'te de var.** OR-Tools v9.15'in resmi `macOS-26.2` arşivi, adına rağmen en düşük
macOS 11 (`LC_BUILD_VERSION minos 11.0`, 241 dylib'in hepsinde ölçüldü). `libortools.9.dylib`'in
`@rpath` kapanışı (99 dosya) `Contents/Frameworks`'e girer ve kendi `LC_RPATH @loader_path`'leriyle
birbirini bulur; `install_name_tool` gerekmedi. En düşük macOS bu yüzden 11.

**Apple imzası bir anahtar.** `surum.yml`'in mac işi `APPLE_CERTIFICATE` sırrı varsa Developer ID
ile imzalar ve sertleştirilmiş çalışma zamanını açar, `APPLE_ID`/`APPLE_PASSWORD`/`APPLE_TEAM_ID`
de varsa notarize eder (Tauri'nin kendi değişkenleri). Sır yoksa değişkenler hiç tanımlanmaz ve
ad-hoc imza kalır. Üyelik alınınca iş akışına dokunmak gerekmiyor, yalnız sırlar.

**Veri.** Klasör Windows'takiyle aynı ad: `~/Documents/Ders Programı` (`FOLDER`). macOS ilk yazmada
Belgeler izni sorar, cümlesi `src-tauri/macos/Info.plist`'te. Paket kimliği
`com.dersprogrami.arac` kaldı: WKWebView'in deposu `~/Library/WebKit/<kimlik>` altında, yani
tuzak 95 Mac'te de geçerli ve kimlik ilk sürümden sonra değişmez.

### 2026-11-15 · Ders formunda saat Ekle'den sonra varsayılana döner (`kullanim/ilk-acilis`)

**Karar.** Dersler'in ekleme formu Ekle'den sonra haftalık saati 4'e, dağılımı tek saatlere
döndürür (`pure/forms/lessonForm.ts`, `afterAdd`). Önceki gerekçe ("sonraki ders çoğu zaman
aynı uzunlukta") denetimin akışında tutmadı: Matematik'ten kalan 6 bir sonraki derse sessizce
geçti ve fark, sınıf açık saatini aşınca Kontrol'de görüldü. Her seferinde yazılan bir sayıya her
seferinde bakılıyor. Yürünen eksen (sınıf ya da öğretmen) eskisi gibi kalır.

### 2026-11-15 · Okunurluk turu: sözcük gitmez, kapalı saat ızgarada gri (`erisim/gorsel`)

Bir okunurluk denetiminin on bulgusu (DENETIM'in dışında, ölçüm betikleri `scratch/olc/`'ta).
İki karar eskisini çeviriyor. **Dar kutuda sözcükler gitmiyor:** sekme etiketi 1280 pikselin
altında `display: none`, şerit sözcüğü 78em'in altında `font-size: 0` idi; Windows %150'de
1920'lik ekran tam 1280 CSS pikseli, yani babanın ekranı simgelere kalıyordu. Etiket simgenin
altına iner, şerit sözcüğü bir basamak küçülür, üst bar sığmazsa iki satıra geçer; erişilebilir
ad zaten korunuyordu, artık çizim de. **Program ızgarasında kapalı saatin çarpısı Müsaitlik'inkiyle
aynı değil:** kırmızı 25 px kalın çarpı gri 17 px oldu, çünkü bu ızgarada kırmızı "reddedildi"
demek ve çarpılar derslerden yüksek sesle konuşuyordu. Müsaitlik'teki büyük kırmızı çarpı
kararı (aşağıda) o ekran için duruyor. Rahat'ta saat başlığı 13 px ve boşluklu olunca hafta
2516'dan 2946 piksele genişledi; Rahat zaten yana kayıyordu, Sığdır değişmedi, Ferah'ın hücresi
Rahat'tan geniş kalsın diye 3,5rem oldu.

### 2026-11-15 · Güvenlik sertleştirmesi: küçük kapılar Rust'ta, capability ve CSP sonraya (`guvenlik/sertlestirme`)

**Karar.** Güvenlik denetiminin küçük maddeleri kodda kapandı (TODO B7.39). Üç seçim:
- **`boyut == 0` artık "bilinmiyor" değil, ret.** İstisna yalnız sayfanın boyut denetimini
  kapatmasına yarıyordu; yayınlanan her manifest gerçek boyutu taşıyor ve `verify`'ın başka
  çağıranı yok, yani eski bir yol ona muhtaç değil.
- **`.eski` sayfa yüklenince siliniyor** (`on_page_load`, `Finished`, süreçte bir kez), açılışın
  ilk satırında değil. Pencere açamayan bir yeni sürüm geri dönülecek kopyayı bırakır; sonraki
  takas onu zaten siler. Bir sonraki açılışa ertelemek seçilmedi: bu sürüm de pencere açtıysa
  çalışıyor demektir.
- **Silme kuralı iki yerde.** `remove_file` yalnız günlük yedek adını siliyor. Bu, "kural tek
  yerde" ilkesinin bilinçli bir istisnası: `prunable()` hangisinin gideceğine karar veriyor,
  Rust neyin hiç gidemeyeceğine. Liste yine her şeyi gösteriyor.

**Bırakılan.** `core:default`'u daraltmak bu dala girmedi: exe'de ölçülmeden yanlışsa
sessizce kırılıyor (kapanışta son düzenleme). CSP 2026-11-16'da geldi (yukarıda).

### 2026-11-15 · Güncellemeler imzalı (`guvenlik/imza`)

**Karar (Alp: "her düzeltmeyi yap").** Güvenlik denetiminin bulgusu: indirilen exe ve kurulum
yalnız boyut, `MZ` ve aynı Release'ten gelen SHA-256 ile denetleniyordu, sonra kurulum `/S`
ile sessiz çalışıyordu. Özet dosyanın eksiksiz geldiğini söyler, bizim olduğunu söylemez. Artık
`surum.yml` iki programı minisign (ed25519) ile imzalıyor, imzalar `surum.json`'da (`imza`,
`kurulum_imza`), ve yayınlanan kopya imzası bizim anahtarımızla tutmayan hiçbir şeyi kurmuyor
(`update.rs`, `imza_dogru`; doğrulayıcı `minisign-verify`, bağımlılıksız). Anahtarın açık yarısı
`IMZA_ANAHTARI`'da derlenmiş, gizli yarısı `release` ortamının sırrı `MOZAIK_IMZA_ANAHTARI`
(2026-11-16, yukarıda) ve Alp'in makinesinde
`~/.config/mozaik-imza/` (600). Sır yoksa yayın durur. Test kopyası (`TEST_KOKU`) yerel sunucudan
beslendiği için imza istemez. **Bedel:** anahtar değişirse dağıtılmış her kopya yeni sürümü
reddeder; gizli yarı kaybolursa aynı. Yedeği Alp'te.

### 2026-11-15 · Exe bir kurulum paketiyle de teslim ediliyor (`teslim/kurulum-paketi`)

**Karar (Alp).** Yayın, tek başına `Mozaik.exe`'nin yanında bir kurulum sihirbazı
(`Mozaik-Kurulum.exe`, Tauri'nin NSIS hedefi, kullanıcı başına, yönetici izni yok) da
taşıyor. Sebep öneri aramasının hızı: OR-Tools CP-SAT babanın verisinde en küçük
değişikliği 8 çekirdekte 7,9 s'de kanıtlıyor, bizim SAT araması ~26 s'de kanıtsız
buluyor, ve CP-SAT'ın kütüphaneleri exe'nin yanında duran dosyalar (~71 MB, 10 DLL).
Seçenekler: (a) DLL'leri exe'nin içine gömüp ilk açılışta çıkarmak, (b) kurulum.
Alp'in sorusu "hangisi daha temiz ve ileride sorun çıkarmaz": (b). (a) kendi
yazdığımız bir çıkarma, sürüm ve onarım katmanı demekti, ve imzasız bir exe'nin
AppData'ya DLL çıkarıp yüklemesi virüs tarayıcılarının şüphelendiği desen.

**Veri yerinde kalıyor.** WebView2 profili exe'nin yerine değil `identifier`'a bağlı
(`%LOCALAPPDATA%\com.dersprogrami.arac`, DATA.md, "Değişmeyen kimlikler"), yani kurulan
program aynı planları görür. Tauri'nin kaldırıcısındaki "uygulama verilerini sil" kutusu
tam o klasörü `RmDir /r` ile siliyordu; `src-tauri/nsis/kancalar.nsh` kutunun değerini
kaldırma bölümünün başında sıfırlıyor ve `surum.yml` kancanın üretilen betikte olduğunu
ölçmeden kurulumu yayına sokmuyor.

**Köprü.** Manifeste isteğe bağlı kurulum alanları girdi (`kurulum`, `kurulum_boyut`,
`kurulum_sha256`, `kurulum_imza`). Sahadaki 2.2.0 onları tanımaz ve tek dosyayı takas etmeye
devam eder; o exe'nin kuruluma nasıl geçtiği 2026-11-16'da.

**Klasör.** Tauri'nin varsayılanı `%LOCALAPPDATA%\Mozaik`, `Kur.cmd`'nin tarayıcı
kurulumunun klasörü. Kanca yalnız varsayılanı `%LOCALAPPDATA%\Programs\Mozaik`'e çeviriyor.

**CP-SAT bağlandı, ikinci bakış kapalı (`ozellik/cpsat`, aynı gün).** Kurulum OR-Tools
v9.15'in 9 DLL'ini ve Visual C++ çalışma zamanını taşıyor (15,8 MB, kütüphanesiz 1,5 MB;
arşivin SHA-256'sı `surum.yml`'de sabit). Rust C API'yi `libloading` ile çağırıyor
(`cpsat.rs`), sayfa `model.ts`'in formülünü `CpFormula`'ya yazıyor. Babanın verisinde
CP-SAT bu formülle üç ailenin en küçüklerini (4, 6, 9) buluyor, birinde 4'ünü de, kurallar
dahil üçünü de kanıtlıyor. Ama süresi koşudan koşuya çok değişiyor (öğretmen saati kanıtı
10–30 s, 20 s tavanında bazen 5'te kalıyor) ve bizim aramanın ardından ikinci bakış olarak üç
koşuda hiçbir öneriyi küçültmedi. Python'da doğrudan CP-SAT için yazılmış bir model aynı
kanıtı 7,9 s'de veriyor: darboğaz kütüphane değil, SAT için yazılmış formülün ona olduğu gibi
verilmesi. Bu yüzden `relaxPool.ts`'in `CP_SECOND_LOOK`'u kapalı; açılması CP-SAT'a kendi
modeli yazıldıktan sonra (TODO B7.38). **Denendi:** ipucu çatışma sınırı 10 (varsayılan)
ipucunu hiç tamamlamıyordu, 2 000 tamamlıyor, 20 000 kötü; sayaçların kullanılmayan çıktıları
yazılmayınca bir soru 30 s'den 14,5 s'ye indi.

**İkinci bakış açıldı: CP-SAT'a kendi modeli (`ozellik/cpsat`, aynı gün).** Öğretmen saati
aileleri ve kurallar artık `model.ts`'in formülüyle değil `cpModel.ts`'le soruluyor: eş bloklar
sayılı tek grup, dolu sınıf saati "tam bir", açılan saat başlangıçların toplamı, günlük sınırlar
doğrusal, kural adımları üç sıralı bayrak. Soru da değişti: "bir eksiği olur mu" kararı değil,
bizim aramanın haftası ipucuyla tek bir en aza indirme, seçilmiş alt çözücülerle
(`CP_PROOF_SUBSOLVERS`); "optimal" kanıt. Babanın verisinde (kirli ölçüm, bu Mac, başka
oturumlar koşuyor) ikinci bakış 4 / 6 / 9'un üçünü de 18 koşunun 18'inde kanıtladı: 4 işçide
toplam 10–16 s, 8 işçide 13–25 s. Eşik (4 işçide üç aile en az 2/3 tohumda kanıtlı, toplam
≤ 60 s) aşıldı, `CP_SECOND_LOOK` açık. İkinci bakış yalnız bu dört aileye; ötekiler
(`CpFormula` yolu) yeni soruyla ölçülmedi, bizim aramanın bulduğu gibi kalıyor. **Denendi:**
aynı modelde "bir eksiği olur mu" (hedefsiz karar) 4 işçide 4 saat için 9–30 s (biri 30 s'de
cevapsız), az öğretmenin ikinci sayısında 3/3 cevapsız; en aza indirme 1,1–4,1 s. Hedef `core`
alt çözücüsüne alt sınır veriyor, karar sorusunda o yok. **Çıkan hata:** `verifySuggestion`
iki saatlik bloğun tek saatini ya da iki güne bölünmüş saatlerini tam sayıyordu
(`pendingBlocks` tekliyi bloğun yerine sayıyordu; 2026-11-19 inceleme 4'ten beri yalnız kendi saatini düşer); `cpModel.test.ts`'in bozulmuş haftaları buldu,
denetçi artık dersin ızgaradaki koşularının planına bölünmesini istiyor (2026-11-19, B5.13: tutulan
hücresi olan derste de, tutulanların dışındaki koşular onların bıraktığı borca).

**Açık kalan.** Gerçek Windows'ta eski sürümden yenisine güncelleme (CLAUDE.md, "Sürüm")
ve kurulumun antivirüs ve SmartScreen davranışı ölçülmedi; TODO B7.38.

### 2026-10-24 · Modül modül yapısal refactor: her kaynak dosya bir alanda (`refactor/moduller`)

**Ne.** Kullanıcının açıkça istediği bir tur (yapıştırılan görev ve aynı günün ek talimatı):
davranış değişmeden her modül tek sorumluluklu ve bir alan paketinde. Refactor turları açık:
bir tur davranış değiştirmez, kendi dalında yürür, bulduğu hatayı düzeltmez ve TODO §8k'ye
yazar, veri kaybı riskinde durur. Kurallar:

- Her kaynak dosya `src/<katman>/<alan>/`'da, her alanın tek `index.ts`'i; en derin
  `src/<katman>/<alan>/<altalan>/`, altalan yalnız on beş dosyayı aşan bir alanda. Katmanın
  kökünde dosya durmaz, iki dependency-cruiser kuralı ölçüyor (`katman-koku-hedef`,
  `katman-koku-kaynak`). Kökte bilerek kalanlar adıyla muaf: `ui/main.tsx` (`index.html` ve
  `scripts/favicon.mjs` yolunu anıyor, ikisi de kapsam dışı), `platform/changelog.ts` (yayın
  betikleri ve `surum.yml` yolunu okuyor), `platform/update.ts` (`SITE_ADRESI`, görevin sert
  sınırı); `leaf/raw.d.ts` grafikte yok, `docs.test.ts`'in bir iddiası yolunu arıyor.
- Birim testi modülünün yanında, birden çok paketi saran test ana konusunun paketinde. Konusu
  `src/`'nin dışında olan yedi test (belgeler, betikler, sürüm akışı, `index.html`'i de okuyan
  `preferences.test.ts`) `src/`'nin kökünde.
- İş mantığı bileşenden saf katmana (şerit sayıları, menü hesabı, liste eksenleri, ders
  formu), büyük saf modüller soruya göre dosyalara (RF1, RF5, RF6, fizibilite, tercihler).
- Bölmenin ölçüsü bayt aynılığı değil (tuzak 114): taşımada aynı HEAD'de sha, bölmede eski
  dosyanın dolu satırlarının yeni dosyalarda aynı çokluk olarak durması (betikle sayıldı),
  her modülden sonra tam kontrol ve 68 ekran görüntüsünün piksel piksel aynılığı.

**Yapılmayanlar ve gerekçeleri.** `solver.ts` park (RF4, 2026-10-08 kararı). `worlds.ts`
bölünmedi: `i18n.test.ts`'in ölü anahtar taraması onu dosya adıyla dışarıda bırakıyor, bölmek
testin taradığını sessizce değiştirirdi. Teachers, Dersler'in formu ve Program'ın iki sağ tık
menüsü bileşenlere bölünmedi: bir bileşen bölmesi prop adları kadar demeti büyütüyor (kabuğun
bölmesi +1 688 bayt), ve `size-limit` kapısı 1 171 000 bayt. RF11, RF12 ve RF20 açık.

**Eski hâli.** Paket ağacı TODO §8k'nin hedef ağacıydı ve bazı dosyalar katmanın kökünde
kalıyordu.

**Gerekçe.** Kullanıcının kararı. Okunabilirlik ve kolay genişleme; davranış değişmedi.
Ölçümler WORKLOG'un aynı günkü girdisinde.

### 2026-10-23 · Süreç sadeleşti: beş durma sebebi, riske göre test, yapısal belge kapısı

**Ne.** Kullanıcının kararı (dal `surec-sadelestirme`): CLAUDE.md fazla kurallıydı ve test
her işi yavaşlatıyordu, özellik işi hızlanmalı. Kesilenler:
- CLAUDE.md 147 satırdan 80'e indi. Ayrıntısı BUILD ve TESTPLAN'da olan her kural oradan
  bağlantıyla anılıyor, eski kurallar tarihçe olarak tutulmadı.
- Durma sebepleri beşe indi: veri kaybı riski, Roboders'e ya da gerçek veriye yazmak, etiket
  ya da sürüm, geri alınamaz dış bir eylem, kullanıcının parası ya da hesapları. Kapsam dışı
  bir değişiklik, planı çürüten bir ölçüm, dışarıdan gelen bir CI kırmızısı ve `dist`'e
  giren yeni bir paket artık öncelik sırasıyla verilen bir karar, raporda "Aldığım
  kararlar" altında. Yeni paketin WORKLOG notu (neden, alternatifler, boyut, `file://`
  açılış süresi) kaldı.
- Test riske göre (TESTPLAN, "Test politikası"). Arayüzün düzeni ve metni için yeni test
  yazılmıyor, 1920×1080'de bir ekran görüntüsü yetiyor. Değişiklik başına mutasyon kanıtı
  kalktı, mutasyon yalnız haftalık (betik duruyor). "BİLİNEN KUSUR" ile ayrı düzeltme dalı
  kuralı kalktı: bulunan hata aynı dalda, kendi commit'inde, gerileme testiyle düzeltiliyor,
  refactor dalı onu §8k'ye yazıyor.
- Belge kapısı (`src/docs.test.ts`) yalnız yapıyı ölçüyor: bağlantı ve çapa, yol, tuzak
  numarası, yapılandırma yolu, oturumun okuduğu bölümler. Cümle içeriğini sabitleyen
  kapılar (dosya haritası, katman şeması, tarihsiz sayı, `schemaVersion` ile sürüm tablosu,
  anahtar tablosu, tuzak dizini, sıradaki tuzak numarası, TESTPLAN'ın mutasyon cümlesi)
  çıktı.
- Oturum sonunda şart olan yalnız TODO ile WORKLOG'un "Şu an"ı ve tarihli girdisi.
  CHANGELOG kullanıcıya görünen bir değişiklikte, TRAPS, DECISIONS ve TESTFINDINGS gerçek
  bir içerik çıkınca.
- Test programı (TODO §8l) donduruldu, kalan fazları tek bir birikim maddesi. Sürekli
  `Mozaik-refactor` worktree'si kuralı CLAUDE.md'den çıktı.
- CI: ölçüm, `ci.yml`'in mutasyon, kapsam ya da yavaş süit beklemediğini gösterdi. Kritik yol
  `playwright install --with-deps`'in apt yarısıydı (main'in koşusunda tek işte 597 sn), o
  yüzden `ci.yml`'de `--with-deps` kalktı. `kanarya.yml` onu tutuyor.

**Babayı koruyan ve kalan.** Veri kaybı riski her zaman durdurur. Şema, göç, `sanitize`,
yedeğin açılması, dizme ve güncelleme yolu teste bağlı, şema değişince hem birim hem E2E.
Etiketi yalnız `npm run yayinla` atıyor ve `ci.yml` ile `windows.yml`'i bekliyor, etiketten
önce Windows'ta gerçek güncelleme testi yeşil olmalı. Var olan E2E ve birim süitleri her push'ta
CI'da koşuyor, site yalnız yeşil bir `main` push'unda yayınlanıyor, birleştirme Alp'in.

**Gerekçe.** Sürecin maliyeti özellik işinin önüne geçti: bir arayüz değişikliği E2E, mutasyon
kanıtı ve dört belge güncellemesi istiyordu, bir belge cümlesi değişikliği bir test
değişikliği oluyordu. Babayı koruyan şey verisinin ve programının güncellemesinin bozulmaması,
o yollar teste bağlı kaldı. Gerisi CI'a ve haftalık koşuya bırakıldı.

### 2026-10-23 · İşaret takvim sayfası oldu, küçük boylar sade çizimden

**Kural.** `kurulum/icon.ico` 16, 20 ve 24 px'te sade, 32 px ve üstünde ayrıntılı
çizimden (`scripts/ikon.mjs`, `SADE_ALTINDA = 32`). Windows %100 ölçekte görev
çubuğunda 24 px'i gösteriyor (Alp), yani babanın her gün gördüğü sade çizim; bu
Windows'ta henüz görülmedi, bir sonraki etiketten önce %100 ve %125'te bakılacak.
**Çizim.** Kullanıcının "asıl ikon" diye seçtiği resimden (`asıl_ikon.jpeg`) ölçülerek
elle çizildi, kopyalanmadı: indigo zemin üstünde iki laciverde kancaya asılı beyaz bir
sayfa ve beş ders sütunu (sarı, mavi, uzun mercan, mor, nane yeşili), resmin kendi
renkleriyle; mavisi zaten `palette.ts`'in `#65b6ec`'i. Sade çizimi kancasız sayfa ve
üç ders: mor `#c576f3` (beyaza karşı 2,89:1), mercan `#fd6454` (2,95:1), mavi
`#3f9fe3` (2,88:1). Sade çizimde sarının yerine mor, çünkü sarı beyaza karşı 1,6:1, ve
mavisi büyük çizimin `#65b6ec`'inden koyu, çünkü o beyaza karşı 2,22:1 (Alp).
**Gerekçe.** Çizim 16, 20, 24, 32, 40 ve 48 px'te açık ve koyu zeminde çizilip
bakıldı (`scripts/ikon-karsilastir.mjs`): ayrıntılı çizimin kancaları ve beş sütunun
aralıkları 16 ve 20 px'te leke, 24 px'te bulanık, 32 px'te okunuyor.
**Denendi, bırakıldı.** Aynı gün önce çizilen dört sütunlu takvim, kullanıcı asıl
ikonu istediği için bırakıldı ve dalı (`ozellik/ikon`) silindi.

### 2026-10-23 · Tek kalıcı checkout; paralel oturuma ve ajana geçici worktree

**Ne.** Alp'in kararı (2026-10-23, 2026-10-24'te paralel oturumlar için netleşti): yalnız
ana klasör kalıcı, `~/GitHub/Mozaikler/Mozaik`. Her iş `main`'den açılan kısa ömürlü bir
dalda yürür. Checkout aynı anda tek dalda durduğu için orada aynı anda tek oturum yazar;
paralel çalışan her oturum ya da ajan geçici bir worktree alır
(`~/GitHub/Mozaikler/Mozaik-<iş>`), dalı birleşince worktree kaldırılır. Sürekli
`Mozaik-refactor` worktree'si de kalktı. Kural CLAUDE.md'nin "Çalışma düzeni"nde.

**Gerekçe.** Kullanıcının kararı. 2026-10-24 sabahı üç oturum aynı anda açıldı, ikisi
worktree'lerde yazıyordu; ana klasörde aynı anda tek oturum yazabildiği için paralel
oturumlar geçici worktree'ye çıktı ve "bir worktree'de tek yazar" kuralı böyle tutuyor.

### 2026-10-10 · Linux'ta günlük kopya Chrome'un app modunda, yalnız Chrome; rpm bırakıldı

**Ne.** Kullanıcının Linux'taki Mozaik'i, `scripts/linux-kur.sh`'nin `~/GitHub/Mozaikler/Mozaik`'in
temiz `main`'inden derleyip `~/.local/share/mozaik/app/`'e kopyaladığı `dist/index.html`.
`scripts/linux-mozaik.sh` onu yalnız `google-chrome` ile, kendi profilinde
(`~/.local/share/mozaik/profil`) ve `--app=file://…` ile açar; Chrome yoksa bunu bildirimle
söyler ve çıkar. `npm run exe:rpm` kaldırıldı. Linux ikilisi (`exe:linux`, `exe:e2e`)
Windows exe'sinin Rust yarısını bu makinede sınayan test aracı olarak kalıyor
([BUILD.md](BUILD.md), "Linux uygulaması"). Yayınlanan Linux paketi ayrı bir karar
(2026-11-16, "Linux sürümü").

**Gerekçe.** Tauri'nin Linux penceresi WebKitGTK, ve kasıyor; ana süitin WebKit koşusunda
19 kırmızı var (TODO B7.21). Babanın motoru Chromium (WebView2). Ölçülenler (TODO B7.28):
sitenin app modu ağsız ilk açılışta hata sayfası veriyor, `file://` vermiyor;
`showDirectoryPicker` Chrome'da var, Brave'de yok; VK1 iki `--app` penceresinde doğru.
Ayrı profil, Chrome'un geçmişini temizlemenin planlara dokunmaması için. Kopya (bağ
değil), çünkü bir bağ herhangi bir dalın sonraki derlemesini izlerdi.

**Önerilip bırakılan: Chromium ya da Brave'e düşmek.** Başka bir tarayıcı başka bir depo
açar; boş bir program "verim gitti" diye okunur (kullanıcının kararı). Brave'de klasör de
yok.

### 2026-10-10 · Linux runner'ı sabit sürümde, `upload-artifact` elle güncellendi

**Ne.** İş akışlarındaki Linux işleri `ubuntu-latest` yerine `ubuntu-24.04`'te;
`actions/upload-artifact` v4'ten v7'ye elle, Dependabot beklenmeden (Alp'in kararı).

**Neden.** `ubuntu-latest` 2026-10-19'da Ubuntu 26'ya geçiyor: imaj, bir yayın kapısı
ve mutasyon parçaları sürerken kendiliğinden değişirse CI'ın kırmızısının kodda mı imajda
mı olduğu ayrılamaz. Ubuntu 26'ya geçiş ayrı ve ölçümlü bir iş olur. Sabitleme geçici: Ubuntu 26'da
Playwright/WebKit bağımlılıkları doğrulanınca `ubuntu-latest`'e dönülür (TODO B7.29). `upload-artifact@v4`
Node 20 uyarısının son kaynağıydı. Linux işleri bütün iş akışlarında (`ci.yml`, `site.yml`,
`surum.yml`, `haftalik.yml`) `ubuntu-24.04`'te, `kanarya.yml` Ubuntu 26'yı haftada bir koşuyor.
Dönüşün işareti kanaryanın yeşili.

---

### 2026-10-10 · Yavaş süitlerin tek istisnası: `yayinla` Windows E2E'yi bekler

**Ne.** Kullanıcının kararı: uzun testler ve yavaş süitler push'u ve birleştirmeyi
beklemez; `npm run yayinla` ise Windows E2E'yi bekler. Bu, "uzun testler hiçbir şeyi
bekletmez" kuralının tek istisnası.

**Gerekçe.** Etiket babanın exe'sine ulaşıyor, Windows onun gerçek ortamı. Push ve
birleştirme babaya ulaşmıyor, onlar beklemez.

**Aynı gün, TP7.** Gerçek exe'nin Windows süiti (`exe-windows.yml`) ayrı bir iş akışı:
haftada bir ve exe'ye dokunan bir `main` push'unda koşar, push'u beklemez. `yayinla` onu
da bekliyor, istisnanın içinde: sürüm commit'i `package.json`'u ve `Cargo.toml`'u
değiştirdiği için süzgeç onu tetikliyor, tetiklemediği yerde (yalnız etiket, `--kuru`)
`yayinla` iş akışını elle başlatıyor. `surum.yml`'e dokunulmadı.

### 2026-10-10 · Refactor adım 4: `programView` pure'un kökünde, teneffüs kesmesi birleşmedi

**Ne.** Alp'in kararı: Program ekranının hesabı (`programView.ts`) §8k'nin ağacındaki
`pure/program/` paketine değil, `pure/`'un köküne tek dosya olarak girdi. `pure/program/`
yalnız `programs` ile `programMask`'ı taşıyor. Ayrıca ekranın ve kâğıdın teneffüste blok
kesmesi (iki algoritma) tek fonksiyonda birleşmedi.

**Gerekçe.** `constraints.ts`, `entities.ts`, `relax.ts` ve `solver.ts` `programs`'ı paketin
`index`'inden alıyor; `programView` de `constraints` ile `entities`'i çağırıyor. Tek `index`
`constraints → program/index → programView → constraints` döngüsü olurdu ve `no-circular`
bir hata. Seçenekler: `programView` kökte (seçilen, tek dosyalık modül kuralıyla da aynı),
`programs` kökte kalır, ya da `programs` yaprağa iner. Kesme: iki algoritma aynı saatte iki
sınıfa yazılmış bir öğretmende farklı hücre çiziyor (RK15); birleştirmek birinin davranışını
değiştirirdi, refactor dalı davranış değiştirmez.

### 2026-10-09 · Görsel regresyon geri geliyor, yalnız kapta ve sıfır eşikle

**Ne.** Yedi sekme, iki tema, 1920×1080. Referans yalnız Playwright'ın sürümü sabit kabında
(`mcr.microsoft.com/playwright:v1.62.1-noble`) üretilir ve karşılaştırılır; yerel koşu
referans üretmez. Eşik sıfır. Referans yalnız fark görüntüsüne bakıldıktan sonra yenilenir.
`kontrol`'ün parçası değil; yavaş süit, haftalık arka planda. Henüz yazılmadı (TODO §8l, Faz 6).

**Gerekçe, ölçülmüş.** Font gömülü, tasarım turları bitti. Aynı yedi sekme iki temada on
kez çekildi: bu makinede de kapta da on dördün on dördü bayt bayt aynı, yani kabın içinde
sıfır eşik kararsız değil. Bu makine ile kap arasında ekran başına 237 ile 4 055 piksel
farklı (yalnız glif kenarları, yazı yumuşatması), tuzak 146'ya göre Windows'la daha fazla:
referans ortamlar arasında tutmaz, kap tek kaynak. 2026-08-25'in `maxDiffPixelRatio 0.01`'i
34 px'ten 48 px'e çıkan bir satırı kaçırmıştı; sıfır eşik onu yakalar. Metin anlık
görüntüleri kalıyor: resim düzeni, metin tamlığı ölçer.

### 2026-10-09 · Yeni WebKit süiti eklenmiyor

**Ne.** WebKit için yeni bir süit ya da CI işi eklenmez; `npm run test:webkit` ve gerçek
Linux exe süiti olduğu gibi kalır. TODO B7.21 (19 kırmızının ayrılması) bu yüzden kapanıyor.

**Gerekçe.** Kullanıcının kararı: Linux yolu ileride Chromium uygulama modu olacak, babanın
yolu WebView2 (Chromium). WebKit hiçbir teslim yolunun motoru olmayacak.

### 2026-10-09 · Uzun testler arkada, birleşmeden önce yerelde `hizli`, tam doğrulama CI'da

**Ne.** Kullanıcının kararı (gece): uzun testler (mutasyon, Windows E2E, WebKit) hiçbir
şeyi bekletmez, arkada koşar. Bir dal `main`'e birleşmeden önce yerelde tam `kontrol`
gerekmez: yerelde `npm run hizli`, tam doğrulama dalın CI'ında.

**Gerekçe.** Kilit tekti ve `kontrol` 15 dakika tutuyordu: aynı akşam bir dalın beş
saniyelik mutasyon kanıtı başka oturumların `kontrol`'ü ve ölçümleri arkasında yarım saat
bekledi. CI aynı süiti zaten koşuyor ve birleşme onun yeşilini istiyor.

### 2026-10-09 · Denendi ve bırakıldı: öneri aramasının testlerini E2E'de ilk başlatmak

**Ne.** `playwright.config.ts`'te `@arama` testlerini ayrı ve önde bir projeye almak
(B5): Playwright testleri proje sırasıyla dağıttığı için en uzun test ilk başlayacaktı.
**Denendi, geri alındı.**

**Gerekçe.** CI'da kazancı yok, ölçüldü: e2e parçaları `--grep-invert @arama` ile koşuyor
ve `@arama` testleri aynı gün kendi işlerine bölündü (`e2e-arama` matrisi), parçaların
listesi ve sırası değişiklikle ve değişikliksiz üçünde de aynıydı. Kazanç yalnız yerel
`kontrol`'de olurdu, ve o ölçülmedi.

### 2026-10-09 · "Şu an"ı ve tuzak numarasını birleşen dal yazar

**Ne.** Kullanıcının kararı (hız oturumu): "Şu an"ı dal yazar, `git merge main`'den sonra ve
birleşmeden hemen önceki son commit'inde. Tuzak numarası da o commit'te verilir.

**Gerekçe.** Üç oturum aynı bloğu yazarsa çatışır. `--ff-only` birleşmede `main` dalın
son commit'inin tam altında durduğu için o commit'in yazdığı "Şu an" çatışamaz; aynı
sebeple tuzak numarası iki dalda aynı anda verilemez. Seçenekler şunlardı: yalnız
birleştirmenin yazması (seçilen), her alana bir alt blok (blok büyür, her birleşme ona
dokunur), bloğu kaldırmak (özet kaybolur).

### 2026-10-09 · TODO'nun arşivi ayrı dosyada, oturum TODO'nun yalnız haritasını okuyor

**Ne.** TODO'nun §10'u, bölümlerin içindeki `[x]` maddeler ve §9'un ham notları
[TODO-ARCHIVE.md](TODO-ARCHIVE.md)'ye taşındı, silinmeden ve birebir. Oturum başında
TODO'nun yalnız §0'ı ve İÇİNDEKİLER'i, sonra işin bölümü okunur. TRAPS'ın başında grup
listesi var, yalnız işin grubu okunur.

**Gerekçe.** Ölçüldü (WORKLOG 2026-10-09, hız oturumu): oturum başının sabit okuması
345 323 bayttan (yaklaşık 96 bin token, %93'ü TODO) 32 154 bayta indi.
WORKLOG'un eski girdileri **taşınmadı**: oturum başında okunmuyorlar ve Read'in varsayılan
2000 satırı tamamen daha yeni girdilerde kalıyor, kazanç yalnız aramada olurdu.

---

### 2026-10-09 · Refactor dalı: merge ile güncel, açık refspec'le itiliyor; union bırakıldı

**Ne.** Kullanıcının kararları (refactor oturumu):
- Dal `main`'i `git merge main` ile alır, rebase yapmaz. Dal artık itiliyor ve rebase
  zorla push ister, hash'leri de değiştirir. Belgelere yine yalnız `main`'in hash'i yazılır.
  `main`'e birleşme `--ff-only`.
- Dal oturumu yalnız kendi dalını açık refspec'le iter (`git push origin <dal>`); zorla push
  ve etiket yok.
- Kurallar CLAUDE.md'nin "Çalışma düzeni"nde, çünkü her oturum onu kendiliğinden okuyor.

**Denendi ve bırakıldı: `.gitattributes`'ta `merge=union`** (WORKLOG ve TESTFINDINGS
için). Geçici bir klonda iki dal aynı yere girdi ekleyince çatışma kalktı, ama iki tarafın
aynı satırları teke indi ve bir girdi satır kaybetti; aynı satırın iki düzenlemesi de
çelişkili olarak yan yana kaldı. Elle çözülen çatışma daha ucuz ve kayıpsız.

**Gerekçe.** Kullanıcının kararı.

### 2026-10-09 · Windows E2E her main push'unda, ve etiket onu da bekliyor

**Ne.** Ana E2E süiti Windows'ta her `main` push'unda koşuyor (`windows.yml`). Siteyi
kilitlemiyor; `npm run yayinla` (ve `--kuru`) etiketi ancak o commit'in `ci.yml` ve
`windows.yml` koşuları ikisi de yeşilse atıyor. `haftalik.yml` Windows işini artık
`windows.yml`'i çağırarak koşuyor (kullanıcının kararı).

**Gerekçe.** Etiket babanın exe'sine gidiyor ve babanın makinesi Windows. İlk haftalık
koşu Linux'ta görünmeyen bir kusuru yalnız Windows'ta gösterdi (B7.22, tuzak 146). Site
beklemiyor, çünkü site babanın asıl yolu değil ve bir Windows koşusu `ci.yml`'den iki
kat uzun.

### 2026-10-09 · v0 bitti

**Ne.** v0'ın çıkma şartı sağlandı: baba gerçek verisiyle bir haftayı Mozaik'te dizdi,
ve 2026-10-08'de gelen geri bildirimi (daha az yazı ve soru, Eyotek'e ve e-postayla
gönderme, zebra) o denemeden geldi. [ROADMAP.md](ROADMAP.md) v0'ı bitti sayıyor, TODO
§8c'deki çıkma şartı maddesi kapandı.

**Gerekçe.** Kullanıcının bilgisi.

### 2026-10-08 · Refactor turu: davranış değişmez, sıra ve park edilenler

**Ne.** 2026-10-08'in refactor analizi ([WORKLOG.md](WORKLOG.md), aynı gün) yirmi bulgu
çıkardı. Belgelerde RF1 ile RF20 arası adını taşıyorlar, adımlar "Refactor adım 0" ile
"Refactor adım 7" arası. Plan ve bağımlılıklar [TODO.md](TODO.md) §8k'de. Kullanıcının
kararları:

- **Refactor dalında davranış değişmez.** Zebra satırlar, tanımsız `--ink`, önceden bozuk bir ilişkinin mesajı ve RF15'in `t()` dizeleri özellik işi, `main`'den açılan ayrı dallarda yapılır. Refactor dalındaki bir commit ekranda ya da bir yedek dosyasında hiçbir şeyi değiştirmez.
- **Sıra.** Adım 0 belge kaydı. Adım 1 yalnız testler (RF16, RF17, RF2). Adım 2 RF3 ve gecelik mutasyon tabanı. Adım 3 RF18. Adım 4 RF8, sonra RF9. Adım 5 RF12, RF10, RF11 ve RF20. Adım 6 RF1. Adım 7 RF5 ve RF6.
- **Boyut eşiği** [BUILD.md](BUILD.md)'nin kuralıyla yükseltilebilir, gerekçesi WORKLOG'a yazılarak.
- **Önceden bozuk bir ilişki** (`notSameDay` ızgarada zaten çiğnenmişken) kendiliğinden çözülmez. Panel ve Kontrol bunu tek cümleyle söyler. Özellik dalının işi.
- **`tsconfig.tsbuildinfo`** git'ten çıkar, ayrı bir commit'te.
- **§8d'deki `sanitize` kanonik anahtar sorusu** ertelendi, ayrıca konuşulacak.
- **Eyotek ve e-posta gönderme yolu** babaya soruluyor. Şema v17 o zamana kadar açılmaz.

**Park edilenler ve gerekçeleri** (kullanıcının kararı, 2026-10-08):

- **RF4, çözücünün bölünmesi.** Sıcak döngü ve ölçülmüş kararlar: `buildIndex`'in kendi anahtar kesmesi (aşağıda, 2026-09-11), `occupy` ve `vacate`'in `place()`'e eşdeğerliği, tuzak 21, 26 ve 122.
- **RF7, çözücü, öneri, fizibilite ve kısıt motorunda kopya yardımcılar.** Sıcak döngüdeki yardımcılar önce A/B ölçümü istiyor (aşağıdaki `buildIndex` dersi), ve RF1, RF4 ile RF6'ya bağlı.
- **RF13, çözücü oturumunun sınıfa çıkması.** Sınıf yaklaşımı uygun, ama RF1 bitmeden yapılmaz ve önce birim testleri yazılır.
- **RF14, markalı kimlik tipleri.** `parseState`'e değen geniş bir diff. Yeni kodda nesne parametreyle riskin çoğu ucuza alınır.
- **RF19, `crypto.getRandomValues` ve önbellekli `Intl.Collator`.** Zararsız ama getirisi çok küçük, acelesi yok.

**Adlar.** Bulgular raporda R1 ile R20 arasıydı. [TODO.md](TODO.md) §1 R1 ile R12 arasını
rakip envanteri için kullandığı için belgelerde RF oldular (R16, RF16 demek). Adımlar A
diye anılmıyor, çünkü A1 ile A10 arası `src/docs.test.ts`'in belge kapılarının adı ve
WORKLOG'da ayrıca bir "A turu" var. Refactor dışı kusurlar RK1'den başlıyor (§8k).

**Gerekçe.** Kullanıcının kararı.

**RF2'nin ret sayısı adım 2'de, mutasyon tabanından önce** (2026-10-09), çünkü sayı ölçülmezken `sat.ts`'in ya da `relax.ts`'in bozuk bir kodlamasını
`verifySuggestion` sessizce eliyor, hiçbir test kırmızıya dönmüyor ve taban skoru hem
yanıltıcı hem RF1'den sonraki skorla karşılaştırılamaz olurdu (kullanıcının kararı).

### 2026-10-08 · Paket ölçütü açılışa çekildi, sorma sırası önce depo ve platform

**Ne.** [CONVENTIONS.md](CONVENTIONS.md) "Hazır çözüm önce" ve [BUILD.md](BUILD.md)
"Bağımlılık kuralı": bir paket programın açılışı için ağa ihtiyaç duymuyorsa
alınabilir, gönderme gibi işler ağı kullanabilir. Sorma sırası: önce depoda olan,
sonra platformun ve framework'ün resmi cevabı, sonra olgun bir paket. Platformun
çözümü belirgin biçimde zayıfsa paket alınır, gerekçesi yazılır.

**Gerekçe.** İlke olan açılışın ağa bağlı olmaması ([PRINCIPLES.md](PRINCIPLES.md), "Açılış
ağa bağlı değil"), çalışma anında ağa hiç çıkmamak değil. Sıra kullanıcının kararı.

### 2026-10-08 · Depodaki gerçek veri kalıyor

**Ne.** Herkese açık depoda bugün duran gerçek veri olduğu gibi kalıyor:
`docs/Örnek Fotolar/`, `docs/RoboDers/`'teki PDF, [TODO.md](TODO.md)'deki iki
öğretmen adı ve kurum adı. Aşağıdaki üç seçeneğin hiçbiri uygulanmıyor. Bundan sonra
depoya **yeni** gerçek veri eklenmez: Roboders'in görüntüleri ve ham notları yalnız
`scratch/`'te durur. Soru kapandı, sonraki oturumlar yeniden sormaz.

**Gerekçe.** Kullanıcının kararı.

**Tartılan üç seçenek** (ileride gerekirse diye, ayrıntısı o günün sohbetinde):
1. Depo private olur. Tek ayar ve geri dönüşü kolay, ama babanın exe'si güncellemeyi
   göremez (manifest girişsiz okununca 404 döner), `Guncelle.cmd` indiremez, ve
   ücretsiz planda Pages private depodan yayınlanmaz.
2. Geçmiş `git filter-repo` ile temizlenir ve zorla itilir. Babanın exe'sine dokunmaz,
   ama her SHA değişir, belgelerdeki commit atıfları boşa düşer, on iki etiketin
   yeniden itilmesi gerekir, PR referansları eski commit'leri erişilebilir tutar
   (GitHub Destek gerekir) ve geri dönülmez.
3. Kaynak private olur, yayın için aynı adla ayrı bir herkese açık depo açılır.
   v2.0.3 ve sonrası güncellenebilir kalır (v2.0.2 kalmaz), geçmiş yeniden yazılmaz,
   ama yayın iki depoya ayrılır ve bir PAT sırrı gerekir. O günkü öneri buydu.

Üçünde de ortak olan: 2026-08-27'den beri herkese açık duran bir şeyin alınmış bir
kopyasını hiçbiri geri getirmez.

### 2026-10-08 · Roboders salt okunur, kodla: dört katman, ve görüntüler depoya girmez

**Ne.** Roboders turu (R6) elle yapılan bir söz değil, `scripts/roboders/` altındaki
üç betikle yapılıyor (`giris.mjs`, `koruma.mjs`, `gez.mjs`), ve koruma Roboders'e
gidilmeden yerel bir sunucuya karşı kanıtlanıyor (`e2e/roboders-koruma.spec.ts`).
Katmanlar: sayfanın içinde yazan fetch, XHR, beacon ve çıkış dinleyicileri; ağda
yalnız GET ve HEAD ile WebSocket'siz bir router; adresinde yazan kelime olan GET'in
durması; ve adından ya da yerinden yazan bir öğeye tıklamayı reddeden, her tıklamada
soran bir gezinti. Giriş korumasız tek pencere, çünkü giriş bir POST: kullanıcı kendisi
girer, betik hiçbir şeye dokunmaz.

**Neden sayfa katmanı.** İlk tasarım yalnız router'dı ve kendi testi onu çürüttü:
sayfadan çıkarken giden istek router'ı atlıyor (tuzak 144). **Denendi:** yalnız
`context.route`.

**Görüntüler ve notlar.** Roboders'in görüntüleri ve ham notları yalnız
`scratch/roboders/`'te, depo herkese açık ve görüntülerde babanın gerçek verisi var
(kullanıcının kararı). Belgelerde öğretmenler yalnız kısaltmasıyla geçer. Depoya yeni
gerçek veri (ad, fotoğraf, PDF) eklenmez (yukarıdaki kayıt).

### 2026-10-08 · Hedef: Roboders'teki ve aSc'deki her iyi özelliğin daha iyisi

**Ne.** Kullanıcının kararı: hedef bir yüzde değil. Hedef, Roboders'teki ve aSc'deki her
iyi özelliğin daha iyisini yapmak, kopyasını değil. Bir özelliğin iyi sayılma şartı,
babaya yeni yazı ya da soru eklemeden iş görmesi. Gerekçe babanın kendi cümlesi:
çok yazı ve soru görünce kafası karışıyor (TODO §0).

**Sonucu.** CLAUDE.md, PRINCIPLES'ın "Özellikler nereden gelir"i ve ASC.md bu hedefi
söylüyor. WORKLOG'un eski girdilerinde geçen "%50", aSc'nin kursla ilgili kısmının yarısı
demek. ASC.md'nin kovaları duruyor. R8'in karar tablosundaki her "alınacak" satırı artık bu şarta göre
okunuyor: babaya kaç yazı ve soru eklediği satırın parçası.

### 2026-10-08 · Babam fikir değiştirdi; ilk dönemin tercihleri bağlayıcı değil

**Ne değişti.** Kullanıcı, 2026-10-08: *"Babam fikir değiştirdi. Bundan sonra geçerli
olan babamın ve benim şimdi söylediklerimiz; eski ilkeyle çatışırsa yeni söylenen
kazanır."* İlkeler iki gruba ayrıldı. Liste değiştirilmeden önce kullanıcıya gösterildi
ve onaylandı:

- **Babanın bir tercihine dayanan, artık geçerli değil:** Sunucusuz, Çevrimdışı, ve
  "Şu an yapılmıyor" listesinden kullanıcı hesapları, veriyi bir servise yükleyen
  paylaşım, bulut senkronizasyonu ve takvim entegrasyonu. İki ilke PRINCIPLES'tan
  silindi, bugünkü duruş orada "Ağ ve servisler" altında.
- **Bir gerçeği koruyan, kalıyor:** Çift tıkla çalışır (eski makine, bilinmeyen
  Windows sürümü), Veri kaybı olmaz, Kullanılabilirlik (babanın zor görmesi), Hedef
  makine (4 GB RAM, çok eski işlemci).
- **İkisine de uymayan, kalıyor:** Türkçe kaynak dil (kodun kuralı), Görsel kalite
  (kullanıcının tercihi), Nasıl çalışılır, ve listenin kalan altı satırı. "Özellikler
  nereden gelir" yeniden yazıldı: asıl rakip Roboders (aşağıdaki kayıt), ve bir
  özelliği reddetmenin yolu artık bir gerçeği bozmak ya da ölçülmemiş olmak.

**Çevrimdışı'ndan kalan.** Babanın makinesinde internet olup olmadığı bilinmiyor, bu
bir gerçek. Bu yüzden "Açılış ağa bağlı değil" cümlesi Çift tıkla çalışır'ın altına
taşındı: ağ isteyen bir özellik ağ yokken kendi işini yapamaz, programı durdurmaz.

**Sonucu.** Babanın Eyotek'e ve e-postaya gönderme isteği bir ilke çatışması olmaktan
çıktı ve bir özellik oldu ([TODO.md](TODO.md) B3.8). Bulut senkronizasyonu (TODO §8a)
artık yasak değil, ama açık soruları duruyor. aSc'nin kova 6'sında gerekçesi yalnız bu
ilkeler olan satırlar yeniden karar bekliyor (R8). Kod bugün hâlâ sunucusuz ve
çevrimdışı ve bunu ölçen testler yerinde. Ağ isteyen bir özellik girerse o ölçüm
daraltılır, kaldırılmaz.

### 2026-10-08 · Asıl rakip Roboders, aSc değil

**Ne.** Kullanıcı, 2026-10-08: baba bugün fiilen Roboders kullanıyor, aSc'yi değil.
Asıl rakip Roboders, ve Mozaik onun yerine geçmeyi hedefliyor. aSc'nin kaydı
([ASC.md](ASC.md)) özellik bilgisinin ikinci kaynağı olarak kalıyor, karar tablosu
geçerli. CLAUDE.md, PRINCIPLES'ın "Özellikler nereden gelir"i ve Kullanılabilirlik'i,
ROBODERS.md ve ASC.md'nin başı buna göre düzeldi.

**Ne değişmedi.** R6'nın güvenlik sözleşmesi, yani Roboders hesabındaki babanın
verisine dokunulmaması, aynen duruyor.

### 2026-10-08 · Rakip envanteri "her şeyden önce" değil, ve yerine bir sıra konmadı

**Ne.** Kullanıcının kararı: rakip envanteri (TODO §1, R6–R9) öteki bölümlerin ön şartı
değil, ve ona bir sıra konmuyor. Babanın geri bildirimi (TODO §8b) envanterin ön şartı
değil, envanterle paralel yürüyor.

**Gerekçe.** "Envanter her şeyden önce" fiilen uygulanmıyordu: 2026-09-24'ten 2026-09-27'ye kadarki
turlar (B5.8–B5.11, elle denetim ve on üç kusuru) R6–R9 açıkken yürüdü. (kayıtlı,
[WORKLOG.md](WORKLOG.md))

### 2026-09-27 · Kısaltmalar sözlükten değil kendi tablosundan

**Neden.** Sözlükte bir anahtar tek bir anlam taşır. Türkçe kısaltma anahtar olarak `t()`'den
geçince Kimya'nın `Kim`'i Müsaitlik şeridindeki "Kim" (kim?) etiketiyle aynı anahtar olur,
ve dört dilde Kimya "Who", "Wer", "Quién", "Qui" okunur (DENETIM DK12). Aynı risk `Tarih`,
`Din`, `Fen` ve gün kısaltmalarında.

**Seçenekler.** Sözlükte bir bağlam eki (`Kim|branş` gibi genel bir mekanizma) ya da
kısaltmalar için ayrı bir tablo. Kullanıcı ayrı tabloyu seçti.

**Ne.** `lang/kisaltmalar.ts` dil başına, Türkçe kısaltmayla anahtarlanmış bir tablo.
`names.ts`'in `builtInShort()` ve `shortDay()`'i onu okur, sözlüklerin kısaltma satırları
yok, "Kim" = "Who" şerit için sözlükte. Kimya "Chm", "Che", "Quí", "Chi".
Bir kısaltma hiçbir cümlenin anahtarına düşemez, yani bu çakışma sınıfının tamamı kapandı.
Test: `i18n.test.ts`'in iki vakası.

### 2026-09-27 · Ders adları ders sayısını belirlemiyor

**Neden.** Ad sayısı günlük ders sayısını belirlerse "Ders adları"na dört ad yazmak günü
dört derse indirir ve yerleşmiş saatleri sorusuz kaldırır (DENETIM DK9: 433 saatin 245'i),
"Günlük ders sayısı" kutusu da 12 demeye devam eder.

**Ne.** Kullanıcının kararıyla sayıyı yalnız "Günlük ders sayısı" belirler. Ad
listesi baştan saatlere dağılır, adı olmayan saat numarasını alır, fazla ad kullanılmaz
(`extraNames()`, kutunun altında bir satır). Sayı kutusu değişince de adlar korunur.
Ad yazmak hiçbir dersi ızgaradan indiremez, bu
yüzden bu yolun DK8'deki gibi bir sorusu yok. Test: `ayarlar.spec.ts` 32'nin iki vakası ve
`entities.test.ts`'in `hourLabels` vakası.

### 2026-09-27 · Gün ya da saat kaldırmak önce kaybı sorar, dersler yerinde bırakılmaz

**Neden.** Ayarlar → Zil ve günler'de dersleri dizili bir günün işaretini kaldırmak
ya da günlük ders sayısını düşürmek, o gün ya da saatteki yerleşmiş ve sabitli dersleri
havuza indirir (DENETIM DK8: örnek okulda Pazar'la 65 saat, 65'i sabitli).

**Seçenekler.** (a) Önce kaybı sayan bir soru. (b) Dersler Müsaitlik'teki kapalı
saatteki dersler gibi yerinde kalıp işaretlenir. (c) İkisi. Kullanıcı (a)'yı seçti,
sabitli dersler aynı soruda ayrıca sayılıyor.

**Neden (b) değil.** Kapalı saat ızgarada durmaya devam eden bir sütundur, kaldırılan
gün ise değildir: dersin çizilecek yeri kalmıyor. (b) günü silmek yerine "kapalı gün"
olarak tutmayı gerektirirdi, bu da `sanitize()`'ın aralık dışı yerleşimi silme kuralını
(tuzak 5), çözücüyü, kâğıdı ve sayaçları değiştirirdi.

**Ne.** `settingsLoss()` yazmanın kendisinin yaratacağı farkı sayar (etkin programda
yerleşmiş ve sabitli saat, öteki programlarda yerleşmiş saat). Soru `School.tsx`'te,
Vazgeç kutuyu eski değerine döndürür. `isTextInput()` yalnız yazı alan kutuları
sayıyor, yani onay kutusundayken Ctrl+Z geri alıyor. Test: `ayarlar.spec.ts` 32'nin
üç vakası ve `storeContract.test.ts`'in onay kutusu vakası.

### 2026-09-26 · Sürüklerken kasma: Sığdır'ın sütunu `cqw`'den değil ölçülen genişlikten, çubuk kendi içinde

**Şikâyet.** Kart, konulabilen hücrelerin satırında gezdirilirken güçlü bir işlemcide
bile takılıyor.

**Önce eski aletler.** 2026-09-12'nin aletleri (`scratch/kasma-*.mjs`) olduğu gibi
koşuldu: örnek okul, Rahat, 1920. x1'de hiç kare düşmüyor, x4'te %0,7–2,2 düşüyor, yani o
günkü çare tutuyor. Şikâyet bu veride görünmüyor (tuzak 119).

**Şikâyetin kendi şekli.** Babanın adsız tam haftası kullanıldı (fikstüre bir öneri
uygulanmış). İki senaryo ölçüldü: havuzdaki kart ve yerleşmiş kart. İki yoğunlukta,
olaylar node saatiyle gönderildi. Rahat'ta x1'de %0 düşüyor. Sığdır'da x1'de %23,
x4'te taramanın tamamı 18–19 kare (saniyede yaklaşık 4). Yerleşim sayısı iki
yoğunlukta aynıydı (47), ama tanesi Rahat'ta 1,8, Sığdır'da 53 ms. Ablasyon:

| Sığdır'da kapatılan | Layout toplamı | Düşen kare |
|---|---|---|
| hiçbiri | 2554 ms | %22,6 |
| `--cell-w` aynı değerde px | 185 ms | %0 |
| `.grid-wrap`'in `container-type`'ı | 1290 ms | %1,8 |
| tablonun yüzde genişliği | 2524 ms | %22,2 |
| üç nokta | 2562 ms | %22,8 |

`gridFit`'ten önceki derleme de aynı kasıyordu (A/B), yani sebep bugünkü değişiklik
değildi.

**Çare 1 (görünmez).** `.grid-wrap`'in içerik genişliği `ResizeObserver` ile
`--wrap-w` olarak yazılıyor. Sığdır'ın `--cell-w`'si `100cqw` yerine onu okuyor, `cqw`
yalnız ilk karenin yedeği. Hücreler 25,53 ve 20,19 px, kırpılma sayıları önceki gibi.
A/B dönüşümlü, üçer koşu, `performance` profili:

| | Önce | Sonra |
|---|---|---|
| havuz kartı, Sığdır, x1 | %23,0–23,4 · Layout 2511–2533 ms | %0 · 168–187 ms |
| havuz kartı, Sığdır, x4 | %100 · Layout 4416–4600 ms | %0,4 · 365–391 ms |
| yerleşmiş kart, Sığdır, x1 · x4 | %23,3 · %94,7 | %0 · %0,7 |
| Rahat, x4, iki senaryo | %0 | %0 |

**WebKitGTK ayrı bir sebep çıkardı.** Gerçek Linux exe'sinde düşen kare iki yoğunlukta
da %16'ydı ve Çare 1 onu değiştirmedi. Sürüklenmeden durulurken ve gezinirken %0'dı.
Sayfanın içinde yedi aday tek tek kapatıldı: hayaletin gölgesi ve katmanı, gölgeleme
düzlemleri, kart halkaları, hedef hücrenin çerçevesi, satırın zemini ve çubuğun
metni. Yalnız çubuğun metni önemliydi: gizlenince %0. Her yazma bir kare düşürüyordu
(3 s'de 26 yazma, 26 kare).

**Çare 2.** `.reason-bar`'a `contain: size layout` konuldu. Exe'de iki yoğunlukta %16'dan
%0'a indi. Chromium'da nötr çıktı (x4'te Layout ve düşen kare aynı). Seçilmeyenler:
- `strict`: boya sınırı çubuğun kenarında bir odak halkasını keserdi.
- Yalnız `layout`: 2026-09-12'de Chromium'u kötüleştirmişti.

Çubuğun görüntüsü iki temada ve üç durumda piksel piksel aynı. Tek fark aynı derlemenin
iki koşusu arasında da çıkan bir köşeydi.

**Testler.**
- `gorunum.spec.ts` 45b: çubuğa yazmanın yerleşimi Sığdır'da Rahat'a oranla ölçülüyor.
  Önce 53,8'e karşı 1,1 ms, sınır 8 kat. `100cqw`'ye dönülünce kırmızı.
- `gercek-exe.spec.ts`: çubuğa saniyede on kez yazmak kare düşürmüyor. Çaresiz ikilide
  26/26, yani kırmızı.
- Sürüklemenin davranış testleri (`program.spec.ts`'in takas ve tahliyesi dahil) yeşil.

### 2026-09-26 · Sığdır kesmiyor, küçültüyor: sınıf adının ilk kelimesi ve 9 px taban

**Şikâyet.** Sığdır'da kart yazıları uzun olunca "…" ile kesiliyor.

**Ölçüm.** Playwright'ta iki veride ölçüldü: adsız dizili fikstüre bir öneri uygulanmış
tam hafta (348/348 saat) ve örnek okul. Kutular 1920×1080 ile Windows %125'in kutusu
(1536×816, DPR 1,25), iki görünümde. Sebep ablasyonla ayrıldı, ve her biri ayrı:
- Babanın verisinde sebep metnin kendisi. Sınıf adları "411A SAY", 12–13 px'te 52–61 px.
  1920'de tek saatlik kart 24,5 px ve 12 px'te üç karakter alıyor. Yazı boyu, harf
  aralığı, gün kenarı ve satır başı genişliği tek başlarına 204'ü en iyi 156'ya
  indiriyordu.
- 1536'da örnek okulun "310"u 21 px, kartın içi 19,19 px. Kart başına 1,8 px, 72 sütunda
  yaklaşık 130 px açık var, ve hiçbir kenarlık ayarı onu kapatmıyor.
- Satır başları: fikstürde sınıf görünümünde 20/20 ("derslik yok" 59 px, kutu 57), ve
  sınıfın adı da (62 px).

**Karar (kullanıcı, iki adımda).** Taslakta beş aday ekran görüntüleriyle gösterildi,
kullanıcı iki yarıyı seçti. İkisi de yalnız Sığdır'da:
- Sınıf adı ilk kelimesiyle yazılır, kartta ve satır başında. Kalanı işaretlemede
  duruyor, yalnız Sığdır'da gizleniyor. Veri değişmedi. Aday olan "aSc'deki gibi bir
  kısa ad alanı" (şema v17) seçilmedi.
- Sığmayan satır kesilmek yerine küçülür (`platform/gridFit.ts`, `--fit`). Satırın
  yüksekliği küçülmemiş boyda kalır.

**Ölçütün kendisi yanlıştı, ve karar değişti.** Taslaktaki "1920'de 12 kırpık" sayısı
`scrollWidth > clientWidth` ile sayılmıştı. `clientWidth` en yakına yuvarlıyor (24,53 →
25), ve 25 px'lik yazı ekranda "41…" çizilirken sayaçtan geçiyordu. Exe'nin ekran
görüntüsü yakaladı (tuzak 140). Doğru ölçütle, yani yazının ve kutunun kesirli
genişliğiyle, 10 px'te 71/211 kart kırpık kalıyordu, 9,5 px'te 44, 9 px'te 2. Kullanıcı
9 px'i seçti.

**Sonuç**, doğru ölçütle ve tam haftada:

| | Önce | Sonra |
|---|---|---|
| fikstür 1920, öğretmen · sınıf | 204 · 26, satır başı 4 · 20 | 2 · 0, satır başı 0 · 0 |
| fikstür 1536, öğretmen · sınıf | 211 · 70 | 81 · 26 |
| örnek okul 1536, öğretmen · sınıf | 315 · 152 | 0 · 2 |

Taşma her durumda 0, satır 38,5 px'te sabit. Exe'de (WebKitGTK, 1920×1121) fikstür
7 · 0 kırpık. Kalanların hepsi ya günün ilk saatinde (gün kenarı 3 px) ya da 1536'da,
tek saatlik kartta.

**Bedeli.** İlk sürüm her React commit'inde bütün satırları silip yeniden yazıyordu:
130 ms, üç yerleşim. Şimdi yalnız metni ya da genişliği değişen satıra dokunuyor.
Sıradan bir Delete ve Ctrl+Z'de (10 commit, A/B üçer koşu, `performance` profili)
Layout toplamı ve RunTask toplamı HEAD'le aynı: 3,05–3,31 s'ye karşı 3,06–3,19 s.

**Kaydedilen istisna.** DESIGN.md'deki 12 px taban artık Sığdır'da, yalnız sığmayan
satır için 9 px.

### 2026-09-26 · Çoklu takas, Kontrol'ün Sıkışık cümlesi ve ilk ilişki: "aynı gün olmasın"

**Çoklu takas (TODO B5.7).** Takas yalnız tek hedef blokta teklif ediliyordu. Ölçüm
eksik tek durumu gösterdi: iki saatlik bir blok öğretmenin başka sınıftaki iki tek
saatinin üstünde. Kullanıcının onayladığı kural: hedefler bırakılan saatleri tam
dolduruyorsa (aynı gün, boşluksuz, üst üste binmeden, toplam boy aynı) hepsi aynı
sırayla kartın eski saatlerine geçer. Sınıfın kendi dersi ile öğretmenin başka
sınıftaki dersi aynı saatteyse bu takas değil, hücre reddedilir. Ekrandaki işaret
değişmedi, yalnız cümle "(2 blok)" diyor.

**Kontrol'de Sıkışık.** `hasProblem` Sıkışık bir satırda da doğru dönüyordu, ve
babanın her sınıfı tam dolu olduğu için kutu tam bir haftada da "Dikkat edilmesi
gereken noktalar var… İmkânsız yazan satırlar" diyordu (gerçek exe turunda görüldü).
Kullanıcı ayrı bir cümleyi seçti: yalnız Sıkışık varsa yeşil kutu "Sorun görünmüyor"
diyor ve Sıkışık'ı adıyla anlatıyor: açık saati yüküne eşit ya da çok yakın, çünkü
Sıkışık %85'ten başlıyor.

**İlk ilişki (TODO B5.3).** Beş alt madde ölçüldü, hiçbirinde babanın kullandığına
dair kanıt yok (sıra ve gerekçe TODO B5.3'te). Kullanıcı kartlar arası ilişkinin ilk
dilimini seçti: iki ders arasında "aynı gün olmasın". Kararları:
- Ayrı bir varlık (`State.relations`, şema v16), dersin alanı değil, çünkü ilişki iki
  derse ait ve aSc'nin ilişki türleri buraya eklenecek.
- Sert kural: seviyesi yok, bir bırakmayı engelliyor, öneri araması onu esnetilebilir
  bir yol saymıyor. Sonradan çiğnenen ilişki Kontrol'de ihlal, dersler oynatılmıyor.
- Düzenleme dersin sayfasında (kartın sağ tık menüsü → Dersi düzenle). Dersler
  tablosuna sütun eklenmedi, çünkü tablo zaten yana kayıyor.

### 2026-09-26 (akşam) · Denendi ve bırakıldı: bütçesi yetmeyen komşuluğu artan bütçeyle yeniden sormak

**Soru.** Fikstürün boş ızgarasında Ö6'nın Cumartesisi reddedilince motor 6 buluyor,
CP-SAT 5. Aşağıdaki dört deneme bütün 4 günlük komşuluklara aynı büyük bütçeyi
veriyordu. Denenmeyen şey, komşuluk sorusunun iki cevabını ayırmaktı. `unsat`, o
komşulukta daha ucuz hafta olmadığının kanıtı. `budget` ise bilinmiyor demek. Bugün
ikisi aynı muamele görüyor.

**Ölçüm** (izli bir kopyada, `performance` profilinde, tek hat: `teacherHours`, ret ve
önceki hafta ile). 785 komşuluk sorusu soruldu. 4 günlüklerin 42'si `unsat`, 2'si
`sat`, 27'si `budget`. 5 günlüklerin 5'i `unsat`, 13'ü `budget`. Sınıf çiftlerinin 456'sı
`unsat`.

**Deneme.** Bir sınırda turlar bitince, o sınırda bütçesi yetmeyen komşuluklar bir kez
daha soruldu, bütçe ESC katı. Yalnız bir cevaptan sonra (`previous` doluyken) açıldı.

| ESC | Tek hat, `teacherHours` | Hattın süresi |
|---|---|---|
| 0 (bugün) | 6 | 17,0 s |
| 3 · 4 · 5 · 6 | 5 · 5 · 5 · 5 | 27,6 · 26,4 · 32,1 · 29,9 s |
| 8 · 10 | 6 · 6 | 22,3 · 32,6 s |

Yedi hat paralel koşunca (fikstür, ret, ikişer koşu, A bugün, B ESC 4):

| | A | B |
|---|---|---|
| arama | 72,9 · 76,3 s | 91,1 · 92,7 s |
| en az saat | 6 | 6 |
| en az öğretmen · zaten geldiği gün | 7 · 7 | 6 · 6 |
| karma az saat | 6 | 4 |
| öteki yollar | aynı | aynı |

Bu koşunun `PREV`'i önceki koşunun çıktısıydı ve `teacherHours`'u taşımıyordu, yani
uygulamanın gerçek "önceki" listesiyle birebir aynı değil.

**Neden bırakıldı.** Hedef, yani çekirdekler paylaşılırken ret sonrası en az saatin
5 olması, tutmadı. Arama da %24 uzadı. Üç yol iyileşti, ama kural "süre aynı ya da daha
kısa" diyor. Tek hatta ESC'nin dar bir aralıkta tutması (3–6 evet, 8 ve 10 hayır) bu
aramanın yörüngeye duyarlılığını bir kez daha gösteriyor (aşağıdaki girdi). Kod
değişmedi. Açık kalan: ret sonrası en az saat fikstürde 6.

### 2026-09-26 · Denendi ve bırakıldı: fikstürde ret sonrası 5, karma yolun 2 saati, tutan ipucu

Üç açık iş ölçüldü, üçü de motor değişmeden kapandı.

**Fikstürün boş ızgarası, KY'nin (Ö6) Cumartesisi reddedilince.** Motor 6 saat
buluyor, CP-SAT'ın kanıtlı en iyisi 5 (Ö6 Perşembe 11–12, Ö11 Cuma 11, Ö3
Cumartesi 6 ve 12). Önce farkın nereden geldiği ölçüldü:
- CP-SAT'ın haftası motora eski hafta olarak verilince motor 5'i buluyor. Yani
  model 5'e izin veriyor, fark aramanın erişiminde.
- Motorun 6 saatlik haftası sabit tutulup bir bölge serbest bırakılınca CP-SAT'ın
  en azı: 2 ya da 3 gün serbestken 6, 4 gün (Perşembe–Pazar) serbestken 5, bütün
  hafta 5.

4 günlük komşuluk zaten deneniyor, ama 1 000 çatışmada bulunamıyor. Denenenler:

| Deneme | Sonuç | Süre |
|---|---|---|
| bugünkü | 6 | 48 s |
| cevaptan sonra saat açılan ve reddedilen öğretmenin bütün sınıflarının haftası serbest | 6 | 48 s |
| cevaptan sonra 4 gün ve üstü komşuluklar 4 000 ya da 10 000 çatışma | 5 | 89–94 s, erken hafta 11 saat |
| olağan turlardan sonra 4 ve 5 günlük tırmanma turu, 4 000 çatışma | 5 | 67 s, erken hafta 40 s'de |
| aynı tur erken gösterimden sonra | 6 | 62 s |

Bu tablonun bütün satırları makine düşük güç profilindeyken alındı. Hiçbiri hem 5'i
hem bugünkü süreyi ve erken haftayı tutmadı. Sonuç yörüngeye çok
duyarlı: aynı tur yerini değiştirince 5 de 6 da buluyor. Babanın dosyasında ret
sonrası 5 zaten bulunuyor. Açık kalıyor.

**Karma yolun "3 ders ve 2 saat"i.** CP-SAT'ta yeniden ölçüldü:
- En çok üç el değişimiyle en az açılan saat 180 s'de 4'ün altına inmedi (alt
  sınır 1).
- "Tam 2 saat açılsın" diye sorulunca kanıtlı en az 2 el değişimi: KY Cumartesi
  11–12, 410A'da HE'nin dersini ED, 412B'de MÇ'nin dersini YM veriyor. Motorun
  denetçisi bu haftayı kabul ediyor.
- Motor bu haftadan başlayınca (aşağıdaki tutan ipucuyla) daha da iyisini buldu:
  1 saat ve 3 ders (AV Cumartesi 11; 411A'da YG, 410A'da ED, 412B'de YM).

Yani karma az saat yolunun gösterdiği "1 ders ve 3 saat"ten daha az saatli haftalar
var, ama arama kendi başına onlara ulaşmıyor. Kapanmadı.

**Ipucu sorusu hiç tutmuyor (tuzak 139).** Yeni bir formül başlangıç haftasını
varsayım olarak soruyor. Soru her formülde anında reddediliyor, çünkü bir dersin her
saati başlangıç diye soruluyor (211 blok için 455 başlangıç). Blok başına tek
başlangıç soran ve karma yolların el değişimini de bilen bir sürüm denendi, ölçüm
babanın dosyasında, ikişer koşu:

| | Bugün | Ipucu tutunca |
|---|---|---|
| ilk arama | 98,4 s | 96,5 · 104,7 s |
| karma az ders / az saat | 1 ders 4 saat / 1 ders 3 saat | 1 ders 5 saat / 1 ders 5 saat |
| karma saat ve sınır | 6 | 5 |
| ret sonrası süre | 114,9 s | 101,6 · 100,8 s |
| ret sonrası en az saat | 5 | 7 |
| ret sonrası en az öğretmen | 6 | 7 |

Süreler makinenin düşük güç profilinde alındı, iki sütun da aynı profilde (TESTFINDINGS
2026-09-26): süre aşağı yukarı aynı. Yalnız karma saat ve sınır iyileşti, gerisi kötüleşti. Kod olduğu gibi
kaldı, yorumları yaptığı şeyi söylüyor.

### 2026-09-26 · Öneri araması: eşleşme yolu boşa aramıyor, karma yollar kendi hattında

**Değişen.** İki şey değişti:
- Eşleşme yolu (`reassign`) ilk bedeli, yani açılan saati, sıfıra indiremezse
  duruyor. Böyle bir hafta `offer()`'da zaten atılıyordu. Buna rağmen ikinci
  bedel, el değiştiren ders sayısı, küçültülmeye devam ediyordu.
- Karma iki yol (`handFew`, `handHours`) yedi worker varsa kendi hatlarında.
  En az saat yolunun ilk haftasını bekliyorlar ve onu `seed` olarak alıyorlar.
  Daha az worker'da en az saat yolunun arkasında, eskisi gibi. Bir cevaptan
  sonra kendi eski haftaları varsa beklemiyorlar.

**Önce ölçülen.** Babanın dosyasında, node'da, hat başına bir süreç ve altısı
paralel. Arama en yavaş hatta bitiyordu:
- en az saat, sonra karma az ders, sonra karma az saat: 56,9 s;
- eşleşme: 54,2 s, bu veride hiçbir şey bulmadan;
- sınır, blok şekli, haftalık saat: 48,7 s.

Eşleşme hattı tek başına 13,5 s'de ilk bedeli bitiriyordu (0'a inmeden), 30,2 s'ye
kadar ikinciyi küçültüyordu. Düzeltmeden sonra tek başına 10,9 s. Karma hat en az
saatin haftasıyla tek başına 22 s sürüyor, yedi süreçle 47–50 s. Bu makinenin
sekiz çekirdeğinin dördü düşük güçlü, yani sürelerin çoğu hatların çekirdek
paylaşımı.

**Ölçüm, üç düzen.** A bugünkü, B eşleşme düzeltmesi, C ikisi birlikte. Her
koşuda bütün yolların sonucu aynı.

| Veri, arama | A | B | C |
|---|---|---|---|
| babanın dosyası, node, üç koşunun ortancası | 65,6 s | 60,9 s | 57,6 s |
| babanın dosyası, KY Cumartesi Olmaz, node, iki koşu | 72,9 · 77,1 s | 78,1 · 73,1 s | 63,5 · 64,3 s |
| fikstür, boş ızgara, node | 70,4 s | | 58,6 s |
| dizili fikstür, node | 62,2 s | | 56,1 s |
| babanın dosyası, Linux exe, iki çift | 46,8 · 48,0 s | | 44,0 · 42,7 s |
| aynı, Olmaz'dan sonra | 59,6 · 57,2 s | | 50,6 · 51,1 s |
| aynı, Olur'dan sonra | 37,5 s | | 33,1 · 32,5 s |

Exe'de üçüncü bir çift makine yavaşken koşuldu, ikisi birden yavaşladı ve C yine
öndeydi (87,3'e karşı 67,0 s). Sonradan anlaşıldı ki makine o sırada düşük güç
profiline geçmişti (TESTFINDINGS 2026-09-26). Tablodaki öteki ölçümler ondan önce
alındı, A, B ve C her seferinde art arda koşuldu. Kalite, babanın dosyası ve iki fikstürde yol yol
aynı:
- zaten geldiği gün bedel 7;
- en az saat 4;
- en az öğretmen 6;
- sınır 9 saat;
- karma 1 ders ve 3 saat (dizili fikstürde de);
- Olmaz'dan sonra en az saat 5.

Ayrı hatta karma yollar `seed` olmadan 1 ders ve 7 saate düşüyordu. Yeni test
(`relaxLaidOut.test.ts`) bunu soruyor, `seed`'i başlangıç zincirinden çıkaran mutasyon
onu kırmızıya çeviriyor (6 saat).

**Denenmeyen ve sebebi.** Bütçeleri kısmak. 2026-09-25'te üç bütçe denemesinin
üçü de kaliteyi bozdu (aşağıdaki iki girdi). C'de hatlar 50–64 s arasında dengeli
bitiyor, tek bir darboğaz kalmadı.

### 2026-09-25 · Raptiye dururken görünmez, ve havuz çekmecesi boşken kendini kapatıyor

**Raptiye dururken görünmez** (kullanıcının kararı). Raptiye hücrenin üstüne gelince, klavye odağında ve kart sabitliyken görünür.
"Hover'da beliren kontrol bulunmaz" kaygısı iki yoldan karşılanıyor: sabitli kartta
raptiye hep görünür, ve aynı iş sağ tık menüsünde de var.

**Havuz çekmecesi boşalınca kendiliğinden kapanıyor**, çünkü boş bir tepsi yeri hiçbir
şey için tutar. Kapanma tercihte değil çizimde (`writeDock`'u yalnız düğme çağırıyor):
`LessonPool.tsx` kart yokken `pool-closed` çiziyor, düğmeyi kapatıyor ve tercihe
dokunmuyor. Chromium'da ölçüldü (v15 örnek dosyası, 2 bekleyen kart):
- açık çekmece 143 px;
- otomatik dizme hepsini koyunca 49 px, düğme kapalı, tercih yazılmadı;
- Ctrl+Z kartları geri getirince çekmece kendiliğinden 143 px'e açıldı;
- elle kapatılmış çekmece boşalıp yeniden dolunca kapalı kaldı (tercih "kapali").

Kart sayısı süzgeçten sonra sayılıyor, yani süzgeç sıfıra inerse de çekmece kapanır. Bu kaynaktan okundu,
ekranda üretilmedi, çünkü süzgecin branşları bekleyen kartlardan geliyor.

### 2026-09-25 · Cevap defteri: "en az" müsaitlikte, cevaplar planın verisi, karma yollar ve önizleme

**Değişen (TODO B5.11).** Öneri panelinde her yolun `Sorular`'ı var. Orada sorular
öğretmen öğretmen sıralı, her birinde `Olur` ve `Olmaz`. `Olmaz`'ın dört türü var:
yalnız bu saatler, bütün gün, en fazla N saat, öğretmene hiç dokunma. `Olur`
değişikliği bedelsiz kabul eder, arama kalanı arar. Cevaplar planın verisi (şema
v15). `Izgarada göster` yolun haftasını ızgarada işaretli çizer. İki karma yol
eklendi: dersi aynı branştan başka öğretmene verip daha az saat.

**Kullanıcının kararları.**
- **"En az", müsaitlikte en az değişiklik demek.** Derslerin saati ve yeri
  serbest, bir dersin başka öğretmene geçmesi de müsaitliğe dokunmaktan iyi.
  Plan aşamasında ölçülen şey başka bir yöne bakıyordu. Bugünkü öneri babanın
  dizili 199 bloğunun 140–149'unu oynatıyor, CP-SAT'a göre en az saatte 48–62 blok
  yetiyor. "Az oynatarak diz" o yüzden önerildi, ama bedel olarak eklenmedi.
  Oynayan ders yalnız önizlemede sayılıyor ve işaretleniyor.
- **Cevaplar plan verisi, oturumun değil.** Öğretmenlere sormak günler sürüyor.
  Ayrı bir makine anahtarı ve oturum da seçenekti. Kullanıcı en pahalısını,
  şemayı seçti: cevaplar plan kopyasıyla, geri alla ve dosyayla birlikte taşınıyor.
- **Önizleme ızgarada, "Program 2"de değil.** Program alternatifleri yalnız
  ızgarayı ayırıyor, müsaitlik plan genelinde. Bir öneriyi Program 2'ye uygulamak
  Program 1'in öğretmen saatlerini de açardı. Kopya plana uygulamak da bu turda yok.
- **Karma yol iki satır:** az ders (önce el değiştiren ders, sonra saat) ve az
  saat (en çok üç ders el değiştirerek). CP-SAT'ta bu veride 1 ders ve 3 saat, 3
  ders ve 2 saat, hiç el değişimi olmadan 4 saat.
- **Saf el değişimi yolu en çok üç dersse gösteriliyor.** Cevap verilince yol bu
  veride ilk kez bulundu, ama 9 ve 15 dersi el değiştirerek.
- **İşaretler:** açılan saat güçlü, yer değişen sade. Güçlü demek kalın çizgi,
  tarama ve "+". Sade demek ince kesik çizgi. Önerilen haftada ~140 blok yer
  değiştiriyor, ikisi aynı güçte olunca dört açılan saat görünmüyordu.
- **Her cevaptan sonra arama yeniden koşuyor**, 40–60 s. Kullanıcı "yeterli"
  dedi. Toplu cevap ve yalnız etkilenen yolları aramak da seçenekti.
- **"Bundan azı yok" kanıtı bırakıldı.** LP 0,39, kanıt güvercin yuvası türünden
  (aşağıdaki 2026-09-25 girdisi). Panel "bulduğumuz en küçük" demeye devam ediyor.

**Arama, ölçülerek.** Ret sonrası en az saat yolu babanın dosyasında 8 saatte
kalıyordu, CP-SAT'ın en iyisi 5. Ölçülen adımlar:

| Deneme | Sonuç | Süre |
|---|---|---|
| önceki (takılan haftadan) | 8 | 61 s |
| doğrudan yeniden dizerek (`startRelaid`) | 8 | 10,7 s |
| yolun kendi eski haftasından | 6 | 20 s |
| komşuluk 5–6 güne kadar, tek başına | 6 | 16,6 s |
| kendi eski haftası ve 5–6 günlük komşuluk | **5** | 18 s |
| bütçe 300 000 çatışma | 5 | 120 s |
| bütçe 150 000, komşuluk 2–4 | 6 | 41 s |

Girenler üç şey: kendi eski haftası, geniş komşuluk ve `startRelaid`. İkisinden
birini kaldıran mutasyon testi kırmızıya çeviriyor. Fikstürde (boş ızgara) aynı
ret 6'da kalıyor, CP-SAT 5. Bütçeyi büyütmek bunu değiştirmedi, açık kalıyor.

**Karma yolların ölçümü.**
- İlk hâli: "en az bir ders el değiştirsin" katı bir cümleydi ve ipucu haftasını
  reddetti (tuzak 137). Sonuç 1 ders ve 7 saat.
- Varsayım olunca: 1 ders ve 3 saat, CP-SAT'la aynı.
- Az saat yolu ayrı hatta 2 ders ve 7 saate düştü. Az ders yolunun haftasından
  başlayınca 1 ders ve 3 saat. Bu yüzden ikisi en az saat yoluyla aynı worker
  hattında, sırayla.
- O hat en yavaş hat oldu (63 s, ötekiler en çok 45 s). Karma yolların bütçesi
  150 000'den 60 000 çatışmaya indi: aynı boyutlar, 8–10 s daha kısa.
- CP-SAT'ın "3 ders ve 2 saat"i bulunamadı.

**Denendi ve bırakıldı.**
- Karma yolları en az öğretmen hattına taşımak (13 s'de biten hat): az ders yolu 1 ders
  ve 6 saate düştü.
- Karma yolları iki ayrı hatta koşmak: az saat yolu 2 ders ve 7 saat.
- Ret sonrası geniş bütçe (300 000 çatışma): 5 saat ama 120 s.

**Bedeli.**
- `dist/index.html` 1 079 384 bayttan 1 111 510 bayta çıktı (32 kB).
- Arama babanın dosyasında Linux exe'sinde 47–50 s'de bitiyor. Önceki turda 33 s.
  Sebep karma yollar. İlk öneri yine 5–6 s.
- Ret sonrası arama 64 s. Önceki turda 38 s.

### 2026-09-25 · Öneri tek bir "en küçük" değil, babanın seçeceği yollar; arama worker'da

**Değişen.** Kurulamayan haftada panel artık aynı değişiklik türünün farklı
"ucuz" tanımlarını da ayrı yollar olarak gösteriyor (TODO B5.10). Öğretmen
saatinde üç yol var: zaten geldiği güne saat, en az saat (yan yana), en az
öğretmen. Bunlara iki yol eklendi: saat ve sınır birlikte, ve dersi aynı
branştan başka bir öğretmene vermek. Sınır, blok şekli ve haftalık saat eskisi
gibi duruyor. Her yol babanın cümlesiyle yazılıyor: "KY Cumartesi 3–4. saatlere
de gelebilirse hafta kuruluyor." Bir değişikliğe `Olmaz` denebiliyor, ve arama o
değişiklik olmadan yeniden koşuyor. Arama worker'larda, yol başına bir hat.

**Neden.** Aile başına tek bir "en az değişiklik" önerisinde hangi çarenin gösterileceği
aramanın rastlantısı (bu veride 10 ayrı 4 saatlik çare görüldü). Ana iş parçacığında
sırayla koşan arama ilk öneriyi 25–51 s'de veriyordu.

**Kullanıcının kararları.**
- "En mantıklı" tek bir ölçüt olarak seçilmedi: "hepsi olsun, babam seçsin,
  benim en başta dediklerim en üstte". Panelin sırası kullanıcının listesi.
- Karışık yol (saat ve sınır) ve ders–öğretmen eşleşmesi ayrı yollar olarak
  istendi. Eşleşme bu veride bulunamasa da kalıyor, "bulursa gösterir".
- Worker, ana iş parçacığına dönen bir yedekle.
- Panel kompakt: satırda cümle, `Uygula` ve `Ayrıntı`; `Olmaz` Ayrıntı'nın içinde.

**Worker.** Vite worker'ı ayrı bir parça olarak üretir ve tek dosyaya gömülmez (aşağıdaki
2026-08-25 denemesi). Worker sayfanın kendi betiği, bir `blob:` worker (tuzak 136), dosyaya
bayt eklenmedi. `blob:` worker Chromium'da `file://`'dan 5/5, Linux exe'sinde 4 paralel
çalıştı. Çözücünün kendisi ana iş parçacığında kalıyor.

**Arama.** Bir yolun bedeli ağırlıklı ve iki aşamalı:
- zaten geldiği gün: saat + gelinmeyen gün başına 2;
- en az saat: önce saat, sonra yan yana olmayan saat;
- en az öğretmen: önce öğretmen, sonra saat.

Daha ucuz hafta önce en iyi haftanın yakınında aranıyor: 2, 3 ya da 4 gün, ya da
iki sınıfın bütün haftası serbest. Bir tur boş geçince bütün hafta soruluyor.
Babanın verisinde CP-SAT'ın en iyilerine ulaşılıyor: 4 saat, KY'nin 6 saati,
bedeli 7 olan "zaten geldiği gün".

**Denendi ve bırakıldı.**
- **"Azı yok"u LP ya da eşleştirmeyle kanıtlamak.** Aynı modelin LP gevşetmesi
  babanın verisinde 0,39 veriyor, yani en fazla "en az 1". Kanıt güvercin yuvası
  türünden. CP-SAT onu 8 iş parçacığı, kesme düzlemleri ve öğrenilmiş cümlelerle
  5 s'de veriyor.
- **Durma sınırını 20 000 çatışmaya indirmek.** Süre 78 s'den 25 s'ye indi ama
  kalite dağıldı: en az saat 6, sınır 26.
- **Komşuluk başına 300 çatışma.** 85 s'de bitiyor ama en az saat 5'te kalıyor.
  1 000'de kaldı.
- **Erken göstermek için aramanın sırasını değiştirmek.** Kalite düştü (en az saat
  5, en az öğretmen ilk hâlinde 4 öğretmen). Yerine arama hiç değişmeden ilk
  komşuluk turunun sonunda anlık bir kopya gösteriliyor.
- **Saf ders–öğretmen eşleşmesi.** Tarayıcıdaki çözücü bu veride 100 000
  çatışmada hiç hafta bulamadı. CP-SAT'ta en iyi bulunan 8 ders (alt sınır 3),
  bir el değiştirmeyle 3 saati kanıtlamak 64 s sürdü. Açılan saatlerle
  ağırlıklandırılmış karma bedel (W = 2, 4) yüzlerce saat açan anlamsız haftalar
  verdi.
- **Sınır yolunun sayısı.** Komşuluk araması 9 saatlik aşımı buluyor ama 6 yerine
  7 sınırla (eski, bütün hafta araması 6 buluyordu). Bu kayıp, önerinin
  hızlanmasının bedeli olarak kabul edildi.

### 2026-09-24 · Kurulamayan haftaya öneri, ve onu bir SAT çözücü buluyor

**Değişen.** Otomatik dizme takılınca program kendiliğinden ikinci bir arama
yapıyor: hangi değişiklikle hafta kurulur (TODO B5.9). Öneri dört aileden gelir:
kapalı öğretmen saati, günlük sınır (dersin, öğretmenin günlük ve art arda), blok
şekli, ve son çare olarak haftalık saat. Sınıfın ve dersliğin kapalı saati hiçbir
ailede yok. Her öneri bulunduğu haftayla gelir. `verifySuggestion` o haftayı
değişmiş verinin üstünde `blocker()`'a ve `rules.ts`'e sorar, geçmeyen öneri
gösterilmez. Arama `pure/relax.ts`'te, kullandığı SAT çözücü `pure/sat.ts`'te.
Takılan dersin sebep cümlesi de değişti (`holeReason`): artık yalnız sınıfın boş
saatlerini soruyor, sınıfın kendi kapalı saatini hiç göstermiyor.

**Kullanıcının kararları.**
- Öneri sonuç satırının altında, ızgaranın üstünde bir panelde duruyor.
- Arama kendiliğinden başlıyor.
- Yollar karışık tek bir liste değil, ayrı ayrı sunuluyor.
- Dört aile de öneriliyor.
- Bu turda plandan iki sapma oldu:
  - Motor, planın dediği gibi onarımın genişletilmesiyle değil kendi SAT
    çözücümüzle yazıldı (ölçüm aşağıda).
  - Panel ilk gösterimden sonra sıkılaştı: her yol tek satır, ayrıntısı
    `Ayrıntı` ile açılıyor.
- Öneri, ailesi bitince gösteriliyor. Kullanıcı "babam için hangisi kolaysa"
  dedi, ve okurken yerinde değişen satırlar az gören biri için en zor olanı.

**Gerekçe, ölçülmüş.** Babanın verisinde (adsız kopya `src/fixtures/tam-dolu-kurs.json`),
depo dışındaki OR-Tools CP-SAT'a göre en küçük çareler şunlar: 4 öğretmen saati,
ya da 9 saatlik ihlal eden 6 sınır değişikliği. Blok şekliyle kurulmuyor. Her ders
en az bir saat kalırsa saat azaltarak da kurulmuyor. Ölçülen yollar:

| Yol | Öğretmen saati | Not |
|---|---|---|
| Onarımı bedelle genişletmek, sonra birer birer silmek | 12 | kural ailesi öneri çıkaramadı |
| Aynısı, büyük komşuluk küçültmesiyle | 14 | |
| MiniSat'ın JavaScript derlemesi | "0 ile olmaz" 0,44 s | 64 MB bellek sınırına çarptı |
| Kendi SAT çözücümüz | 4 | 6 sınır ve 9 saat; toplam yaklaşık 31 s |

Kendi çözücü, bulduğu boyutlarda CP-SAT'ın en küçükleriyle birebir aynı. Aynı
çözücü, yerel aramanın bulamadığı ama var olan bir haftayı da buluyor. Dört saat
açıkken çözücü 208/211'de kalıyor. Öneri araması "değişiklik gerekmiyor" diyor
ve haftayı yaklaşık 6 saniyede kanıtlıyor.

**Denendi ve bırakıldı:**
- Onarım aşamasına bir bedel (kapalı öğretmen saati, sınır aşımı) ve silme süzgeci
  eklemek. Silme süzgeci her değişikliği tek tek geri alıp haftanın onsuz onarılıp
  onarılamadığını soruyordu. Sonuç 16 saatten 12'ye indi. Kurallar kapalıyken bile
  onarım 210/211'de kaldı. Bedelin ağırlığı 10'a çıkınca hiç açmayıp takıldı.
- Çekirdek güdümlü alt sınır (OLL). İlk çekirdek 93 literal çıktı, ve sonraki soru
  bütçede bitmedi.
- Sınıf başına alt sınır. Her sınıfı tek başına çözüp en küçüklerini toplamak
  geçerli bir alt sınır verirdi. Babanın verisinde her sınıf tek başına 0 çıktı:
  çelişki sınıfların öğretmen paylaşmasında.
- Aile bütçesini milisaniye vermek. Sonuç makineye göre değişirdi. Bütçe artık
  çatışma sayısı (`FAMILY_CONFLICTS`), saat yalnız genel bir tavan.
- Bedel sayacını ilk haftanın bedeliyle (175) kurmak. Formül büyüdü ve her soru
  yavaşladı. Sayaç 8'den başlayıp gerekirse ikiye katlanıyor.

**"En az" denmiyor.** Aşağı doğru arama "bundan azı yok"u kanıtlayınca öneri
`proven` işaretlenir ve panel "Bundan küçük bir değişiklik yetmiyor" der. Babanın
verisinde bu kanıt çatışma bütçesinde bitmiyor, ve panel "Bulduğumuz en küçük
değişiklik bu" diyor. Sebep ölçüldü: "3 saatle olmaz" bir eşleştirme, yani güvercin
yuvası kanıtı, ve çözümleme tabanlı bir SAT çözücü onu üstel sürede kanıtlar. CP-SAT
doğrusal gevşetmesiyle görüyor.

**Bedeli.**
- `dist/index.html` 37 885 bayt büyüdü (1 017 106'dan 1 054 991'e).
- Brotli'li hâli 258,9 kB, sınırın 1,1 kB altında.
- Babanın verisinde ilk önerinin görünmesi Otomatik diz'e basıştan yaklaşık 34 s
  sonra, aramanın bitmesi 56 s sonra (tarayıcıda, bu makinede).
- Kısıtlar artık iki yerde yazılı: `blocker()`'da ve SAT formülünde. Ayrışırlarsa
  sonuç yanlış bir öneri değil "öneri yok" olur, çünkü denetçi `blocker()`.
  Kural ARCHITECTURE.md'de.

**Eki, aynı gün: dizili dersleri yerinde tutarak yol yoksa yeniden dizmek
(kullanıcının kararı).** Exe turunda babanın kendi dosyası açıldı: 330 saat dizili,
12 blok havuzda. `Otomatik diz` dizili dersleri yerinde tutar, ve öyle hiçbir
ailede yol yok: boş saatler 2 saatlik bloklara uymayacak kadar parçalı, ve hiçbir
değişiklik yerleşmiş bir dersi oynatmıyor. Panel "bir yol bulunamadı" diyordu.
Kullanıcıya soruldu; arama artık o durumda sabitlenenler dışındakileri de yeniden
dizerek sürüyor (`relaid`), panel bunu söylüyor, düğme "baştan yerleştir" diyor.
Babanın dosyasında `Otomatik diz`: ilk öneri 25 s, arama 35 s (exe, WebKitGTK).

**Açık kalan.**
- Blok şekli ailesi babanın verisinde bütçesinde cevap veremiyor. CP-SAT
  "olmaz"ı 0,6 s'de veriyor.
- Babanın makinesinde süre ölçülmedi.

### 2026-09-24 · Linux ikilisi, ve gerçek exe WebDriver ile sürülüyor

**Karar (kullanıcı).** Bir Linux exe'si derleniyor, ama yalnız geliştirme ve test
için: yayınlanmıyor, Release'e girmiyor ve kendini güncellemiyor. Seçenekler
soruldu ve "dağıtılacak da" seçilmedi. O yol bildirim şemasını, iş akışını ve
güncelleme yolunu büyütürdü.

**Yöntem.** Gerçek pencere `tauri-driver` ile sistemin `WebKitWebDriver`'ı
üstünden, WebDriver protokolüyle sürülüyor. Playwright elenmedi, olamıyor:
yalnız kendi getirdiği tarayıcıları sürüyor, WebKitGTK webview'ı onlardan biri
değil. Otomasyon için uygulamaya kod eklenmedi. `tauri-runtime-wry`
`TAURI_WEBVIEW_AUTOMATION=true`'yu okuyor, `tauri-driver` onu kendisi koyuyor.

**İstemci bağımlılıksız.** WebDriver JSON-HTTP, ve gereken yirmi uç `fetch` ile
yazıldı (`scripts/webdriver.mjs`). WebdriverIO ya da selenium-webdriver bir
devDependency ve onlarca alt paket getirirdi. Playwright koşucu olarak kaldı,
çünkü süitin geri kalanı onu konuşuyor.

**Denendi ve bırakıldı: WebDriver'ın kendi girdisi.** Öğe tıklaması, Actions API
ve metin gönderme bu makinede `unsupported operation` ya da `invalid argument`
döndü. `GDK_BACKEND=x11` ile XWayland'da da, WebKit'in MiniBrowser'ıyla da aynı
sonuç çıktı. Girdi sayfanın içinde üretiliyor (tuzak 127), ve XWayland'a
geçmek hiçbir şey kazandırmadığı için program Wayland'da açılıyor.

**Sahte ev dizini varsayılan.** Program `HOME` ve XDG dizinleri bir test
klasörüne yönlenmiş hâlde açılıyor. Gerçek Belgeler klasörü bu makinede babanın
planını tutuyor, ve bir test onu ezmemeli.

### 2026-09-24 · Çözücü takılınca vazgeçmiyor, onarıyor

**Değişen.** `solver.ts`'in ikinci katmanı. Geri sarmalı arama `STALL_LIMIT`
düğüm boyunca iyileşmezse ya da ağacı tükenirse en iyi ızgara bir onarım
aşamasına geçiyor (yinelemeli ileri arama): yersiz bir blok, en az blok iten
hücreye konur ve itilenler sıraya girer. Yanında iki yeni parça var. Tam dolu bir
sınıfın boş kalamayacak hücrelerini soran pay denetimi (`coverable`), ve sık
yersiz kalan bloğu ağırlaştıran bir sayaç. `STALL_LIMIT` 2 000. Onarım da iyileşmeden blok başına 500 hamle geçerse duruyor.

**Denendi, kaldırıldı: vazgeçmek.** Takılınca bir dersi "vazgeçildi" diye işaretleyip en
iyi ızgarayı tabana dondurmak ve kalanları yeniden aramak (`reseed`, tuzak 26). Onarım
vazgeçilen dersi de sıraya aldığı için vazgeçmenin işi kalmadı.

**Gerekçe, ölçülmüş.** Kullanıcının not defteri: "Roboders'te program oluşuyor,
bizde oluşmuyor". Babanın verisinin anonimleştirilmiş kopyasında
(`src/fixtures/tam-dolu-kurs.json`), Roboders'in açık saatleriyle eski çözücü
2,7 saniyede 206/211'de takılıyordu, yenisi 0,5–1,5 saniyede 211/211 diziyor (16
tohumla ölçüldü, depodaki tohum tek). Veri olduğu gibi ise bir program yok, onu
tam çözücü kanıtlıyor. Yeni çözücü orada 199 yerine 203 blok koyuyor ve bütçenin
tamamını değil 6 saniyeyi harcıyor. Örnek okul değişmedi (367/367, 367 düğüm).

**Denendi ve bırakıldı:**

- Onarım tek başına, ağırlıksız: sekiz tohumun dördünde son blok için döngüye
  girdi ve 15 saniyede bitmedi. Ağırlıkla sekizde sekiz.
- Onarımı 20 000 düğümlük ilk takılmada başlatmak: ilk takılma 4,5. saniyede
  geliyordu. 2 000'de 0,3. saniyede geliyor, ve sonuç değişmiyor.
- Kural dolduran blokları (aynı ders günde en fazla 2, öğretmenin günlük sınırı)
  itebilen onarım, pay denetimi ve ağırlık olmadan: 207'den 205'e düştü, yani tek
  başına işe yaramadı. Kodda kaldı, çünkü babanın verisinde iki kural da
  bağlayıcı, ama ağırlıkla birlikte onsuz hâli ayrıca ölçülmedi.
- Onarımın kendi durma sınırını sabit 100 000 hamle koymak: çözümü olmayan küçük
  rastgele dünyalarda her koşu saniyeler sürdü ve `invariants.test.ts` zaman
  aşımına düştü. Sınır blok sayısıyla ölçekleniyor.

**Bedeli.** Ağır dünyaların hepsinde daha çok blok yerleşiyor (`gercek-olcek-imkansiz`
229'dan 474'e), ama `gercek-olcek-sikisik`'te eski çözücü 3,7 saniyede 413'te
duruyordu, yenisi 15 saniyenin tamamında 420'ye çıkıyor. Hâlâ ilerleyen bir
onarım durmuyor. Bu turda böyle bırakıldı ve kullanıcıya henüz sorulmadı; bugünkü
çaresi "Durdur", ki o ana kadarki en iyi ızgarayı veriyor.

**Açık kalan.** Yalnız dört öğretmen saatinin açıldığı, çözümü çok az olan
kopyası 30 saniyede de dizilmiyor (208–209/211). Gerçek bir kullanıcının o sınırda
durması beklenmiyor, ama ölçüldü ve yazılı.

### 2026-09-12 · Havuz ızgaranın kullanmadığı yere açılıyor, ve tepsi kaydığını söylüyor

**Değişen.** Havuz tepsisi artık ızgaranın kullanmadığı boşluğa açılıyor
(`dockHeightForRoom`, `platform/poolSplit.ts`), ve taşan bir tepsi altında kart
kaldığını uygulamanın zaten kullandığı solmayla söylüyor (`.pool-list`'e
`attachScrollFade`). Kullanıcı kararı, ölçüm gösterildikten sonra.

**Neden.** Kaydırma çubuğunun kapladığı genişlik 0 px ve ekranda çubuk görünmüyor, yani
kaydırılabilir bir tepsi kaydığını kendi söylemeli. Babanın verisinde, onun baktığı
1600x1000'lik exe kutusunda, 205 kartın 19'u görünüyor ve 182'si katlamanın altında
kalıyordu, 18 öğretmen grubunun yalnız biri sığıyordu. Aynı ekranda ızgaranın kabı kendi
tablosundan 75,6 px uzundu ve o şeritte hiçbir şey çizilmiyordu.

**Gerekçe.** Alınan yer kimsenin kullanmadığı yerdi ve ölçüldü: çareden sonra
ızgaranın boş şeridi 0,9 px'e indi ve ızgara iki kutuda da kaydırmaya başlamadı.
Görünen kart 19'dan 38'e, 1920'de 23'ten 69'a çıktı. Kural dört yerden sınırlı,
ve her sınır ölçülmüş bir durumu karşılıyor: odadan fazlasını almaz, tepsinin
göstereceğinden fazla açılmaz (on bir kart elliyi alacak tepsi açmasın), tavanı
geçmez, ve kullanıcının kaydettiği boydan küçülmez. Kaydedilen tercih **yeniden
yazılmıyor**, çünkü bugünün okuluna göre büyüyen bir çekmece yarının sayısı
olmamalı. Tutamağa dokunulduğu an kural susuyor ve sayı kullanıcınındır.

**Denendi ve bırakıldı: `.grid-wrap`'i içeriğine sabitleyip artanı `.pool`'a
`flex-grow` ile vermek.** Aynı 38 kartı veriyor, ama tutamağı iki yönde de
öldürüyor: 60 px yukarı ve 60 px aşağı sürükleme havuzun boyunu hiç
değiştirmiyor (ölçüldü, üç koşu). Sebebi mekanik, büyüyen bir flex öğesinin boyu
tabanından bağımsız hâle geliyor, yani `--dock-h` yazılıyor ama ekranda bir
karşılığı olmuyor. Bir kontrolü yer kazanmak için feda etmek bir çare değil.

**Denendi, bırakıldı: deste rozetini geri getirmek** (2026-08-28'de kullanıcı isteğiyle
kalktı). Teori destenin kaç kart taşıdığının görünmemesiydi. Ölçüm teoriyi düşürdü: babanın verisinde üç bloklu deste hiç
yok, en kalabalığı iki, yani rozetin söyleyeceği şey onun ekranında zaten yok.
Kaldırma kararı yerinde duruyor.

### 2026-09-12 · Sürüklerken kasmanın çaresi: sıklık, ve elenen dört aday

**Karar (kullanıcı).** Gerekçe çubuğunun cümlesi en çok 100 ms'de bir yazılır
(`REASON_GAP`, `platform/drag.ts`, `88fffc2`). Sebep: `textContent` yazmak 6704 nesnelik belgede tam
yerleşim tetikliyor, hedef hücre her değiştiğinde bir kez.

**Ölçüm.** Aynı ağaçta, üçer koşu: düşen kare %9,5–14,1'den %1,1'e, Layout
543 ms / 107'den 216 ms / 42'ye. Kenar kaydırmasında %12–13'ten %0–0,8'e.

**Denenip elenen dört aday, sayılarıyla:**

- `contain: layout` çubuğa — %21,7 · %22,8 · %24,3, yani **tabandan kötü**.
- `flex: 1 1 0; min-width: 0` metin kutusuna — %13,1 · %12,7 · %12,2, tabanla
  aynı. İkisi de yerleşim kökünü belgeden almadı.
- Hayalet karta kendi katmanı (`will-change: transform`) — %14,2 · %13,5 ·
  %14,6, tabandan farksız, Paint da kıpırdamadı.
- Metin kutusunu akıştan çıkarmak (mutlak konum) — %3,8 · %7,4 · %4,9, yani
  gerçekten işe yarıyordu ve seçilmedi: çubuğun düzenini değiştiriyor, ve
  kısma aynı sonucu düzene dokunmadan veriyor.

**Çarenin içindeki ikinci karar:** renk ile cümle **birlikte** yazılır. Sınıf
yazması bedava ve erken geçirilebilirdi, ama o zaman çubuk yeşile döner ve hâlâ
kırmızı cümleyi okur. Bir hüküm iki parçaya bölünmez.

**Riski ve nasıl kapatıldığı:** tehlike hızlı kareler değil kuyruktaki son
yazma — el, penceresi kapalıyken girilen bir hücrede durursa çubuk bir önceki
hücreyi anlatır. `e2e/program.spec.ts` o sözleşmeyi ölçüyor ve kuyruk yazması
iptal edilerek kırmızıya döndürüldü. Kalıcı kural TRAPS'te, tuzak 117.

### 2026-09-12 · Dolu hücrenin hükmü kartın üstünde: `box-shadow`, `outline` değil

**Karar (kullanıcı).** Sürükleme sürerken hedef satırdaki her kart, hücresinin
hükmünü iç halka olarak taşır (`styles.css`, `table.grid.dragging tbody td.can-*
> .card`). Sebep ölçüldü: kart hücrenin zeminini %83,7 örtüyor ve kartın kendi
paleti uyarı renginin birkaç puan yakınında, yani dolu ve engelli bir hücre ile
boş ve takas edilebilir bir hücre ekranda aynı krem kareyi gösteriyordu.

**`box-shadow: inset`, `outline` değil.** Bir `outline` odak halkasıyla
çakışırdı ve kartın kendi köşe yarıçapını izlemezdi. Ek DOM ve JS yok, çünkü
`can-*` sınıfı sürüklemenin tek geçişli önizlemesinden `<td>`'de zaten duruyor.

**Bedeli ölçüldü ve sıfır çıktı**, ama ilk ölçüm %60–72 düşen kare demişti ve
çare az kalsın yanlış yere gömülüyordu: o koşular ölçümü alan oturumun kendi
arka plan süitiyle aynı pencereye denk gelmişti. Dönüşümlü A/B ile sessiz
pencerede halka var %0,7 · %1,9 · %0,0, halka yok %1,5 · %0,4 · %0,4. Kalıcı
kural TRAPS'te, tuzak 118.

`can-ok` kuralı tamlık için yazıldı ve neredeyse ulaşılamaz: dolu bir hücrenin
hükmü ya takas ya tahliye (ikisi de uyarı) ya da ret. İki tarama 67 engelli ve
4 uyarılı dolu hücre saydı, bırakılabilir bir tane bile yok.

### 2026-09-12 · Önce/sonra ölçütü: birincil iz toplamı, doğrulayıcı düşen kare

**Değişen.** Sürükleme ölçümlerinde birincil ölçüt artık iz toplamı (Layout
milisaniyesi ve adedi), düşen kare yüzdesi doğrulayıcı.

**Sebebi ölçüm.** Paylaşılan bir makinede beş koşu %9,5 · %10,4 · %14,1 · %28,2
· %33,0 verdi, oysa aynı beş koşunun iz toplamları birbirinin yüzde üçü
içindeydi. Yüzde, makinenin o anki yükünü taşıyor; iz toplamı taşımıyor.

**Sonucu bir karar için görünür:** B4.7'nin iki adayından kısma (%1,5–3,4)
gürültü bandının altında kalıyor ve yüzdeyle bile ayırt edilebiliyordu, ama
akıştan çıkarma (%3,8–7,4) yalnız yüzdeye bakılsa gürültüye karışırdı; onun
ayrımı izde nettir (Layout 557 → 121 ms). Yani ölçüt seçimi bir adayın
elenmesini değiştirebilirdi.

---

### 2026-09-12 · `preference.ts` yaprak, ve zincir depoya inmiyor (ölçüldü)

Klasör kararından sonra sorulan soru: katman grafiğinde sıfır ihlal kalması
kısmen `preference.ts`'in yaprak sayılmasından geliyor, ve o dosya
`localStorage`'a dokunan bir yol taşıyor. `i18n.ts` onu çağırdığına göre saf
mantık katmanı dolaylı olarak depoya bağlanmış olabilir mi?

Ölçüldü, olmuyor. `i18n.ts`'in çağırdığı şey fabrikanın kendisi
(`preference(...)`), ve o çağrı yalnız kapanış kuruyor: depoya inen yollar
dönen nesnenin `read`, `write` ve `apply`'ı. Saf katmandaki yedi modülün
`i18n`'den aldığı tek ad `t`, ve `t` modül düzeyindeki bir değişkeni okuyor,
depoyu değil. Dinamik olarak da ölçüldü: kaydedici bir `localStorage` kurulup
yedi saf modül yüklendi ve `t()` çağrıldı, dokunuş sayısı sıfır. Aletin kör
olmadığı aynı koşuda gösterildi, `readDil()` bir dokunuş üretiyor.

Yani taksonomi veriye uydurulmadı: `preference.ts` yalnız `storage.ts`'i
import eden, State'i ve React'i bilmeyen bir modül, ve ARCHITECTURE'ın düzyazısı
onu zaten yaprak diye anıyordu.

Kalan risk yazılı olsun: kural modül düzeyinde, dışa aktarım düzeyinde değil.
Bir gün saf bir modül `readDil`'i import ederse `katman-yaprak` bunu görmez.
Görülmesi istenirse yol açık: dil tercihini `platform/`'a taşıyan küçük bir
bölme, bugün yalnız iki üretim dosyasına dokunur (`ui/T.tsx`, `ui/main.tsx`).
Bugün yapılmadı, çünkü ölçülen bir sorun yok.

---

### 2026-09-12 · Klasörler katmanların adını taşıyor: `leaf` · `pure` · `platform` · `ui`

**Değişen.** `src/` düz bir klasördü ve ARCHITECTURE.md'nin tarif ettiği üç
katman dosya sisteminde hiç görünmüyordu. Bir katman ihlali ancak biri fark
ederse görünüyordu. Klasörler artık o katmanların karşılığı.

**Ölçüt tekti:** bir katman ihlali bir klasör sınırını geçen import olarak
görünsün. Adlar yeni bir taksonomi değil, ARCHITECTURE'ın kendi dört
başlığının İngilizcesi: yapraklar, saf mantık, durum ve tesisat, bileşenler.

**`state` değil `platform`.** Üçüncü katman iki şey barındırıyor: durum
(`store`, `toolState`) ve makinenin kendisi (`folder`, `desktop`, `update`,
`version` tarafı, baskı seçenekleri). `state/` o klasörün yarısını anlatırdı.

**Bir klasör adının işi, yanlış bir importu yanlış göstermek.** `pure/`
içindeki bir `import { useState } from 'react'` satırı kendini ele veriyor;
`logic/` ya da `domain/` bunu yapmıyor, çünkü ikisi de yan etki hakkında bir
şey söylemiyor. Ad bu yüzden seçildi.

**Denendi ve bırakıldı: `dom/` ile `hooks/` alt klasörleri.** Bir sınır,
yasakladığı bir şey varsa sınırdır, ve bu ikisinin arasında yasaklanacak bir
şey yok: aynı katmandalar, aynı şeyleri import edebiliyorlar, aralarındaki bir
import ihlal değil. Üstelik ayrım temiz de değil — `drag.ts` doğrudan DOM'a
yazan grupta duruyor ama bir kanca, yani React'i import ediyor. Temiz olmayan
bir ayrımı klasöre çevirmek onu kalıcılaştırmaktan başka bir şey yapmaz.

**Sınırı ölçen araç aynı kararla seçildi (`2a83380`):** dependency-cruiser,
ESLint'in `import/no-restricted-paths` kuralına karşı. Kural dosya dosya bakar
ve döngüyü hiç görmez; dependency-cruiser grafiği kurar, döngü ile katmanı tek
yapılandırmada tarif eder ve grafiği çizdirebilir. Sınırın adı ile sınırı ölçen
şey ayrı verilirse birbirini tutmayabilir, o yüzden birlikte verildi.

### 2026-09-12 · Biome bakıldı, kurulmadı

ESLint ile Prettier'ın ikisinin de yerine geçebilir ve çok daha hızlı. Bu turda
kurulmadı, çünkü ikisi de bu depoya yeni girdi ve göç maliyeti bugünkü
kazançtan büyük: kurallar, yapılandırma ve biçim commit'i yeniden yazılırdı.
Hızın bugün bir sorun olduğu ölçülmedi. Karar yeniden bakılabilir, tetikleyici
şu olur: biçim ya da lint adımı `kontrol`'de fark edilir bir yer tutmaya
başlarsa.

---

### 2026-09-12 · Hedef ölçek %100

**Ne.** Hedef kullanıcı uygulamanın ölçeğini %100'de kullanıyor, %125 ya da %150'de değil.

**İki eksen ayrı.** Windows'un kendi DPI ölçeklemesi gerçekten büyük ve bu kullanıcının
kendi cümlesiyle kayıtlı (`styles.css`, kök yazının 16'dan 13 px'e inmesinin sebebi).
Uygulamanın kendi `--ui-scale`'i ise %100 ve bu da kullanıcı kararı (`SCALE_DEFAULT = 1`).
%150 gerekçelerde "okuyucunun ölçeği" diye değil "şeridin en çok baskı altında olduğu
ölçek" diye geçer.

**Ölçüm kuralı.** Bir düzen kusuru önce %100'de ölçülür, %150
ikinci ölçüm olarak kalır ve hiçbir testten çıkarılmaz, çünkü merdiven hâlâ %80
ile %150 arası ve tavan bilerek ulaşılabilir bırakıldı.

**Erişilebilirlik tabanı bundan zayıflamıyor, tersine bağlayıcılaşıyor.**
%100'de 12 px alt sınırı, programın kendiliğinden geldiği ekranın hedef
kullanıcının gerçekten kullandığı ekran olduğu anlamına geliyor.

---

### 2026-09-12 · Tercih normalize'ları geniş kalıyor, boolean kabulü duruyor

**Değişen.** Bir şey değişmedi, ve yazılan şey bu: `normalizeDock`,
`normalizeRibbon` ve `normalizeAvailClock` `unknown` alıp hem depodan gelen
dizeyi hem boolean'ı kabul etmeye devam ediyor.

**Soru neydi.** Bu üç fonksiyona bugün doğrudan boolean veren bir çağıran yok.
Kabulün tek sebebi fabrikanın yazma yolu: `preference.ts`'in `write` ve `apply`'ı
depoya koymadan önce `normalize(value)` çağırıyor ve `value` orada `T`, yani bu
üç tercihte boolean. Yani ya imza geniş kalacak, ya boolean fabrikanın içindeki
tek bir dönüşüm noktasına alınıp normalize'lar daralacaktı.

**Karar: geniş kalıyor.** Üç gerekçe var ve birincisi ölçüldü.

Birincisi, daraltmanın bedeli sessiz. Üç fonksiyonun boolean dalı kaldırılıp
birim süiti koşuldu: 10 iddia düştü ve hepsi aynı biçimdeydi,
`false: expected 'acik' to be 'kapali'`. Sebebi `false !== 'kapali'` ifadesinin
doğru olması, yani `applyRibbon(false)` şeridi kapatmak yerine depoya `'acik'`
yazardı. Dal ölü değil, her yazımda koşuyor.

İkincisi, fabrikanın yazma yolundaki normalize bir güvence ve testi var: aralık
dışı bir sayı depoya sınırında giriyor (`scaleLike().write(9)`). O güvenceyi
korumak `normalize`'ın `T`'yi de görmesi demek, yani geniş imza bir kaza değil
sözleşmenin sonucu.

Üçüncüsü, tuzak 44'ün dersi tam tersi yönde: orada bir tipi eleyen bir guard her
sürüklemede varsayılanı yazmıştı. Geniş kabul kendi başına bir kusur değil,
kayıtsız kalması kusur.

**Bedeli ve kapısı.** Bedeli üç satırlık bir dal ve "bu tip nereden geliyor"
sorusunun cevabının fabrikada olması. Kapısı `src/preferences.test.ts`'in
sözleşme tablosu: her iki yönlü tercih için `[false, 'kapali']` ve `[true, 'acik']`
satırları var, yani dalı kaldıran biri yeşil geçemiyor.

**Yanında kapatılan bir boşluk.** Temanın makineyi izlememesi (2026-08-27) birim
katmanında yalnız `normalizeTheme(null) === 'light'` ile ölçülüyordu, ve
`fallback` ayrı bir fonksiyon olduğu için ikisi o test yeşilken ayrışabilirdi.
`preferences.test.ts`'e makinesi koyu isteyen bir dünyada tercihin OKUNDUĞU
hâlini ölçen testler eklendi, hareket tercihinin aynı makinede makineyi izlediği
karşıtlığıyla birlikte. Üç mutasyon da kırmızı: `fallback` sistemden türesin,
`normalizeTheme` sistemden türesin, bozuk kayıt sisteme düşsün.

---

### 2026-09-12 · Şerit daralınca neyi sırayla feda edeceğini söylüyor

**Değişen.** Araç şeridinin bir daralma kuralı var ve `docs/LAYOUT.md`'nin şerit
standardında altıncı madde olarak yazılı: önce gruplar arasındaki boşluk
kapanır, sonra iç grupların başlıkları gider, sonra düğmelerin kelimeleri gider,
düğmeler ve menüler hiç gitmez. Açılış başlığı hiçbir adımda gitmiyor. Eşikler
bir ölçek basamağı değil şeridin kendi genişliği (`@container`), yani dar bir
pencere %100'de de aynı adımlara ulaşıyor.

**Gerekçe.** Tuzak 48 bu kuralı zaten yazıyor ve üst çubuk onu uyguluyordu,
şerit uygulamıyordu. Ölçüm (a81c79a, 1920 px, Program şeridi): %80'de esneyen
pay 669,9 px, %100'de 391,4 px, %125'te 78,5 px, %150'de 0 ve "İşlemler" düğmesi
kutunun 80,7 px dışında. Yani kusur hedef kullanıcının kullandığı ölçekte
görünmüyor ama %125'te pay bir düğmeden dardı: kusuru doğuran şey `516f963`'ün
eklediği Renk grubuydu ve bir sonraki grup aynı şeyi yeniden doğururdu. Tek bir
grubu menüye indirmek o yüzden seçilmedi, bu bir kez daha kapatır ve kuralı
yazmaz.

**Kelime feda edilirken ad kalıyor.** Düğmeler yazıyı çıplak bir metin düğümü
olarak çiziyor ve hepsinde `aria-label` yok, yani `display: none` erişilebilir
adı da götürürdü ve iki test katmanı bir kontrolün adı üstünde anlaşamaz olurdu
(tuzak 56). Kelime bu yüzden yazı boyu sıfırlanarak gidiyor: metin düğümü
erişilebilirlik ağacında duruyor, yalnız çizilmiyor.

**Yatay kaydırma seçilmedi.** Taşan düğmeyi erişilemez olmaktan çıkarıp görünmez
yapardı, yani kusuru teşhis edilemez hâle getirirdi, ve `.ribbon` bölüm çizgisini
ve konumlanmış bir düzlemi taşıyor (tuzak 54).

**Sonuç ve bedeli.** %150'de Program şeridinin payı 0 ve 80,7 px taşmadan 230,8
px paya ve sıfır taşmaya geçti, %125'te 78,5'ten 159,8 px'e. `dist/index.html`
1 006 340'tan 1 006 755 bayta çıktı (+415). Kuralın üç adımı da, sıranın kendisi
de, açılış başlığının korunması da ve adın feda edilmemesi de `e2e/serit.spec.ts`'te
ölçülüyor: altı mutasyonun altısı kırmızı.

---

### 2026-09-12 · Tema ilk boyamadan önce kuruluyor, `<head>`'de klasik bir betikle

**Değişen.** `index.html`'in `<head>`'ine `type="module"` taşımayan bir betik
kondu: `ders-programi-tema` okunuyor ve `<html>`'e `data-theme` yazılıyor. Aynı
betik `scripts/favicon.mjs`'in şablonunda da duruyor (tuzak 93).

**Gerekçe.** Derlenmiş tek dosyada `main.tsx` inline bir modül betiğinin içinde, yani
spec gereği ertelenmiş: belge ayrıştırıldıktan sonra koşuyor. Temayı yalnız o yazınca
4 kat yavaşlatılmış işlemcide karanlık tema kayıtlıyken ilk kare dokuz açılışın
dokuzunda açık zeminle geliyordu, sonra karanlığa dönüyordu. Hedef kullanıcı zor
görüyor, ve kullanılabilirlik ilkesi kontrastı süs değil gereksinim sayıyor.
Klasik bir betik ayrıştırmayı bloklar, yani "ilk boyamadan önce" bir yarış
olmaktan çıkıp bir garanti oluyor: düzeltmeden sonra aynı ölçüm sıfır.

**Bu bir davranış değişikliği ve bilerek yapıldı.** Refactorun "davranış
değişmez" kuralının dışında duruyor, çünkü kapatılan şey refactorun beşinci
adımının kendi sözüydü ("tercih ilk boyamadan önce yazılır"): sözleşme
fabrikada tutuyordu, ihlal `main.tsx`'in derlenmiş dosyada ne zaman koştuğundaydı.

**Kapsam yalnız tema.** Ölçek, yoğunluk, şerit ve müsaitlik saati `main.tsx`'te
kaldı, çünkü ölçülen tek görünür fark renkti: ötekiler geç uygulandığında düzen
kayması 0,0002'nin altında. Sekiz tercihin hepsini taşımak `index.html`'e sekiz
anahtar ve sekiz normalize kuralının ikinci kopyasını koyardı.

**Bedeli ve kapıları.** `dist/index.html` 693 bayt büyüdü. Üç dizenin iki yerde
olması tuzak 77'nin şekli, o yüzden `src/preferences.test.ts` `index.html`'i
okuyup betiğin gövdesini koşturuyor ve `themePreference`'ın cevabıyla
karşılaştırıyor. Betiğin belge başında depoya dokunmasının tuzak 108'i
tetikleyip tetiklemediği varsayılmadı, ölçüldü: tetiklemiyor, sınır "belgeden
önce" ile "belgenin `<head>`'i içinde" arasında. Ölçümler TESTFINDINGS'te.

---

### 2026-09-12 · PLAN.md ikiye ayrıldı, tuzak listesi silindi

**Değişen.** `docs/PLAN.md` iki dosya oldu. Canlı kalan kısmı
[ROADMAP.md](ROADMAP.md): yalnız gelecekteki sürümler (v2, v3, v4), her birinin
çıkma şartı ve hâlâ cevabı beklenen sorular. Geri kalanı
[plan-v0-arsiv.md](plan-v0-arsiv.md): donmuş bir tarihsel kayıt, bir daha
güncellenmiyor, ve en üstünde 2026-09-12'de kaynaktan doğrulanmış bir "bugün
yanlış olan ne" tablosu taşıyor.

**Gerekçe.** Bir belgenin bir işi olur. Karışık bir arşiv ne plan olarak
güvenilir ne kayıt olarak okunur, ve yanlış olduğu bilinen bir cümle bir
belgede durduğu sürece bir gün doğru sanılır.

**Silinen.** Belgenin on dokuz maddelik tuzak listesi arşive de alınmadı, tek
satırla [TRAPS.md](TRAPS.md)'ye yönlendirildi. Sebebi iki listenin çelişmesi ve
numaralarının tutmaması: PLAN'ın 14'ü TRAPS'te 11, 15'i 12, 16'sı 13. Koddaki
altı yorum PLAN'a atıf yapıyordu ve bir kısmı zaten TRAPS numarasını
kullanıyordu, hepsi TRAPS'e çevrildi.

### 2026-09-11 · Kod refactoru: makine tercihleri tek fabrikada

**Değişen.** On beş makine tercihi artık `src/preference.ts`'teki tek fabrikadan
kuruluyor: tema, dil, yazı büyüklüğü, ızgara ve arayüz yoğunluğu, havuz çekmecesi ve
boyu, araç şeridi ve kendiliğinden gizlenmesi, müsaitlikte saat, hareket, örnek veri
satırı, kâğıt seçenekleri, program kart rengi ve görülen sürüm notu. Anahtarları ve
"Veriler nerede" tablosundaki adları `src/preferenceKeys.ts`'te tek listede duruyor,
`storageReport` satırlarını oradan okuyor. Programın çağırdığı adlar (`readTheme`,
`applyScale`, `writeDock` ve öteki) değişmedi, fabrika nesnelerinin kendi
fonksiyonları.

**Neden.** Tercih başına kendi try/catch'li okuma ve yazma kopyaları ayrışmıştı: bir değerin
saklanmadan önce normalize edilip edilmediğinde (havuz boyu ediyordu, ölçek etmiyordu) ve
bir boolean'ı tanıyıp tanımadığında (şeridin gizlenmesi tanıyordu, müsaitlik saati
tanımıyordu).

**Sözleşme.** Kullanıcının koyduğu değişmezler fabrikanın kendi testinde
(`preference.test.ts`), her tercihin bugünkü davranışı da bağlamadan önce
`preferences.test.ts`'te sabitlendi. `apply` değeri `<html>`'e depodan önce ve aynı
çağrıda yazar, depo çalışmasa da. Kayıt yoksa yedek sorulur, `normalize`'dan geçmeden
ve her okumada yeniden. Kayıtlı `"0"` ve `""` yokluk sayılmaz. `normalize` denetimin
tipini de depodaki dizeyi de kabul eder ve `write` değeri ondan geçirerek saklar. Bu
yüzden `normalizeDock`, `normalizeRibbon` ve `normalizeAvailClock` boolean da kabul
ediyor, ve bugün onlara boolean veren bir çağıran yoktu. Hareket için makine bir taban:
yedek makineden türetilir, ve `styles.css`'te `prefers-reduced-motion` bloğu ayarın
kurallarından sonra durur. İkisi de testte (tuzak 58).

**"Kayıt yoksa sistemden türetilir" değişmezinin sınırı.** Fabrika yedeği okuma anında
sorar, yani bir tercih makineye bakabilir, ve hareket ile dil bakıyor. Tema bakmıyor,
kayıt yoksa açık: işlev renkleri (yeşil bırakılabilir, sarı uyarı, kırmızı engel) açık
zeminde seçilip ölçüldü, ve makinenin karanlık ayarı bir ihtiyaç değil bir zevk
(`theme.ts`'teki gerekçe). Bu adım o duruşu değiştirmedi, çünkü turun kuralı davranışın
değişmemesi. Temanın da sistemi izlemesi istenirse ayrı bir karar olur.

**Ölçülen.** `dist/index.html` 1 006 799 bayttan 1 005 630 bayta indi. Playwright
Chromium, `file://`, profil başına dokuz açılış, önce ve sonra aynı betikle
(`scratch/olc-boya.mjs`). x1'de ilk boyama 52 ms, öznitelikler 48 ile 49 ms, içerikli
ilk boyama 92 ile 96 ms, düzen zıplaması tek kayma ve 0,0001 ile 0,0002, ve 18
açılışın 18'inde tercihler ilk boyamadan önce `<html>`'de, iki ölçümde de. x4'te farklar
gürültü içinde ve iki yöne dağılıyor: ilk boyama 144 ile 164 ms, öznitelikler 208 ile
226 ms. Aynı ölçüm fabrikadan önce var olan bir kusuru gösterdi: 4 kat yavaş işlemcide
ilk kare tercihlerden önce boyanıyor ve karanlık temada zemin açık başlıyor (TODO §8d).
Fabrika bu kusuru ne yarattı ne kapattı.

**Kapsamın dışında kalan.** Envanterin önerdiği `useSyncExternalStore` bağlantısı
yapılmadı: App ve bileşenler tercihleri bugünkü gibi `useState` ile tutuyor, bu adımın
sorusu depodaki kopyalardı. `applyRibbonAuto` adında "apply" olduğu hâlde yalnız
saklıyor, çağıranlar değişmesin diye adıyla kaldı.

### 2026-09-11 · Denendi: `buildIndex` anahtarı `parseKey` ile okusun

**Denenen.** Kod refactorunun anahtar adımında elle yazılmış bütün anahtar kesmeleri
`keys.ts`'teki `parseKey`'e bağlandı, `buildIndex` dahil.

**Ölçülen.** Dolu örnek okulda, HEAD ile sırayla koşan A/B mikro ölçümünde `buildIndex`
1,10 kat yavaşladı (medyan 0,093'ten 0,103 ms'ye). `split` ile yazılmış ilk sürümde
oran 1,49'du. Aynı ölçümde `sanitize` 0,67, `remapDays` 0,83 ve `closedConflicts` 0,93
kat sürdü, yani onlar hızlandı.

**Karar.** `buildIndex` kendi kesmesine döndü, öteki yerler `parseKey`'de kaldı. O döngü
yalnız günü ve saati kullanıyor, `parseKey` ise kimliği de kesip her yerleşim için bir
nesne kuruyor, ve `buildIndex` sürükleme başında aday hücre başına yeniden çağrılıyor.
Geri konunca oran 1,03. Yanındaki kod yorumu ölçümü yazıyor. "Tek ayrıştırıcı"
temizliği yeniden düşünülürse önce bu kayıt okunur ve ölçüm tekrarlanır
(`scratch/bench-anahtar.ts`).

### 2026-09-11 · Kod refactoru: geliştirme araçları ve tek biçim

**Değişen.** Depoya ESLint, knip ve Prettier geliştirme bağımlılığı olarak girdi.
ESLint yalnız React'in kanca kurallarıyla başladı (`rules-of-hooks` hata,
`exhaustive-deps` uyarı). Prettier bütün kod dosyalarını tek biçime getirdi:
`printWidth` 100, tek tırnak, sondaki virgüller. Refactordan önce iki davranış
kusuru ayrı commit'lerle düzeltildi, ve yalnız testten çağrılan altı fonksiyonun
testleriyle birlikte silinmesine karar verildi.

**Gerekçe.** Hazır çözüm önceliği, ve üçü de bundle'a girmiyor (ölçüldü,
`dist/index.html` araçlar kurulunca değişmedi). ESLint'in dar başlaması bilerek:
tam `recommended` setleri yüzlerce bulgu üretir ve refactorun diff'lerini gürültüye
boğar, kanca kuralı ise bu turda gerçek bir kusuru (Müsaitlik ve Çıktı'daki kanca
sırası) yakaladığı ölçülen kural. Prettier'ın ayarı bir zevk tercihi değil, mevcut
koda en az diff verecek biçimde seçildi: satırların yüzde 1,3'ü 100 karakteri
geçiyordu ve importların üçte ikisi tek tırnaklıydı. Biçim commit'i yalnız başına
duruyor ve `.git-blame-ignore-revs`'e yazıldı, çünkü taşıma ile içerik değişikliğinin
aynı commit'te olmaması kuralı biçime de uyuyor. Kusurların refactordan önce
düzeltilmesi kullanıcı kararı: bölünen bir bileşende kusur sessizce kalkarsa
"refactor davranışı değiştirmez" iddiası ölçülemez olur.

**Kapsamın dışında kalan.** Prettier `src/lang`'a, CSS'e ve JSON'a dokunmuyor.
Sözlüklere, çünkü `i18n.test.ts` onların ham metnini okuyor. CSS'e ve JSON'a, çünkü
bu adımın sorusu kodun biçimiydi.

### 2026-09-11 · Belgeler yeniden kuruldu

**Değişen.** 2933 satırlık CLAUDE.md bölündü: kurallar `docs/` altındaki konu
dosyalarına, tarihli kararlar bu dosyaya, tuzaklar temaya göre `TRAPS.md`'ye,
ölçümler WORKLOG'a gitti, CLAUDE.md yalnız bir yönlendirme kapısı oldu.
"Değişmez ilkeler" ve "Yasak liste" başlıkları, ve "istisnası yok", "bu bir
sözleşmedir" gibi mutlak çerçeve kalktı. Yerine her kuralın yanında gerekçesini
yazan bir duruş geldi. İlkeler numarasız oldu. `docs/TASKS.md` `docs/TODO.md`,
`docs/STATUS.md` `docs/WORKLOG.md` oldu. Kökte İngilizce bir `CHANGELOG.md` açıldı.
Her oturum sonunda E2E koşma beklentisi kalktı, yerine `TESTPLAN.md`'deki kadans
geldi. `CONVENTIONS.md`'ye commit mesajı, hazır çözüm önceliği ve kod kalitesi
kuralları eklendi.

**Gerekçe.** Neye uyulması gerektiği ile neyin yalnız tarih olduğu ayırt
edilemiyordu, ve değiştirilebilir bir kuralın tek savunması gerekçesi olduğu
hâlde kurallar "tartışılamaz" diye yazılmıştı. Kullanıcı kararı.

**Hazır çözüm önceliğinin ilk istisnası.** `CHANGELOG.md`'nin `Unreleased`
bloğunu sürüm numarasına kapatan kod `scripts/yayinla.mjs`'e elle yazıldı. npm'de
Keep a Changelog biçimini ayrıştıran paketler var. Alınmadı, çünkü iş tek bir
başlık satırını değiştirmek, `yayinla.mjs` `Cargo.toml`'u da aynı yolla metin
olarak düzenliyor, ve bir ayrıştırıcının dosyayı yeniden yazarken elle yazılmış
notları yeniden biçimlendirme riski var. Bu risk ölçülmedi.

### 2026-09-01 · Exe penceresi büyütülmüş açılıyor

**Değişen.** `tauri.conf.json` penceresinde `maximized: true` ve `minHeight` 640.
**Gerekçe.**
Exe sayfayı 1600 CSS pikselde koşturuyordu ve Sığdır'da 374 kartın 315'i
kırpılıyordu. Windows %150'de çalışma alanı 672 mantıksal piksel, yani 700
pencereyi o ekrana sığdırılamaz yapıyordu (tuzak 107).

**Denendi, istenmedi.** Sığdır'da kartın alt satırını kaldırmak satırı kısaltıp
1920×1080'de 25 satırın 25'ini sığdırıyordu. Dikey düzene dokunulmadı, kullanıcı
kararı.

### 2026-09-01 · Sürükleme durumu React'ten çıktı

**Değişen.** Sürüklemenin hedef satırı, bırakma önizlemesi ve hayaleti `drag.ts`
tarafından doğrudan yönetiliyor, `Grid` ve havuz yalnız gerçek veri değişince
yeniden çiziliyor. Hedef dışını karartmak için satırlara `opacity` değil, görünür
alanı örten iki `pointer-events: none` gölgeleme düzlemi kullanılıyor. `dropMap()`
hedef sınıfın blok tablosunu bir kez kuruyor. **Gerekçe.** Kartı renkli hücrelerin
üstünde gezdirirken takılma: React durumu olan bir `dragging` her satırın `dim` prop'uyla
yaklaşık 1950 hücreyi yeniden uzlaştırır, geniş tablonun satırlarındaki `opacity` her
satırı ayrı bir raster katmanına alır. Ölçülen ikinci kare süresi ~125 ms'den 46,2 ms'e indi (4× CPU kısıtı).
Performans testi ham `blocker()` döngüsünü değil gerçek `dropMap()`'i ölçer.

### 2026-09-01 · Kartın üstüne bırakmak takas edebiliyor

**Değişen.** Bir kartı başka bir kartın üstüne bırakmak, iki hamle de yasalsa iki
kartı yer değiştiriyor (commit `516f963`, 2.1.1'e girdi). **Kayıt eksik.** Bu
değişiklik WORKLOG'da ve uygulama içi sürüm notlarında anlatılmıyor, gerekçesi
yazılı değil. 2026-08-26'daki "dolu hücreye bırakılabilir, oradaki ders havuza
döner" kararıyla nasıl birlikte çalıştığı [DATA.md](DATA.md)'nin kısıtlar
bölümünde koddan okunarak yazıldı.

### 2026-08-31 · Depo adı Mozaik oldu

**Değişen.** `ddae9fe` depoyu `ders-programi` yerine `Mozaik` yaptı. Kırılan
güncelleme üç yerden onarıldı: `update.rs` iki önek tanıyor (`RELEASE_KOKLERI`),
`surum.yml` manifeste eski adlı adresi yazıyor, ve `src/surum.test.ts` iki dosyayı
birbirine karşı okuyor. `SITE_ADRESI` `…github.io/Mozaik/` oldu. **Bedeli.**
Yayınlanmış v2.0.2 "Güncellemeleri denetle"de `Beklenmeyen adres` dedi, ve Pages
eski adreste 404 verdi (tuzak 106). Ad geri alınmadı.

### 2026-08-31 · Boşluk kuralları (şema v14)

**Değişen.** `Limits.maxGapsTeacher` ve `maxGapsClass` eklendi: bir gün içinde ilk
ve son dolu saat arasındaki boş saat sayısı. Seviyesi yalnız `Kapalı` ya da
`Uyar`, varsayılanı `Kapalı`. **Gerekçe.** `minPerDay` gibi bir bırakmayı
engelleyemez, çünkü gün yarı dizilmişken her açık saat bir boşluktur. 0 burada
öteki sınırlardan farklı olarak "hiç boşluk olmasın" demek, etkinliği yalnız
seviye belirliyor. Hiç istemeyen bir okul yeni uyarılarla uyanmasın diye
varsayılan `Kapalı`.

### 2026-08-31 · Denendi: `scrolled()`'ü ertelemek

**Denenen.** Program sekmesi açılırken profilin en pahalı satırı `gridChrome.ts`'in
`scrolled()`'üydü: sekme başına bir çağrı, 4× CPU kısıtında 119,7 ms, CPU
örneklerinin %35,3'ü. Taze bir kapta `scrollTop` her zaman 0 olduğu için boşa bir
düzen hesabı gibi görünüyordu ve `requestAnimationFrame`'e ertelendi. **Sonuç.**
Tıklamadan boyamaya süre kıpırdamadı: ertelenmiş 105,5 ve 104,9 ms, olduğu gibi
104,5 ms. **Neden bırakıldı.** O düzen boyamanın zaten yapacağı düzendi, çağrı
yalnız faturanın nereye kesildiğini seçiyordu. Aynı sayıyı ölçen bir iyileştirme
geri alındı (tuzak 105).

### 2026-08-30 · Kurulum serbest, kurulmadan çalışan yol kalıyor

**Değişen.** Kurulum serbest. Kalan iki şey: hesap ve şifre sorulmaz, ve kurulmadan
da çalışan bir yol hep kalır (`dist/index.html` çift tıklanır). Bir kurulum bir
seçenek olabilir, tek kapı olamaz. **Gerekçe.** Kurulumun yarısı zaten yapılmıştı:
`kurulum/Kur.cmd`, `dist-kurulum/` ve exe üç ayrı teslim yoluydu. Kullanıcı kararı.

### 2026-08-30 · Paylaşmak yapılacak işlerden

**Değişen.** Programın çıktısını e-postayla ve WhatsApp'la göndermek yapılacaklar
arasına girdi (kullanıcı: "babam istedi"; bugün [TODO.md](TODO.md) B3.8).

### 2026-08-30 · Vitrin İngilizce

**Değişen.** Depoya dışarıdan bakan her şey İngilizce: README, LICENSE,
`surum-notu.md`, iş akışlarının görünen adları, `description` alanları.
CLAUDE.md, `docs/`, `.claude/` ve `.mcp.json` Türkçe kaldı. İki istisna:
`surum-notu.md`'nin sonundaki üç satır Türkçe kurulum özeti ve `kurulum/OKU.txt`.
Kullanıcı kararı. Arayüzün varsayılan dili cihazın dili (aşağıda, 2026-08-28).

### 2026-08-30 · Yasak listeden üç madde çıktı

**Değişen.** İstatistik ve pano, SMS ve e-posta, aynı planın sürüm ağacı listeden
çıktı. Listeden çıkmak yapılacak olmak demek değil, üçü de ölçülüp karar verilebilir.

### 2026-08-30 · Kurulum betiklerinde `Bypass` yerine `RemoteSigned`

**Değişen.** Dört yerdeki `-ExecutionPolicy Bypass` (iki `.cmd`, `kur.ps1`'de iki
`Start-Process`) `RemoteSigned` ve `Unblock-File` oldu. **Gerekçe.** Bir ZIP'ten
çıkan dosya "Internet" bölgesi damgası taşır ve Bypass o damgayı görmezden
gelmenin en geniş yolu, indirilen arşivde virüs tarayıcılarının tanıdığı bir
desen. Aynı iş, benzemeyen imza ([BUILD.md](BUILD.md)).

### 2026-08-30 · Exe imzasız kalıyor

**Değişen.** Yayına `SHA256SUMS.txt` girdi. **Gerekçe.** Kod imzalama sertifikası
ücretli ve cevap hayırdı, imza yoksa "bu, yayınladıkları dosya mı" sorusunun
cevabı bir özet. VERSIONINFO'nun eksik olduğu varsayılmıştı, yayınlanmış ikilide
ölçülünce `tauri-build`'in onu zaten gömdüğü görüldü (tuzak 101).

### 2026-08-30 · Kök yazı 13 px, ölçek %80'e iniyor

**Değişen.** Kök yazı boyu 14 px'ten 13 px'e indi, `SCALE_MIN` 1'den 0,80'e.
`SCALE_DEFAULT` 1'de kaldı. **Netleştirilen.** "Ekranda 12 px taban" varsayılan
ölçekte (%100) geçerli: %80'e uzanan okuyucu tabana kendisi cevap veriyor, ve bunu
Windows'un kendi ölçeklemesi zaten büyükken yapıyor. Tipografi merdiveni her kök
değişiminde yeniden sabitlendiği için %100'de 12 px hâlâ 12 px. Aynı değişiklik
müsaitlik başlığındaki kıl payını negatife çevirdi (tuzak 102).

### 2026-08-30 · İpucu satırı tek cümle

**Değişen.** Her `.hint` tek cümle, uzayan gerekçe `title`'a iniyor. **Gerekçe.**
Kullanıcı: *"çok fazla info var ve çok uzunlar her yerde"*. Ölçülen: ekrandaki en
uzun `.hint` 438 karakterden 126 karaktere indi.

### 2026-08-30 · Sağ tık menüsü yeniden dizildi, raptiye bir düğme oldu

**Değişen.** Menünün şekli: üst düzeyde elin sık uzandığı şey (havuza kaldır, dersi,
öğretmeni, sınıfı düzenle, buraya sabitle), kapıların arkasında nadir olan (toplu
sabitle, geçici görünüm). Kartın sol alt köşesindeki sabitleme işareti tıklanabilir
bir düğme oldu, kullanıcı: *"kartların üzerinde sabitleye basınca dersi sabitlesin
babamın en çok kullanacağı bu"*. Raptiye kartın çocuğu değil kardeşi, çünkü kart
bir `<button>` ve düğme içinde düğme geçersiz HTML. Raptiyenin ne zaman görünür olduğu
2026-09-25 kaydında.

### 2026-08-30 · Denendi: tek saatlik sabitlemeyi alt menüye almak

**Denenen.** "Dersi buraya sabitle" bir tur boyunca alt menüde durdu (`a7122ac`).
**Neden bırakıldı.** Programın en sık kilidi iki tık ve bir hover uzaktaydı, ve
`program.spec.ts` 86'nın üç testi onu düz menüde arıyordu. Üst düzeye geri alındı.

### 2026-08-30 · Program şeridinin sırası

**Değişen.** `Görünüm · Diz · Program` solda, boşluktan sonra `Renk · Yoğunluk ·
Izgara`. Program kitaplığı ve ızgara işlemleri birer menü. **Gerekçe.** Kullanıcı:
*"öğretmen ve sınıftan seçimleri en solda eski yerinde olmalı"*. Menüler bir
ölçümden: eşit sütunlu bir grupta üç uzun kelime en uzununun üç katı, ve %150'de
şerit 1920 px'lik kutuda 2061 px istiyordu, iki düğme tıklanamaz kalıyordu. Menüye
inince 1717 px.

### 2026-08-30 · Havuz başlıklı gruplar, sıra ve süzgeç

**Değişen.** Havuzun kartları başlıklı gruplarda duruyor ve başlık seçilen
sıralamadan türüyor. Beş sıralama ve bir branş süzgeci var, ikisi de `toolState.ts`'te
bir pozisyon olarak. **Gerekçe.** Kullanıcı: *"kartlar havuzdayken ayrım daha bir
güzel ve hoş olsun"*. Süzülünce tepsinin başlığı neyi sakladığını söylüyor, yoksa
"hepsi yerleşti" bir tık ötede yalan olurdu. Başlık kartların üstünden yanına
alındı, çünkü üstteyken kısa ekranda tek kart satırını kırpıyordu (tuzak 100).

### 2026-08-30 · Müsaitlik satırları uzadı

**Değişen.** Boyanan müsaitlik ızgarasının satırları uzadı, "haftanın darlığı" ısı
tablosu eski boyunda kaldı. **Gerekçe.** Kullanıcı: *"müsaitlik programlarının
satırlarını uzat"*. Isı tablosu bir müsaitlik programı değil, tıklanacak hücresi
yok. Sayfanın dikey taşması iki ölçekte de 0 ölçüldü.

### 2026-08-29 · Tauri kimliği geri alındı

**Değişen.** `identifier` `me.mozaik.arac`'tan `com.dersprogrami.arac`'a geri alındı
ve "değişmeyen kimlikler" listesine girdi. **Gerekçe.** Kimlik WebView2 profilinin yolu,
yani localStorage'ın durduğu yer: o exe planları diskte bırakıp boş açılıyordu
(tuzak 95). Yayınlanmış v2.0.0 varlığı bu kusuru taşıdı, düzeltme 2.0.1 ile gitti.

### 2026-08-29 · Program Mozaik adını aldı

**Değişen.** Programın adı Mozaik, tek kaynağı `APP_NAME`. **Değişmeyen.**
localStorage anahtarları, yedek dosya adları, `Belgelerim\Ders Programı` klasörü ve
Tauri kimliği eski adla kaldı, çünkü bunlar veri ([DATA.md](DATA.md)). Kurulum
yolunda eski adla duran kısayol siliniyor, eski klasör yalnız söyleniyor.

### 2026-08-29 · Ekleme kendi bloğu, sağ rayda kayan şey liste

**Değişen.** Beş liste ekranının her biri iki kardeş panel oldu: bir ekleme paneli
ve sayılı başlıklı liste paneli. Sıra değişmedi. Sağ rayda kayan şey panel değil
içindeki liste. **Gerekçe.**
Kullanıcı: *"aynı özetin ayrı blok olduğu gibi, yani sadece çizgi olmasın"*,
*"ama yerleri değişmesin"*, ve *"özet kutusu değil içindeki liste"*.

### 2026-08-29 · Sol tık taşır, sağ tık menü açar

**Değişen.** Sol düğmeyle sürüklemek taşır, sağ tık menü açar, Delete havuza
gönderir.

### 2026-08-28 · Türkçe tek dil değil kaynak dil

**Değişen.** Türkçe kaynak dil: beş dil konuşuluyor, anahtar Türkçe cümlenin
kendisi. O gün sözlük 786 anahtar × 4 dil olarak tamamlandı. **Kalan üç şey.** JSX Türkçe okunur, eksik çeviri doğru Türkçeye düşer, State'e giren metin
çevrilmez.

### 2026-08-28 · Varsayılan dil cihazın dili

**Değişen.** İlk açılışta `navigator.language`'ın ilk parçası beş dilden biriyse o
seçiliyor, değilse İngilizce (commit `a1f3c1a`). **Gerekçe.** Beş sözlük
tamamlanınca yedek, en çok kişinin okuyabildiği dil oldu. E2E süiti `kapan.ts`'te
Türkçeye sabitli.

### 2026-08-28 · Denendi: Kontrol şeridinde süzgeç

**Denenen.** 2026-08-27'de Kontrol'e şerit gelince şerit raporu süzüyordu:
`Hepsi · Sorunlar · Kapasite`. **Neden bırakıldı.** Okuyanın hükmü "üçü de gereksiz
gibi" idi ve büyük ölçüde doğruydu: herkesin baktığı panel üçünde de vardı, yani
iki düğme yalnız bir şeyleri kaldırıyordu. Rapor tek sayfa oldu, şerit süzmüyor,
götürüyor.

### 2026-08-28 · Deste rozeti kalktı, üst çubukta sade işaret

**Değişen.** Havuzda aynı dersin aynı boydaki bloklarını gösteren destenin sayı
rozeti kalktı (kullanıcı isteği). Sayı kaybolmadı: `data-count`'ta, kartın
`title`'ında ve tepsinin başındaki "N blok bekliyor"da. Üst çubuktaki marka işareti
sade çizime geçti, çünkü o boyda ayrıntılı çizimin eşiğinin altında.

### 2026-08-27 · Güncelleme söyleniyor, zorlanmıyor

**Ne.** Güncelleme zorlanmaz. Site yolunda program yeni sürümün geldiğini söyler: `Yenile` denene kadar hiçbir şey değişmez,
`Sonra` denince o oturumda bir daha sorulmaz. **Gerekçe.** Söylenmeyen bir güncelleme
başka bir şeyi bozuyordu: baba bir kusur bildiriyor, düzeltiliyor, ve düzeltmenin ona
ulaşıp ulaşmadığını iki taraf da göremiyordu. Yasaklanan şey kendiliğinden değişen
bir arayüz, kapatılamayan bir bildirim ve sürüm soran bir açılış ekranıydı.

**Genişletildi.** Exe kendini güncelleyebilir, ağa yalnız tıklanınca çıkarak, ve
üç ayrı düğmeyle (`Denetle`, `İndir`, `Şimdi yeniden başlat`) çünkü üçü üç ayrı
karar.

### 2026-08-27 · Tema varsayılanı açık, sistemi izlemiyor

**Değişen.** `normalizeTheme` `prefersDark` almıyor, ilk açılış açık temada. **Gerekçe.** İşlevsel renkler açık zeminde seçildi
ve orada ölçüldü, koyu bilerek yapılan bir seçim. Hareket ayarının tersi ve fark
bilerek: makinesinde "hareketi azalt" diyen biri bir ihtiyaç bildiriyor, koyu tema
diyen biri bir zevk.

### 2026-08-27 · Ekranda uzun çizgi yok

**Değişen.** Arayüz metninde `—` kullanılmıyor, yerine dört kural geçiyor
([CONVENTIONS.md](CONVENTIONS.md)). Kullanıcı isteği.

### 2026-08-27 · Çift branş, alt branş değil

**Değişen.** Bir öğretmenin iki branşı olabilir (`subject2`), dersin hangisinden
olduğu bir bayrak (`Lesson.second`), şema v8. **Gerekçe.** "Alt branş mı çift branş
mı" diye soruldu ve kullanıcının ikinci örneği kararı verdi: "Matematik 1 /
Matematik 2" bir hiyerarşiyle anlatılabilir, "Türkçe ve Edebiyat" anlatılamaz. Bir
ağaç istenen vakaların yarısını çözer ve branş listesine ikinci bir veri şekli
sokardı. Branşın adı değil bayrak saklanıyor, çünkü ad öğretmenin branşı
düzeltilince sessizce saparak ikinci bir gerçek olurdu.

### 2026-08-27 · Şerit her sekmede ve bir standardı var

**Değişen.** Araç şeridi her sekmede çiziliyor ve beş maddelik bir şekli var
([LAYOUT.md](LAYOUT.md)). **Gerekçe.** Şekli olmayan bir şeyi hiçbir test
koruyamaz. Kontrol okunan bir rapor ve ona yapılacak bir şey az, ama şeritsiz bir Kontrol
ekranı zıplatır: şeridin yüksekliği sekmeyle gelip gittiği için
Kontrol'e her girişte altındaki her şey 45 px zıplıyordu.

### 2026-08-27 · Havuzda blok başına kart ve deste

**Değişen.** Havuzda ders başına değil blok başına kart var (`2+1` bir ders bir
ikili ve bir tekli bırakır), ve aynı dersin aynı boydaki blokları tek deste oluyor.
**Gerekçe.** Ders başına kart altı saatlik bir derste altı özdeş kart ve altı kez aynı
`0/6` demek. **Yan fayda.** Haftalık saati elle aşmak imkânsızlaştı, kart bitince
sürüklenecek bir şey kalmıyor.

### 2026-08-27 · Branşlar elle sıralanıyor, bölüm renk tekerleği dolu

**Değişen.** Branşlar Okul'un öteki listeleriyle aynı tutamakla sıralanıyor ve
Öğretmenler'deki branş listesi bu sırada geliyor. Yedinci sekme yedinci bir bölüm
rengi isteyince çember iki temada tarandı ve serbest kalan her yayın ya işlevsel
bir rengin ya komşu bir sekmenin ailesine düştüğü ölçüldü. Sekizinci bir renk
aranırsa aynı ölçüm tekrarlanır.

### 2026-08-26 · Dört yasak kalktı

**Değişen.** Animasyon, web font, bağımlılık ve tasarım sistemi yasakları kaldırıldı.
Animasyonun yerine kural gelmedi, tek şart `prefers-reduced-motion: reduce` ile
hepsinin kapanması. Web font serbest, şartı tek dosyaya gömülmesi. Bağımlılıkta sabit
bir KB tavanı yok, ölçütü 2026-10-08 kaydında. Tasarım sistemi kısıtları (merdivenler, sayı sınırları) silindi. "Hedef
makine yavaş" bir gerekçe olmaktan çıkıp ölçülecek bir varsayım oldu.

**Gerekçe.** Kullanıcı kararı.
O gün Radix'in diyalog ve menü paketleri ile `lucide-react` alındı, maliyetleri
ölçüldü (WORKLOG).

### 2026-08-26 · Denendi: `motion`, ve alınmayan iki paket

**Denenen.** `motion` kuruldu ve ölçüldü: +127,2 KB. Karşılığında verdiği tek şey
CSS'in yapamadığı `layoutId` paylaşımlı geçişiydi, ve aynı işi tarayıcının
`document.startViewTransition()`'ı bedava yapıyor. **Neden bırakıldı.** Kullanılmayan
şey için ödeme. Tarayıcının kendi araçlarının `file://` altında Chromium'da var
olduğu ölçüldü: `startViewTransition`, `@starting-style`,
`transition-behavior: allow-discrete`, `oklch()`, `color-mix()`, `backdrop-filter`,
`position-anchor`.

**Tailwind alınmadı.** `src/styles.css` zaten olgun bir token katmanı, taşımanın
görsel getirisi sıfır.

**Radix Toast alınmadı.** Ölçülen maliyeti +19,6 KB'tı ve olan biteni söyleyen
satırlar bir eylem taşımıyor, `Toasts.tsx` elle yazıldı.

### 2026-08-26 · Denendi: sekme geçişini `startViewTransition` ile sarmak

**Denenen.** Sekme geçişi `document.startViewTransition()` ile sarıldı. **Sonuç.**
Tarayıcı yakaladığı öğeyi bir anlık görüntüyle değiştiriyor ve anlık görüntü
tıklanamıyor: `elementFromPoint` ızgaranın üstünde 553 ms boyunca `<html>` döndürdü,
yani geçişten sonraki yarım saniyede kapılan kart hiçbir yere düşmüyordu.
**Neden bırakıldı.** API'nin tek eşsiz getirisi paylaşımlı öğe geçişi, ortada olan
ise bir çapraz geçiş. `<main>`'e `key={tab}` ve `@starting-style` ile ızgaranın
tıklanabilir olması 68 ms'e indi (tuzak 55).

### 2026-08-26 · Yerel statik sunucu

**Ne.** Babanın makinesinde küçük bir dosya sunucusu koşabilir (`kurulum/sunucu.ps1`,
`dersprogrami.localhost:7654`). Backend, veritabanı, hesap, oturum ve API yok. Çift
tıklanan `dist/index.html` asıl teslim yolu olarak kaldı. **Gerekçe bir kez yanlış
yazıldı.** İlk hâli "`file://` güvenli bağlam değildir, orada `showDirectoryPicker`
tanımlı bile değildir" diyordu, Chromium'da ikisi de yanlış çıktı. `file://`'ın eksiği
bir köken: service worker yok, programa ait bir depo yok, izin tek bir siteye
saklanamıyor. Yani sunucu klasör özelliğinin tek evi değil, daha iyi evi (tuzak 65).

### 2026-08-26 · Program ekranı ve kâğıt kararları

- **Dolu bir hücreye bırakılabilir.** `dropMap()` tek bir reddi geçersiz kılar: sınıfın kendi başka dersi, o ders havuza döner. Öteki retler başkasıyla ilgili ve önündeki bloğu atmak onları doğru yapmıyor. Hücre yeşil değil sarı, çünkü izin var ama bir şey kaybediliyor. Bütün hamle tek geri al adımı.
- **Müsaitlik'te kapalı saat büyük kırmızı bir çarpı.** Program ızgarasında kırmızı "bu bırakma reddedildi" demek, ama Müsaitlik'te ne bırakma ne ret var ve ekranın söylediği tek şey açık ya da kapalı. Tarama da duruyor, renk tek başına bir durum taşımıyor.
- **Önizleme kâğıdın kendisi.** Eskiden 62rem genişliğinde bir modeldi ve satırları ekran merdiveninden alırken yazıcı 23 mm kullanıyordu. Ölçülen fark önizlemede ~30 px, kâğıtta 86,93 px, yani basılacak şey bir çizimden seçiliyordu.
- **Bir A4'e 1, 2 ya da 4 program**, ve kâğıttaki yazı boyutu ayrı bir ayar.
- **Öğretmen sayfasında hücreyi sınıf rengi boyar.** Bir öğretmenin kendi sayfasında her dolu hücre zaten o öğretmen, on iki hücre aynı pasteli boyayıp hiçbir şey söylemez.
- **Kapalı saat kâğıda çıkmıyor.** Duvara asılan kâğıt "saat 10:40'ta neredeyim" sorusuna cevap verir, çarpı kimsenin kâğıdı eline alıp sormadığı bir sorunun cevabı.
- **Uyuşmayan sütunda saat boş bırakılmıyor.** Bir ders numarası günlere göre farklı saatlere düşüyorsa başlık iki grubu gün aralığıyla yazıyor (`periodGroups()`, `Print.tsx`), çünkü boş sütun bir kusur olarak okunuyor.
- **"Nereye kaydedilsin".** Seçilen bir klasöre bütün planlar ve günlük bir yedek yazılıyor. Yedekler ad kalıbıyla budanıyor, sayılarak değil, çünkü klasör Belgelerim ve orada babanın kendi dosyaları duruyor.
- **Marka işareti üst çubukta.** Düğme değil, `aria-hidden`, ve satır içi SVG, çünkü dosya dışarıdan bir şey istemiyor.

### 2026-08-25 · Sekmeler üstte, çift bar

**Değişen.** Sekmeler üstte, altında o sekmenin araç şeridi. **Gerekçe.** "Yatay bant
ızgaradan bir satır götürür" 768 px'lik bir ekranın savı. Soldaki bir ray her sekmede
92 px genişlik alır, ve Program dışındaki sekmelerin harcayacak genişliği yok.
Ölçülen baş toplamı raylı düzende 139 px, çift barda 116 px.

### 2026-08-25 · Ayrı planlar

**Ne.** Babanın istediği ayrı planlar: aralarında geçilen ve teki seçilen, dallanan bir
geçmiş değil. `library.ts` ile uygulandı, plan kimliği State'e konmadı, şema değişmedi.

### 2026-08-25 · Havuz alta döndü

**Değişen.** Havuz ızgaranın altında ve boyu sürüklenebilir, bırakılan boy
hatırlanıyor. Boşalınca kendiliğinden kapanıyor (2026-09-25 kaydı). **Gerekçe.**
Sağda bir sütun, ızgara yatayda zaten taşısa da, havuzu üç kart genişliğine indirir: 99
bekleyen ders görülen bir tepsi değil kaydırılan bir liste olur. Boy sürüklenebilir,
çünkü sabit bir yükseklik (215 px'te 25 öğretmenin altısı) okula göre değişmez.

### 2026-08-25 · Denendi: çözücüde simetri kırması

**Denenen.** "Aynı dersin blokları artan hücre indisinde" kısıtlaması, arama uzayını
daraltmak için. **Sonuç.** "Haftaya yay" sezgisi geç bir hücre seçince dersin kalan
blokları oradan sonrasına hapsoldu: 57718 düğümde 26 blok, kaldırılınca 359 düğümde
359 blok. **Neden bırakıldı.** Teoride doğru olan, ölçülmeden konmaz (tuzak 21).

### 2026-08-25 · Denendi: otomatik dizmeyi Web Worker'da koşmak

**Denenen.** Otomatik dizmeyi Vite'ın kendi worker'ıyla koşmak. **Neden bırakıldı.**
Vite worker'ı ayrı bir chunk olarak üretir ve `vite-plugin-singlefile` onu gömmez.
Çözücü ana iş parçacığında dilim dilim koşuyor (tuzak 19). Öneri araması sayfanın kendi
betiğinden bir `blob:` worker'da koşuyor (2026-09-25 kaydı).

### 2026-08-24 · Karanlık mod ve tema seçimi yasaktan çıktı

**Değişen.** Tema seçimi serbest oldu ve v0.7'de uygulandı, tercih
`localStorage['ders-programi-tema']`'da duruyor. **Gerekçe.** Zevk değil: Brave ve
Chrome açık temalı sayfayı kendi algoritmalarıyla zorla karartıyor ve yeşil, sarı,
kırmızı geri bildirim renkleri çamurlaşıyordu. Kontrolü almak tarayıcıya bırakmaktan
daha az karmaşaydı.

### 2026-08-24 · Sürükleme elle, Pointer Events ile

**Karar.** Sürükle bırak bir kütüphaneyle değil `src/drag.ts`'te Pointer Events ile
yazıldı. **Gerekçe.** HTML5 drag-and-drop ile sürükleme sırasındaki bir yeniden
çizim sürüklemeyi koparıyor (tuzak 1), ve bu bir kütüphaneyle de çözülmüyordu.
Hazır çözümün sorulan üç sorusuna o günkü cevap buydu ([CONVENTIONS.md](CONVENTIONS.md)).

---

## Tarihi kayıtlı olmayan kararlar

- **`Sıfırla` üst çubuktan Ayarlar'a taşındı.** Üst çubukta "Dosyadan aç"a bir yanlış tıklama uzaklıktaydı ve geri alınamıyordu. `Dosyaya kaydet` ve `Dosyadan aç` üst çubukta kaldı, çünkü veri kaybına karşı önlemin görünür olması gerekiyor.
- **Örnek veri Ayarlar'a taşındı.** Tek evi Kurulum'du ve ancak boş bir projeyle ulaşılabiliyordu, yani kendi verisine başlamış biri örneğe bir daha bakamıyordu. Kurulum'da yalnız ilk kullanımda tek satırlık bir teklif kaldı.
- **Görünüm düğmeleri simge ve kelime taşıyor** (şerit standardı, 2026-08-27). `aria-label`'lı yazısız iki simge düğmesi bir tur denendi.
