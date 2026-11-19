# Tuzaklar

Bu projede yaşanmış tuzaklar, temaya göre gruplanmış ve her grubun başında kuralıyla.

Numaralar kalıcı kimliktir. [WORKLOG.md](WORKLOG.md), [TODO.md](TODO.md) ve kod
yorumları tuzaklara "tuzak N" ya da "pitfall N" diye atıf yapıyor, bu yüzden
gruplar yeniden numaralandırılmadı ve bir grubun içinde numaralar atlamalı
görünür. Bir numaranın hangi grupta olduğu en alttaki dizinde yazılı. Her madde
dört şey söyler: ne oldu, sebebi, karşı önlem, ve onu koruyan test ya da ölçüm.

Denenip bırakılan yolların kaydı burada değil, [DECISIONS.md](DECISIONS.md)'de.

Dosya baştan sona okunmaz. Aşağıdaki listeden işin grubu seçilir ve yalnız o grup
okunur, bir numara ise `### N ·` başlığıyla aranır.

## Hangi grup ne zaman okunur

- [Şema göçü ve veri kaybı](#şema-göçü-ve-veri-kaybı): şema, depolama anahtarı, yedek, göç ya da silme davranışı değişirken.
- [Dağıtım kimlikleri, tek kaynak ve sürüm](#dağıtım-kimlikleri-tek-kaynak-ve-sürüm): bir ad, kimlik, adres, sürüm numarası ya da teslim yolu değişirken.
- [Çözücü ve kısıt motoru](#çözücü-ve-kısıt-motoru): `blocker()`, çözücü, öneri araması ya da ret cümleleri değişirken.
- [Sürükleme, saf DOM ve React sınırı](#sürükleme-saf-dom-ve-react-sınırı): sürükleme, ızgaranın çizimi, worker ya da sık tekrarlanan bir etkileşim değişirken.
- [Düzen ölçümü ve hangi kutuya bakıldığı](#düzen-ölçümü-ve-hangi-kutuya-bakıldığı): bir düzenin sığdığı, hizalandığı ya da kırpılmadığı iddia edilirken.
- [CSS kapsamı, özgüllük ve custom property](#css-kapsamı-özgüllük-ve-custom-property): yeni bir zemin, durum, değişken ya da katman eklenirken.
- [Yazdırma ve kâğıt](#yazdırma-ve-kâğıt): basılan sayfa değişirken.
- [Ad çakışması ve erişilebilir ad](#ad-çakışması-ve-erişilebilir-ad): bir kontrolün, bölümün ya da sekmenin adı konurken ya da E2E'de aranırken.
- [Çeviri ve metin](#çeviri-ve-metin): ekrandaki bir metin, sözlük ya da kısaltma değişirken.
- [Test hijyeni ve bedava yeşil](#test-hijyeni-ve-bedava-yeşil): bir test yazılırken ya da bir testin ölçtüğü mutasyonla kanıtlanırken.
- [Ölçüm disiplini](#ölçüm-disiplini): bir süre, performans ya da platform iddiası ölçülürken ya da gerekçe diye yazılırken.

---

## Şema göçü ve veri kaybı

**Kural.** Kaydedilmiş bir veriyi okuyamayan bir sürüm o veriyi silmiş sayılır.
Şema, anahtar ya da silme davranışı değişince önce eski verinin nasıl okunacağı
yazılır, sonra onun testi, ve test bugünkü değeri değil değişmezin kendisini
ölçer. Silme bağımlılarını da temizler, yoksa yetim bir kimlik ızgarayı
çökertir.

### 4 · Silme cascade olmalı
Öğretmen silinince dersleri, ders silinince yerleşimleri, sınıf silinince ikisi
de gider. Yetim bir `lessonId` kalırsa ızgara çöker. Çaresi `sanitize()`
(tuzak 6).

### 5 · Gün ya da saat sayısı azalınca taşan yerleşimler silinir
Silinmezse görünmez hayalet dersler kalır ve sayaçlar tutmaz. Silme sorusuz
olmaz: Zil ve günler önce `settingsLoss()` ile kalkacak yerleşmiş ve sabitli saati
sayıp sorar. 2026-09-27'ye kadar sormuyordu, ve odak onay kutusunda kaldığı için
Ctrl+Z de çalışmıyordu (DENETIM DK8, `ayarlar.spec.ts` 32).

### 6 · `sanitize()` her yüklemede ve her ayar değişikliğinde çağrılır
Tuzak 4 ve 5'in çaresi bu.

### 7 · localStorage silinebilir
Karşı önlem katmanlı: her değişiklikte otomatik kayıt, son üç durumun ayrı
anahtarda yedeği (`ders-programi-yedek-0` ile `-2` arası) ve görünür bir dosyaya
kaydet düğmesi. Babaya öğretilecek tek alışkanlık: değişiklik yaptın, yedek
indir.

### 11 · Gün listesi değişince anahtarlar kayar
`placements` anahtarı günün indeksini tutuyor. Pazartesi listeden çıkarılırsa
Salı 1'den 0'a kayar ve bütün program sessizce bir gün öne kayar. Çare
`remapDays()`: eşleme isimden kurulur, çıkarılan günün anahtarları silinir,
kalanlar yeniden yazılır. Her `updateSettings` bundan geçer ve `remapDays`'in
testi var.

### 16 · Kapalı saat işareti yalnız boş hücreye çiziliyordu
Müsaitlik program dizildikten sonra düzenlenince dolu bir saati kapatmak dersi
yerinde bırakıyor, tarama ise kartın altında kalıyordu, yani çakışma hiçbir
yerde görünmüyordu. `blocker()` yalnız olası bir bırakmada çalıştığı için bunu
yakalayamaz. Çare `closedConflicts()`: ders silinmez (veri kaybı olmaz ilkesi),
kırmızı işaretlenir ve Kontrol'de sayılır.

### 28 · Plan değiştirmeden önce bekleyen kayıt eşzamanlı boşaltılır
Otomatik kayıt 400 ms gecikmeli ve efektin temizliği bekleyen yazımı iptal
ediyordu, yani plan geçişinden hemen önceki düzenleme hiçbir yere yazılmadan
kayboluyordu. `switchPlan`, `createPlan` ve `deletePlan` önce `park()` çağırır:
zamanlayıcıyı iptal eder ve giden planı hemen yazar.

### 29 · İlk plan tarihsel anahtarını korur
`planKey('1') === 'ders-programi'`. Böylece kitaplığa geçiş tek bayt kopyalamaz
(yarım kalmış bir kopya iki ayrı gerçek demek), eski bir `dist/index.html`
programı hâlâ bulur ve yedek zinciri değişmeden çalışır. `newId()`'nin
alfabesinde `1` yok. Alfabe değişirse yeni bir plan birinci planın üstüne
yazar, `library.test.ts` bunu 500 kimlikle sabitler.

### 30 · İki dosya türü aynı düğmeye düşerse biri ötekini siler
Üst çubuktaki "Dosyadan aç" bir planı, Ayarlar'daki "Bütün planları dosyadan aç" bütün
kitaplığı açar. Uzantı ve ön ek aynı, yanlışını seçmek geri alınamaz. Üç karşı
önlem birlikte: paket adında `-tumu-` var, `parseState` bir paketi okuyamaz
(`schemaVersion` yok) ve `parseBundle` bir planı okuyamaz (`bundleVersion`
yok), üst çubuk paketi görünce reddedip yolu gösterir. Yeni bir dosya biçimi
eklenirse üçü de gerekir.

### 91 · Bir değerin iki işi varsa çeviri onları ayırır
`defaultSubjectShort` hem "ekranda ne yazıyor" hem "bu bir değişiklik mi"
sorusunu cevaplıyordu. İkinci soru çevrilemez: dille birlikte kıpırdayan bir
karşılaştırma aynı projenin iki oturumunda `subjectShorts`'a farklı şeyler
yazdırır, yani bir arayüz tercihi yedek dosyasının içeriğini değiştirir. İkiye
ayrıldı, biri Türkçe kaldı, öteki çevrildi, ve `setSubjectShort` ikisini de
kabul eder ki kullanıcı ekranda gördüğünü geri yazınca kayıt silinsin.

### 97 · Bir sayıyı adlandıran göç testi bir sonraki sürümde geride kalan sayıyı göremez
`parseState.ts`'teki kabul listesinin yorumu (o gün dosyanın adı store.ts idi) tam bu kusuru anlatıyordu ve yine de
şema 8'den 9'a çıkarken (`5fc0316`) `version === 8` listeye yazılmadı ve okuma `return null`'a düştü: yayınlanmış v2.0.0'ın
yazdığı her yedek okunamaz oldu. v6 ve v7 için testler vardı, ama her biri sabit
bir sayı adlandırdığı için sonsuza kadar yeşil geçerdi. Yazılan test sayı
adlandırmıyor: `raw.schemaVersion = SCHEMA_VERSION - 1` okunabilmeli. Bir
değişmezin testi bugünkü değeri değil değişmezin kendisini yazar.

### 153 · "Okunamadı" ile "yok" tek cevap olunca okunamayan veri boşla ezilir
`parseState`'in `null`'u iki şey demekti: anahtarda hiçbir şey yok, ya da var ama bu kopya
okuyamıyor (daha yeni bir şema, yarıda kesilmiş metin). Açılış, plan geçişi ve silmeden
sonra açılan plan ikisini de `?? emptyState()` ile karşıladı, ve 400 ms sonra otomatik kayıt
boş planı okunamayan metnin üstüne yazdı, şeritsiz. Exe'de aynı boş başlangıç Belgelerim'deki
canlı dosyanın ve günün yedeğinin üstüne boş paketi yazdı; budama "en yeni on günlük"
sayarken boş günlüğü de saydığı için her yeni gün bir dolu yedek daha düştü (denetim,
2026-10-24, A1 ve A2; eski v2.1.1 sürümüyle de ölçüldü: 25 öğretmen 0'a indi). Çare: depo
okuması üç cevap verir (`readStoredPlan`), okunamayan anahtar dondurulur ve yalnız
kullanıcının açık bir eylemi onu çözer; klasör boş paketi yalnız kaybedecek bir şey olmayan
yere yazar ve budama yalnız iş taşıyan günlükleri sayar. Bir savunma katmanı "boş" ile
"yok"u ayırmıyorsa, kendi yedeğini silen katman o olur. `src/platform/storage/okunamayan.test.tsx`,
`src/platform/storage/useFolder.test.tsx`, `e2e/okunamayan.spec.ts`.

### 159 · "Boş değil" "dolu" demek değil: tek öğretmen bir okulun yedeğini siler
Tuzak 153'ün çaresi klasörü yalnız boş pakete karşı korudu. Exe'nin WebView2 deposu silinince
Mozaik boş açılıyor, ilk öğretmen (ya da örnek okul) yazılınca paket "iş taşıyor" sayılıyor ve
canlı dosyanın ve günün yedeğinin üstüne gidiyordu; sonraki her gün o küçük günlük de "dolu"
sayıldığı için budama her gün bir gerçek yedek daha sildi: on gerçek günlük ve on bir gün tek
öğretmenle sıfır büyük kopya kaldı (denetim 2026-11-16, sonda). Açılışta uyarı da yoktu. Sebep:
"boş mu" sorusu sıfırla sıfır olmayanı ayırıyor, ölçeği değil. Çare üç katmanlı: boş ya da
okunamayan açılış klasöre yazmadan önce oradaki kaydı okur ve daha doluysa şeritle önerir,
seçilene kadar hiçbir şey yazmaz; dört liste satırının yarısının altına düşüren yazım canlı
dosyaya değil günün kurtarma dosyasına gider ve ekranda söylenir; budama en dolu günlüğü hiç
silmez. Bir koruma "var mı"yı soruyorsa, "ne kadar"ı soran bir koruma daha gerekir.
`src/platform/storage/useFolder.test.tsx`, `src/platform/storage/folder.test.ts`,
`e2e/okunamayan.spec.ts`.

### 160 · Bellekteki geri al yenilemeden sağ çıkmaz
SD1 soruları kaldırıp her silmeye "Geri al" verdi. Geri al reducer'ın belleğinde yaşıyor; sayfa
yenilenince ya da exe penceresi kapanıp açılınca silmeden önceki hâl hiçbir yerde değildi:
otomatik kayıt silinmiş hâli 400 ms'de yazmıştı, oturum zinciri ise oturumun BAŞINDAKİ hâli
tutuyor (denetim 2026-11-16: sınıf silindi, sayfa yenilendi, sınıf hiçbir anahtarda yok). "Geri
alınabilir" diye sorusu kaldırılan bir eylem, geri almanın yaşadığı yer kadar geri alınabilir.
Çare: her sorusuz silmeden, `Her şeyi sil`den, dolu planın yerine örnek okuldan, `Baştan diz`den ve
`Dosyadan aç`tan önce açık plan tek bir depo yuvasına (`ders-programi-silmeden-once`) ve klasörde
günün dosyasına yazılır, sonraki açılış bir kez "Geri getir" der. `src/platform/storage/beforeDelete.test.ts`,
`e2e/okunamayan.spec.ts`.

---

## Dağıtım kimlikleri, tek kaynak ve sürüm

**Kural.** Bir ad bir adres olabilir: ters DNS kimliği verinin durduğu yoldur,
depo adı dağıtılmış her ikilinin içine derlenmiş bir öneki taşır. Bir dizeyi
yeniden adlandırmadan önce "bunu kim görüyor" değil "bunu kim arıyor" diye
sorulur. "Tek kaynak" diye yazılmış bir kural onu ölçen bir test olmadıkça bir
niyettir. İki teslim yolu varsa biri ötekine sızmasın diye ayrım mekanik olarak
ölçülür.

### 32 · İki derleme hedefi varsa biri ötekine sızar
`dist/index.html`'in iddiası tek dosya ve ağsız olmak, site hedefinin manifesti,
service worker'ı ve simgeleri bunu sessizce bozabilir. Üç önlem birlikte:
siteye özel etiketler `index.html`'de durmaz ve yalnız site config'inin
`transformIndexHtml`'i ekler, ana config'de `publicDir: false` var, ve
`site.spec.ts` `dist/index.html`'de `serviceWorker`, `manifest` ve `sw.js`
geçmediğini okuyarak doğrular.

### 66 · Tek geri döngüye bağlanan bir sunucu bazı makinelerde bulunamaz
Chrome `*.localhost`'u hem `127.0.0.1` hem `::1`'e çözüp yarıştırır, bu makinede
`::1` çıktı. Yalnız IPv4'e bağlanan sunucu burada çalışır, başka yerde çalışmaz,
ve arada bir log yok. `sunucu.mjs` iki `http.Server`, `sunucu.ps1` iki
`TcpListener` açar. IPv6'sı kapalı bir makinede `::1` bağlanamaz, öteki
ayaktaysa devam edilir.

### 69 · Bir yapı ürününün reçetesi yoksa içindeki her karar donar
Gömülü font (`src/fonts/IBMPlexSans-subset.woff2`) aylarca nasıl üretildiği bilinmeyen bir dosyaydı ve ağırlık
ekseninin kırpılı olması "fontTools kurulu değil" gerekçesiyle bir madde olarak
bekledi. `scripts/font.mjs` yazılınca iş dört dakika sürdü ve eksen seçenekleri
ölçülebilir oldu. Kaynak yüz depoda duruyor (`scripts/font-source/`, OFL 1.1).
Commit'lenen bir derleme çıktısının betiği de commit'lenir.

### 72 · Depoda programın kendisi gibi görünen iki yem vardı
Kök `index.html` Vite'ın şablonu: çift tıklanınca modül `file:///C:/src/main.tsx`'e çözülür, CORS'a
takılır ve geriye boş beyaz bir sayfa kalır. `kurulum/Kur.cmd` kurulumun
kaynağıdır ve eski mesajı okuyanı hiç indirilmemiş bir ZIP'i aramaya
yolluyordu. İkisi de artık kendini söylüyor: şablon `file://` altında nereye
bakılacağını yazar, `kur.ps1` depo kaynağını paketten ayırıp `npm run paket`
der. Uyarının derlenmiş dosyada çalışamaması bir ölçüm: singlefile `src`'yi kaldırıp kodu gömüyor, yani orada
`script[type="module"][src]` null döner, ve `temel.spec.ts` 77 ikisini de ölçer. 2026-11-19'dan beri uyarı derlenmiş dosyada hiç yok (`scripts/kaynak-ayikla.mjs`).
Teslim edilen bir dosyanın ikizi depoda duruyorsa, o ikiz çalıştırılınca ne
olacağı yazılır.

### 73 · Sabit bir service worker önbellek adı güncellemeyi bir açılış geciktirir
`site/sw.js` iki sürüm boyunca `CACHE = 'ders-programi-v1'` yazıyordu. Dosya
bayt bayt değişmediği için `install` yeniden koşmadı, `addAll(SHELL)` kabuğu yeniden indirmedi, ve yeni sürüm yalnız arka
plan tazelemesiyle geldi: baba programı açıyor eskisini görüyor, kapatıp açınca
yenisi geliyor. Çare önbellek adının derlemeyle kıpırdaması (`scripts/surum.mjs`
ve `vite.site.config.ts`'in `stampServiceWorker`'ı). Bir önbelleğin adı
içindekinin sürümüdür.

### 77 · "Tek kaynak" diye yazılmış bir kural testi yoksa bir dilektir
Belge iki sürüm boyunca sürüm numarasının tek kaynağının `package.json`
olduğunu söyledi, numara ise üç dosyadaydı ve `yayinla.mjs` yalnız birincisini
yazıyordu. Exe kendini güncellemeyi öğrenince bu kozmetik olmaktan çıktı:
geride kalmış bir numara ya güncellemeyi hiç önermez ya kurulduktan sonra da
önermeye devam eder. Çare: `tauri.conf.json` `"../package.json"` yolunu
gösterir, `yayinla.mjs` `Cargo.toml`'u ve `package-lock.json`'ın kökünü de yazar
(ikincisi 2026-10-24, TODO B7.32), `src/surum.test.ts` üçünün aynı şeyi söylediğini her
koşuda ölçer.

### 78 · Bir `.ico`'da olmayan boy sessizce ölçeklenir
Görev çubuğu işareti "eksik pikselli" göründü ve kodda yanlış yoktu: dosyada 16,
32, 48, 64, 128 ve 256 vardı, Windows ise %125'te 40, küçük düğmelerde 24 istiyor
ve eksik boyu komşusundan büyütüyor. Ardından `< 48 sade` yazan eşiği taşımak pikselleri doğru
okudu ama yanında "görev çubuğu 32 px'lik bir yuvadır" diye ölçülmemiş bir cümle
taşıyordu, oysa Windows 11 %100'de 24 istiyor. `temel.spec.ts` 79 dosyayla
betiğin tutarlılığını ölçer, eşiğin doğruluğunu değil. Bir eşiği ölçmek hangi
tarafında ne olduğunu ölçmektir, platformun o eşikten ne isteyeceği ikinci bir
ölçümdür. Eşiğin geçmişi [DECISIONS.md](DECISIONS.md)'de, bugünkü değeri
[BUILD.md](BUILD.md)'de.

### 93 · Bir dosyanın reçetesi, o dosyaya elle eklenen şeyi siliyordu
`scripts/favicon.mjs` `index.html`'i baştan yazıyor, tuzak 72'nin şablon uyarısı
ise dosyaya elle yazılmıştı. Betiği çalıştırmak uyarıyı sessizce kaldırıyordu
ve `temel.spec.ts` 77 bunu ancak sonradan kırmızıyla söylerdi. Bir betiğin
ürettiği dosyaya elle eklenen her şey betiğe eklenir.

### 95 · Bir ters DNS kimliği bir ad değil, bir adrestir
Program Mozaik olurken `tauri.conf.json`'ın `identifier`'ı
`com.dersprogrami.arac` yerine `me.mozaik.arac` yapıldı. Tauri WebView2'ye profil
olarak `%LOCALAPPDATA%\<identifier>` veriyor, yani o dize babanın planlarının
durduğu yol. Windows'ta ölçüldü: `%LOCALAPPDATA%\com.dersprogrami.arac` altında
`EBWebView\Default\Local Storage\leveldb`
içinde `ders-programi`, `ders-programi-planlar` ve `ders-programi-yedek-0`,
köken `http://tauri.localhost`. O exe boş açılır ve sebebini hiçbir yer
söylemez. Geri alındı, `src/surum.test.ts` dizeyi çiviliyor ve `productName`'in
Mozaik olduğunu ayrıca ölçüyor ki geri alma "ad değişikliği geri alındı" diye
okunmasın. Yayınlanmış v2.0.0 varlığı bu kusuru taşıyordu.

### 106 · Bir depo adı dağıtılmış her ikilinin içine derlenmiş bir adrestir
Belge "depo yeniden adlandırılırsa o kopyalar bir daha güncellenemez" diye
uyarıyordu. `ddae9fe` depoyu `ders-programi` yerine `Mozaik` yaptı, yayınlanmış
v2.0.2 yalnız eski öneki tanıyordu, sonraki manifest yeni adı yazdı ve
"Güncellemeleri denetle" `Beklenmeyen adres` dedi. Cümlenin iki yarısı hiç
buluşmayan iki dosyadaydı: bir iş akışındaki kabuk satırı ve bir Rust sabiti.
Karşı önlem: kabul edilen önekler bir liste (`RELEASE_KOKLERI`, yalnız uzar),
manifest eski adresi yazar (GitHub 301'liyor), `src/surum.test.ts` iki dosyayı
birbirine karşı okur. Pages'in yönlendirmesi yok, aynı yeniden adlandırma
`SITE_ADRESI`'ni 404 yaptı ve adres `…github.io/Mozaik/` oldu. Release sayfasının
gövdesi (`.github/surum-notu.md`) eski adresi bir ay daha gösterdi, çünkü o dosyayı
hiçbir test okumuyordu. 2026-09-25'ten beri `surum.test.ts` dosyadaki ve
`yayinla.mjs`'teki her site adresini `SITE_ADRESI`'ne karşı okuyor. Bir riski doğru
adlandıran bir belge cümlesi teste dönüşene kadar yalnız riskin tarihini yazar.

### 126 · Bir biçim denetimi platform denetimi değildir
`update.rs`'in `verify()`'ı indirilenin Windows programı olduğunu `MZ` ile soruyor.
Bu makinede derlenen Linux ikilisi "güncelle"ye basınca manifestin tek dosyasını,
Windows `Mozaik.exe`'sini indirir, denetimden geçirir ve kendi ELF dosyasının
üstüne yazardı. Geriye açılacak bir program kalmazdı. Denetim indirilenin ne
olduğunu soruyor, ama bu kopyanın onu çalıştırabilip çalıştıramayacağını
sormuyor. Çare `self_update_here()`: indirme ve takas Windows dışında hiç
başlamıyor. Mutasyonla sınandı: ret kaldırılınca gerçek exe 3 766 272 baytlık
Windows programını GitHub'dan indirdi, `e2e/gercek-exe.spec.ts` kırmızıya döndü.

---


### 130 · Bu makinede WebKitGTK'nın DMA-BUF çizimi Intel sürücüsünün içinde çöküyor
Linux ikilisinde bir dersi sabitlemek her seferinde pencereyi boşalttı. WebDriver
"session deleted because of page crash" dedi, `coredumpctl` sayfa sürecinin
(`WebKitWebProcess`) Mesa'nın `iris` sürücüsünde `_iris_batch_flush` içinde
`abort` ettiğini gösterdi (Fedora 44, Mesa 26.2.3, WebKitGTK 2.52.5). Kod
programın değil. `WEBKIT_DISABLE_DMABUF_RENDERER=1` ile aynı tıklama çiziliyor.
Linux ikilisi bu değişkeni kendisi koyuyor (`lib.rs`, `linux_renderer`, yalnız
`target_os = "linux"` için derleniyor), ve kabuk başka bir değer verdiyse ona
dokunmuyor. Windows'taki Mozaik.exe WebView2 ile çizer ve bu satır onda yok.
`e2e/gercek-exe.spec.ts` değişkeni sürücünün ortamından siliyor, yani ölçtüğü şey
kabuk değil ikilinin kendisi. Düzeltme olmadan kırmızı, düzeltmeyle yeşil.

### 152 · Depo klasörünü taşımak worktree'leri ve sabit yazılmış yolları kırar
2026-10-23'te ana klasör ve yedi worktree `~/GitHub/`'dan `~/GitHub/Mozaikler/`'e elle
taşınmıştı. Git'in kayıtları (`.git/worktrees/*/gitdir`) eski yolu gösterdiği için
`git worktree list` yedisini "prunable" diye işaretledi. Bir `git worktree prune` onların
kaydını silerdi ve klasörler git'e görünmez olurdu; birinde işlenmemiş değişiklik vardı.
`scripts/linux-kur.sh` ana klasörü `$HOME/GitHub/Mozaik` diye sabit yazıyordu ve "yok"
deyip çıkacaktı. Karşı önlem: klasör taşınınca önce ana klasörden
`git worktree repair <yeni yollar>`, sonra `git worktree list`'te "prunable" kalmadığına
bakılır, `prune` koşulmaz. 2026-11-16'dan beri `linux-kur.sh` sabit bir yol tutmuyor,
kendi durduğu depodan (`$0`) derliyor; `src/linuxKur.test.ts` betiği sahte deponun içine
kopyalayıp oradan koşuyor, depo başka bir yerdeyken de.

### 154 · `git worktree remove` yoksayılan dosyaları sormadan siler
`--force` olmadan da: komut yalnız izlenen değişiklik ve izlenmeyen dosya varsa durur,
`.gitignore`'daki her şey worktree'yle birlikte gider. Bu depoda o `scratch/` demek, yani
ölçüm betikleri, raporlar ve bir işin bütün ara çıktısı (2026-10-24'te bir worktree'de 132 MB).
Karşı önlem: `npm run dal-temizle` bir worktree'yi kaldırmadan önce yoksayılan her yolu,
yeniden üretilen önbellekler (`node_modules`, `dist*`, `src-tauri/target`, `test-results`...)
dışında, `~/dev/Mozaik-arsiv/<dal>/`'a taşır, sonra `git worktree remove`'u
`--force`'suz verir. Elle kaldırırken de önce `git ls-files --others --ignored
--exclude-standard --directory`'ye bakılır. `src/dalPlan.test.ts` `scratch/`'in önbellek
sayılmadığını ölçüyor.

### 155 · Hangi push neyi tetikler: dal CI'ı, `v*` etiketi babanın exe'sini
Ölçüldü 2026-10-24, `.github/workflows/` okunarak. `ci.yml` `branches: ['**']` ile her dalın
her push'unda koşar; yeni bir dal itmek bir CI koşusu başlatır, ama site işi
yalnız `refs/heads/main`'de ve `github-pages` ortamı yalnız `main`'e açık, yani deploy yok.
`windows.yml` yalnız `main`. `surum.yml` `tags: ['v*']` ile her `v` ile başlayan etikette
derler ve Release yayınlar; `gh release create` onu "Latest" yapar ve exe en son
Release'in `surum.json`'ına bakar (`update.rs`), yani babanın exe'si onu görür.
`ci.yml` yalnız `branches` filtresi taşıdığı için etiket push'unda koşmaz. Başka adlı bir
etiket hiçbir şey tetiklemez. Karşı önlem: arşiv etiketleri `arsiv/<dal>` adlı (desen `v*`
`arsiv/v1.0-teslim`'i tutmaz), hafif (`--follow-tags` hafif etiketi itmez) ve hiç itilmez;
`git push --tags` bu depoda verilmez. Bir dalın adı `v` ile başlıyorsa (`v1.0-teslim`)
o adda bir etiket itilmez: `surum.yml` derler, numara `package.json`'la uyuşmadığı için
yayın adımında durur, ama iki derleme boşa koşar.

### 157 · Bir arşivin adındaki işletim sistemi sürümü, en düşük sürümü değildir
OR-Tools v9.15'in Mac arşivleri `or-tools_arm64_macOS-26.2_cpp_v9.15.6755.tar.gz` adını
taşıyor. Ad okunarak Mac sürümünün en düşük macOS'u 26.2 yazılacaktı, yani babanın ya da bir
öğretmenin birkaç yıllık Mac'i dışarıda kalacaktı. Ölçüldü 2026-11-15: arşivdeki 241 dylib'in
hepsi `LC_BUILD_VERSION minos 11.0` (`otool -l`), 26.2 yalnız derlendiği SDK. Karşı önlem: en
düşük sürüm adından değil ikilinin kendisinden okunur: `scripts/ortools-mac.sh` her dylib'in
`minos`'unu okuyup 11.0 değilse durur, `tauri.macos.conf.json` 11.0 diyor ve `surum.yml`'in mac işi
paketin `LSMinimumSystemVersion`'ına bakıyor. OR-Tools yükseltilip `minos` yükselirse betik kırmızı
olur ve karar yeniden verilir.

### 158 · Notarize edilmemiş 99 dylib'in ilk yüklenişi saniyeler sürer
Ölçüldü 2026-11-15, bu Mac'te: `cpsat.rs`'in küçük model testi CP-SAT'ı ilk kez yüklediğinde
15,4 s sürdü, aynı dosyalarla ikinci koşuda 0,5 s. Çapraz derlenen Intel kopyası Rosetta'da ilk
yüklemede 78,8 s. macOS her yeni dylib'i ilk açılışta denetliyor (Rosetta'da bir de çeviriyor),
ve kütüphane 99 dosya, 53 MB. `cpsat_var` eş zamanlı bir komuttu, yani Tauri onu ana iş
parçacığında koşturuyordu: ilk öneri aramasında pencere bu süre boyunca donardı. Karşı önlem:
`cpsat_var` async ve yüklemeyi bekleme havuzunda yapıyor (`cpsat.rs`). Bir sonraki adım ölçmek:
babanın türünden bir Mac'te ilk aramanın süresi (TODO B7.42).

### 161 · Sürüm numarasına bakan bir köprü, eski kopyanın bilmediği alanı aynı sürümde hiç sunmaz
Okunarak bulundu 2026-11-16 (Windows denetimi). Sahadaki 2.2.0 manifestten yalnız `exe` ve
`boyut`'u okur; kurulum alanlarını taşıyan sürümde tek başına exe'yi takas eder. O exe kendi
numarasıyla sorar, manifest aynı numarayı söyler, `karar` yalnız `is_newer`'a baktığı için
"güncel" der: kurulum ve CP-SAT babaya hiçbir zaman ulaşmaz, DECISIONS'taki "bir sonraki
Denetle kurulumu önerir" cümlesi doğru değildi. Karşı önlem: `update.rs`'in `windows_karari`'sı
kurulmamış bir kopyaya aynı sürümün imzalı kurulumunu `gecis` olarak sunuyor, ve sayfa bunu
güncellemeden sonraki ilk açılışta bir kez kendiliğinden söylüyor (`guncelleme_durumu`;
2.2.0 yenisini bayraksız başlattığı için işaret yanında bıraktığı `.eski`). Koruyan:
`a_standalone_copy_at_the_same_version_is_offered_the_installer` ve komşuları, 2.2.0'ın
`karar`'ının kopyası (`the_published_220_reads_this_manifest...`), ve `guncelleme-windows.yml`'in
gerçek 2.2.0 evresi (tuzak 164). Genel kural: bir köprüyü eski kopyanın kodunu okuyarak
sınamak, yeni kopyanın kodunu değil.

### 162 · Eski dosyayı silmek, ona bağlı her kısayolu ve sabitlemeyi kırar
Okunarak bulundu 2026-11-16. Kurulan program açılışta tek başına eski kopyayı siliyordu
(tek başına kopyanın bıraktığı not dosyasıyla). Babanın görev çubuğunda sabitlediği ya da masaüstüne koyduğu simge o
dosyaya bağlı: silinince simge "öğe bulunamadı" der, kurulumun açtığı yeni kısayolu ise
aramayı bilmez. Karşı önlem: eski dosya kalıyor; kurulan program yolunu
`%LOCALAPPDATA%\com.dersprogrami.arac\kurulu-yol.txt`'ye yazıyor, tek başına kopya açılışta
onu bulur ve kurulan program en az kendisi kadar yeniyse onu başlatıp çıkıyor
(`kurulu_hedef`: yalnız kaldırıcısı yanında duran başka bir `.exe`). Koruyan:
`a_standalone_copy_forwards_only_to_an_installed_program`, `the_note_forwards_only_to_an_installed_program_at_least_as_new`, ve
`kurulum-windows.yml`'de eski dosyanın kurulan programı açtığı adım.

### 163 · Sessiz kurulum (`/S`) durunca hiçbir şey söylemez, program yalnız kaybolur
Okunarak bulundu 2026-11-16 (Tauri'nin NSIS şablonu). `/S` altında çalışan kopya
kapatılamazsa kurulum sessizce `Abort` eder; WebView2 kurulumu, disk ya da virüs tarayıcısı
da aynı yere düşer, ve `/R` programı yalnız başarıda yeniden açar. `kurulumu_baslat` kurulumu
başlatıp hemen çıkıyordu: başarısızlıkta ekranda pencere de cümle de kalmazdı. Karşı önlem:
kurulum `/P` (ilerleme çubuğu, hata kutusu) ile, ve geçici klasördeki bir bekleyici kopya
(`Mozaik-kurulum-bekleyici.exe`, kurulumun kapattığı `Mozaik.exe` adını taşımıyor) onu
bekleyip başarısızlıkta eski kopyayı `--kurulum-olmadi <kod>` ile yeniden açıyor; sayfa kodu
yazan bir uyarı gösteriyor. Koruyan: `the_installer_runs_passive_never_silent`,
`the_waiter_reads_its_arguments...`; başarısız yolu bugün hiçbir CI koşmuyor.

### 166 · `productName` dosya adı değildir: kurulan program Cargo'nun adıyla kuruldu
Ölçüldü 2026-11-16 (`kurulum-windows.yml`, koşu 43786629480). `productName: "Mozaik"` pencere
başlığını, kurulum klasörünü (`Programs\Mozaik`) ve kısayolları adlandırıyor, ama kurulumun
içindeki ikili Cargo paketinin adını taşıyordu: `Programs\Mozaik\ders-programi.exe`, kaldırma
kaydında `MainBinaryName : ders-programi.exe`. Görev Yöneticisi babaya "ders-programi" derdi,
ve `Mozaik.exe` arayan CI adımı ile bekleyicinin yedek açışı onu bulamadı. Tek başına exe'nin
`Mozaik.exe` olması `surum.yml`'in dosyayı yeniden adlandırmasından geliyordu, kurulumda böyle
bir adım yok. Karşı önlem: `tauri.conf.json`'da `mainBinaryName: "Mozaik"` (Mac'in
yapılandırması zaten taşıyordu). Koruyan: `src/surum.test.ts` ("ekrandaki ad Mozaik"), ve
`kurulum-windows.yml`'in kurulan programın yolunu ve sürecini `Mozaik.exe` adıyla araması.

### 165 · Tauri `script-src`'e özet ekleyince `style-src`'e de nonce ekler, ve `'unsafe-inline'` düşer
Ölçüldü 2026-11-16, CSP eklenirken (`e2e/csp.spec.ts`). `tauri.conf.json`'da bir `csp`
verilince Tauri sayfayı gömerken her satır içi `<script>`'in `sha256-`'sını `script-src`'e,
her `<style>`'a bir nonce koyup onu da `style-src`'e ekler. CSP2'den beri bir hash ya da
nonce bulunan kaynak listesinde `'unsafe-inline'` yok sayılır: Radix'in pencere açarken
çalışma anında yazdığı `<style>` reddedildi ("Applying inline style violates ...
'unsafe-inline' is ignored if either a hash or nonce value is present"), oysa yapılandırmada
`'unsafe-inline'` yazıyordu. Karşı önlem: `dangerousDisableAssetCspModification:
["style-src"]`, `script-src` Tauri'nin özetlerine bırakılır. Koruyan test `e2e/csp.spec.ts`:
sayfayı Tauri'nin hesabıyla kurulan başlık altında açar ve her ihlal bir konsol hatasıdır;
bayrak kaldırılınca kırmızı.

### 172 · Toplam süre sınırı bir indirmenin boyunu hattın hızına böler
Bulundu 2026-11-16, incelemede. `getir` güncellemeyi `reqwest`'in `.timeout(300 s)`'iyle
indiriyordu; o sınır bağlantıdan gövdenin son baytına kadar her şeyi kapsar. 31 MB'lık kurulum
300 s'de ancak 0,85 Mbit/s'nin üstündeki bir hatta iner, ve aynı sürümde kuruluma geçiş
(`gecis`) her tek başına kopyaya onu indirtiyordu: yavaş bir hatta her deneme "İnternet yanıt
vermedi" olurdu. Karşı önlem: indirmede toplam sınır yok, bağlantıya 20 s ve sessizliğe 60 s
(`connect_timeout`, `read_timeout`; her parçada yeniden başlar), boy sınırı akışta
(`sinirli_ekle`), Ayarlar yüzdeyi gösterir; manifestin küçük isteği toplam 20 s'de kalır.
Koruyan: `update.rs`'in yerel yavaş sunucuya karşı iki testi (sürekli gönderen hat bitiyor,
aynı hatta toplam sınırlı istemci bitiremiyor; susan hat sessizlik sınırında bırakılıyor).

### 177 · AppImage'da çalışan program, kişinin açtığı dosya değildir
Bulundu 2026-11-16, Linux sürümü yazılırken (`update_linux.rs`). Windows'ta ve Mac'te
kendini güncellemek `current_exe()`'den başlar; AppImage'da o yol
`/tmp/.mount_…/usr/bin/Mozaik`, AppImage'ın salt okunur bağlamasının içi. Oraya `.yeni`
yazılamaz, yazılsaydı da bir sonraki açılışta bağlama yeniden kurulur ve iş kaybolurdu.
Kişinin çift tıkladığı dosya AppImage çalışma zamanının koyduğu `APPIMAGE`'da. O değişken de
tek başına inanılmaz: başka bir AppImage'dan (onun açtığı bir uçbirimden) başlatılan bir
program onunkini miras alır ve o dosyanın üstüne yazardı. Karşı önlem: `appimage_yolu`
yalnız program `APPDIR`'in, yani aynı çalışma zamanının kurduğu bağlamanın içindeyse ve
dosya o bağlamanın dışındaysa yolu verir; `.eski`'yi de `sweep_old` program yolunun değil o
dosyanın yanından siler. Koruyan: `update_linux.rs`'in
`the_appimage_is_believed_only_for_the_program_inside_its_mount` testi. Gerçek bir masaüstünde
uçtan uca güncelleme henüz koşulmadı.

### 178 · Tauri Linux'ta kaynakları programın yanına değil `../lib/<productName>`'e koyar
Bulundu 2026-11-16, Linux sürümü yazılırken, `tauri-utils`'in `resource_dir`'i okunarak.
Windows'ta CP-SAT programın klasöründe, Mac'te `Contents/Frameworks`'te; "program
klasörünün yanında" kuralı Linux'a taşınsaydı kütüphane AppImage'da hiç bulunmaz ve sayfa
sessizce yavaş aramaya düşerdi: program çalışır görünür ve kimse fark etmez.
`bundle.resources` AppImage'da `usr/bin`'in yanındaki `usr/lib/Mozaik`'e gider. Karşı önlem:
`cpsat.rs`'in `linux_yolu`'u o klasörü yalnız `APPDIR`'in içinden çalışan bir programa verir,
bağlar çözülünce bağlamanın içinde kalıyorsa ve başkaları yazamıyorsa; başka her yer
(geliştirme ikilisi, yanına bir kütüphane klasörü dikilmiş İndirilenler'deki bir kopya) kütüphanesiz kalır. Koruyan:
`linux_yolu`'nun birim testleri ve `scripts/linux-paket.sh`, AppImage'ı açıp CP-SAT'ın küçük
modelini paketin içindeki kütüphaneyle çözdüren adım (bundler'ın `RUNPATH`'e dokunup
dokunmadığını da okur).

## Çözücü ve kısıt motoru

**Kural.** Kısıt mantığının tek evi `blocker()`, ve sürükleme, çözücü ve denetçi
aynı fonksiyonu çağırır. Aramayı hızlandıran bir fikir teoride doğru olsa bile
ölçülmeden konmaz. Sebep sayan her yer cümleyi değil kodu sayar. Paylaşılan bir
fonksiyona kapı koymadan önce onu çağıranların bir el mi, bir hesap mı olduğu
sorulur.

### 21 · Arama uzayını daraltan kısıt değer sezgisini bozuyorsa kaybettirir
Çözücüde "aynı dersin blokları artan hücre indisinde" simetri kırması vardı.
"Haftaya yay" sezgisi geç bir hücre seçince dersin kalan blokları oradan
sonrasına hapsoluyordu. Ölçülen fark: 57718 düğümde 26 blok, kaldırılınca 359
düğümde 359 blok. Kaldırılma kaydı [DECISIONS.md](DECISIONS.md)'de.

### 22 · Sebep cümleleri gün ve saat adı taşır, cümle sayılmaz
"En sık sebep" hesabı altmış farklı "sınıfın X saatinde Y var" satırını altmış
ayrı sebep saydı ve hafta boyu kapalı bir öğretmen için "2 saatlik blok güne
sığmıyor" yazdı. `blockerDetail()` bir kod döndürür (`teacherClosed`,
`classBusy` …), sayım koda göre yapılır.

### 26 · MRV en küçük domaini seçer, tamamlanamayan ders de en küçük domainli derstir
Kurallar yüzünden 8 saatin ancak 4'ünü tutabilen bir ders izin verilen günleri
doldurup "yer yok" diyor, arama geri sarıp aynı dersi yeniden seçiyordu: 15
saniyede 2 ya da 3 blok. Çare iki katmanlı. Her dersin tavanı arama başlamadan
hesaplanır (`ceilingHours`), ve ızgara `STALL_LIMIT` kadar düğüm boyunca
iyileşmezse bir dersten vazgeçilip o ana kadarki en iyi ızgara tabana
dondurulur. Sıfırdan başlamak her vazgeçişte bütün emeği geri sarardı.
2026-09-24'ten beri ikinci katman vazgeçmek değil onarmak: en iyi ızgara
onarım aşamasına geçer ve orada hiçbir dersten vazgeçilmez (tuzak 122,
kayıt [DECISIONS.md](DECISIONS.md)'de). Tavan yerinde duruyor.

### 27 · Yerleşemeyen dersin sebebi dersin kendi blokları yüzünden yanlış çıkabilir
Kısmen sığan bir ders izin verilen günleri kendi bloklarıyla doldurur, `blocker()`
sonra "sınıf o saatte dolu" der ve okuyan kenara çekecek bir ders aramaya
başlar. Tavanı kırpılmış her derste sebep cümlesi tavanın kendisi. Hiç
sığmayan derste `blocker()`'ın somut cümlesi korunur.

### 75 · Izgara blok sınırı saklamaz, eşit olmayan bloklarda bir koşu birden çok türlü okunur
`placements` saat başına bir `lessonId` tutar ve blok başlangıcı diye bir kayıt
yok. Tek blok boyu varken sorun değildi, `2+1` ile aynı dersin üç bitişik hücresi
hem `[2,1]` hem `[1,2]` okunabilir. Çare şemayı büyütmek değil tek bir okuma
kuralı: `placedBlocks()` gün ve saat sırasıyla gezer, her koşuda önce uzun
blokları alır, kalanı tek saat sayar. Okumanın seçimi bir programı yanlış
yapamaz ama sağ tıkın kaç hücre aldığına ve havuzun hangi kartları borçlu
olduğuna karar verir. Bu fonksiyonu çağırmayan her yer sapar: komşulukla
hesaplanan bir `continues` bitişik `2+1`'i tek blok çizer.

### 76 · Bir parametreyi araya sıkıştırmak sondan eklemekten pahalıdır
`blocker(d, ix, lessonId, day, hour)`'a blok boyu gerekti. `day`'in yanına
konsaydı üç sayı yan yana gelip sessizce takas edilebilirdi. Sondan isteğe
bağlı eklendi (`size?`), verilmezse "dersin bekleyen ilk bloğu" demek.
`occupy` ve `vacate`'te boy zorunlu parametre, çünkü onlar aramanın iç döngüsü
ve yanlış bir boy dizini sessizce bozar.

### 98 · Kullanıcıya ait bir reddi paylaşılan bir fonksiyona koymak mekanik çağıranı bozar
Sabitleme kilidi `removeBlock`'a kondu, çünkü dört yol (sağ tık, menü, Delete,
üstüne bırakma) oradan geçiyor. Beşinci çağıran `illegalBlocks()` her bloğu
kaldırıp `blocker()`'a geri konup konamayacağını soruyordu ve kilitli bloğu
kaldıramayınca onu kendisiyle çakışıyor diye raporladı. Çare adları ayırmak:
`liftBlock()` mekanik ve kapısız, `removeBlock()` kapı artı `liftBlock`.

### 122 · Her blokta bir yer kalması, her saatte bir blok kalması demek değildir
Babanın verisinde yirmi sınıfın yirmisi de tam dolu: açık saat ders saatine
eşit, pencereler üç ile altı saatlik. İleri kontrol yalnız "her bloğun hâlâ bir
başlangıç hücresi var mı" diye soruyordu, ve arama kimsenin artık dolduramayacağı
bir açık hücre bıraktığını yüz atama sonra öğreniyordu: 211 bloğun 199'u. Çare
iki parça. Her atamadan sonra dokunulan sınıfa ters soru sorulur (`coverable`):
hiçbir canlı bloğun ulaşamadığı boş açık hücre sayısı sınıfın payını aşıyorsa
dal hemen kesilir. `derin-geri-sarma` 8 362 düğümden 12'ye indi. İkincisi,
backtracking takılınca bir onarım aşaması devralır: yersiz bir blok en az blok
iten hücreye konur, itilenler sıraya girer, sık yersiz kalan blok ağırlaşır.
Roboders'in açık saatleriyle aynı veri 0,5–1,5 saniyede 211/211 (16 tohum),
önce 206'da takılıyordu. `src/pure/solver/solver.test.ts` → "tam dolu bir kurs".

---

### 134 · Geri sarmak deneme yönünü yazar, ve elle konan yön bir sonraki soruda silinir
Öneri aramasında bir yolun, bir öncekinin bulduğu haftadan başlaması isteniyordu:
son modelin değerleri her değişkenin deneme yönü (phase) yapıldı. Sonuç daha kötü
çıktı, en az saat yolu 6 yerine 36 saatte kaldı. Sebep `sat.ts`'in `start()`'ı:
yeni soruya başlamadan `cancelUntil(0)` ile geri sarıyor, ve geri sarmak izdeki
her değeri deneme yönü olarak kaydediyor (MiniSat'ın phase saving'i). Elle konan
yönler, bir önceki yarım kalmış aramanın değerleriyle eziliyordu.
`phaseFromModel()` artık önce geri sarıyor, sonra yazıyor. İkinci bir yarısı da
var: yalnız ders değişkenlerine yön vermek yetmiyor, çünkü onların yanındaki
bayraklar ("öğretmen bu saatte dolu") da karar veriliyor ve varsayılan yönleri
haftayı bozuyor. Yeni bir formül o yüzden eski haftayı kısa bir bütçeyle varsayım
olarak da soruyor (`HINT_CONFLICTS`). Ölçüm WORKLOG'da, 2026-09-25.
**2026-09-26 düzeltmesi:** bu soru hiçbir formülde tutmuyor, anında reddediliyor
(tuzak 139). Yukarıdaki ikinci yarının ölçtüğü şey, soru değil, yönlerdi.

### 135 · Tek yönlü tanımlanmış bir bedel literali, gerekmeden de doğru olabilir
Öneri aramasının yardımcı literalleri ("yan yana olmayan açılmış saat", "yeni
gün", "sorulan öğretmen", sınır adımı) önce yalnız bir yönde yazılmıştı: sebebi
varken doğru olmaya zorlanıyorlardı, ama sebep yokken de doğru olabiliyorlardı.
Bedeli en aza indiren arama bunları zamanla sıfırlar, yani sonuç doğru kaldı. Ama
değişiklik gerektirmeyen bir haftada model birkaçını rastgele doğru bıraktı, ve
komşuluk süzgeci "bedelin olduğu günü" aradığı için hiçbir gün bulamadı ve her
komşuluğu eledi. Bedel sıfıra inemedi ve "bundan azı yok" hiç gelmedi. Test
(`relax.test.ts`, bugün `relaxFullCourse.test.ts`, "kurulabilen ama çözücünün
dizemediği hafta") kırmızıydı. Üç
literalin tanımı artık iki yönlü, ve bedelin hiçbir güne bağlanamadığı durumda
süzgeç kalkıyor. Sınır adımları hâlâ tek yönlü (iki yönü totalizer'ın öbür yönünü
ister); onlar için yalnız süzgeç düzeltmesi geçerli. Kural: **bir literalin
sayısı bir karar veriyorsa (durmak, kanıtlamak, süzmek), literal tanımı iki
yönlü olmalı.**

### 137 · Bir ipucu varsayım olarak sorulursa, katı bir cümle onu hiç sorulmadan reddeder
Karma yollar (TODO B5.11) "en az bir ders el değiştirsin" diye bir cümleyle
kuruldu. Yeni bir formül önce ipucu haftasını varsayım olarak sorar (tuzak 134'ün
ikinci yarısı), ve o haftada hiçbir ders el değiştirmemişti: cümle varsayımı
ilk adımda reddetti, arama sıfırdan başladı ve ilk haftası 312 saat açtı. Sonuç
1 ders ve 7 saat oldu, CP-SAT'ın en iyisi 1 ders ve 3 saat. Kural bir seçici
literalin arkasına alındı (`needHand`): ipucu haftası önce kuruluyor, sonra kural
o haftanın yakınında isteniyor, ve sonuç 1 ders ve 3 saat. Tavan ("en çok üç
ders") da aynı yoldan varsayım. Kural: **ipucuyla başlayan bir formülde, ipucunun
çiğnediği bir kural cümle değil varsayım olur.** 2026-09-26'da görüldü ki ipucu
sorusu burada da reddediliyordu (tuzak 139). Ölçülen sonuç (7 saatten 3'e) doğru,
ama "ipucu haftası önce kuruluyor" cümlesi değil; farkı neyin yaptığı ölçülmedi.

### 138 · Bir satır süzgeci, hangi satırları karşılaştırdığını adıyla söylemezse hepsini karşılaştırır
Panel iki karma yoldan ötekinden iki sayıda da kötü olanı göstermiyor
(`outdone`). İlk hâli yolun ailesine bakmıyordu, ve yalnız öğretmen saati açan iki
yol da "0 ders, 6 saat" ve "0 ders, 4 saat" diye karşılaştırıldı: en az öğretmen
yolu (KY'nin 6 saati) panelden düştü. Birim testleri görmedi, çünkü süzgeç panelin
içinde; babanın dosyasıyla tarayıcıda satırlar sayılınca görüldü. Süzgeç artık
yalnız iki karma yolu karşılaştırıyor ve bir test bunu soruyor. Kural: **bir satırı
eleyen kural, eleyebileceği satırları adıyla sayar**, ve tarayıcıda gerçek veriyle
satırlar sayılmadan panel bitmiş sayılmaz.

### 139 · Bir mekanizmanın çalıştığı onun sonucundan değil kendi cevabından ölçülür
Öneri aramasında yeni bir formül başlangıç haftasını varsayım olarak soruyor
(`HINT_CONFLICTS`, tuzak 134). İki tuzak ve bir karar bu sorunun tuttuğunu
varsayıyordu, çünkü aramanın sonucu iyileşmişti. Sorunun kendi cevabı hiç
okunmamıştı. 2026-09-26'da okundu: her formülde ve her seferinde `unsat`.
Sebebi: ipucu bir dersin haftadaki her saatini bir BAŞLANGIÇ sayıyor, yani iki
saatlik bir bloğu iki yerden, 1+1'lik bir dersin tekini iki yerden başlatmak
istiyor (babanın dosyasında 211 blok için 455 başlangıç). Sonucu iyileştiren şey
sorunun yanında konan deneme yönleriydi. Blok başına tek başlangıç soran bir
sürüm soruyu tutturdu, ve arama kötüleşti: ret sonrası en az saat 5 yerine 7
oldu (DECISIONS 2026-09-26). Kod olduğu gibi kaldı,
yorumları yaptığı şeyi söylüyor. Kural: **bir adımın işe yaradığı, o adımın
kendi dönüşü (burada `sat` mı `unsat` mı) bir kez basılıp okunmadan yazılmaz.**

## Sürükleme, saf DOM ve React sınırı

**Kural.** Yüksek frekanslı bir etkileşim (sürükleme, imleç haçı, boy tutamağı,
satır sıralama) React durumuna yazmaz, DOM'a doğrudan dokunur ve React'e yalnız
sonucu bildirir. Uzun yaşayan durum sekme değişince sökülen bileşende değil
`App`'te tutulur. Bir jestin hedefi, eşitlikte ne olacağı yazılarak seçilir.
Ve bu yolun ölçümünde CSS'in söylediği ile tarayıcının yaptığı aynı şey değildir:
bir kapsama kuralı da bir katman ipucu da, adı ne söylerse söylesin, ancak önce
ve sonra ölçülerek alınır (tuzak 105 ile 117).

### 1 · Sürüklerken yeniden çizim sürüklemeyi bozar
HTML5 drag-and-drop ile sürükleme sırasındaki bir re-render sürüklemeyi
koparıyor. Bu yüzden Pointer Events kullanılıyor, `pointermove` sırasında React
durumu güncellenmiyor ve hayalet kart `transform` ile doğrudan DOM'dan taşınıyor.
Kütüphane yerine elle yazılma kararı [DECISIONS.md](DECISIONS.md)'de.

### 2 · Geçerli hücreler sürükleme başında bir kez hesaplanır
Her `pointermove`'da değil.

### 3 · Her tuş vuruşunda yeniden çizim odağı kaybettirir
Metin kutularında `onInput` değil `defaultValue` ve `onBlur`.

### 9 · Blok çiziminde `rowspan` kullanılmıyor
rowspan ile dinamik bir tablo birlikte hata üretiyor. İkinci hücreye sade bir
devam işareti konur.

### 10 · Izgarada iki bine yakın hücre var
Satırlar `React.memo` ile sarılı, bir yerleştirme bir ya da iki satır çizer.

### 13 · Izgaraya eklenen her hücre sürükleme hedefi sanılır
`drag.ts` hedefi `closest('[data-day]')` ile buluyor. Öğle arası ayraç sütunu
`data-day` ve `data-hour` taşımaz, taşısaydı ders öğle arasına bırakılırdı.
Yeni bir hücre eklerken ilk soru bu.

### 18 · Bileşen sekme değişince sökülür
`useState` içindeki her şey gider. Baskı sayfa seçimi bu yüzden `App`'te duruyor,
çünkü başka sekmeye gidip dönmek listeyi siliyordu. Seçim "seçilenler" değil
"dışarıda bırakılanlar" olarak tutulur, yoksa sonradan eklenen sınıf sessizce
basılmaz. Otomatik dizme koşusu da aynı sebeple `App`'te (`useSolver`).

### 19 · Ayrı bir parça olarak derlenen Web Worker tek dosyaya girmez
Vite worker'ı ayrı bir chunk olarak üretir ve `vite-plugin-singlefile` onu
gömmez. `?worker&inline` onu base64 olarak gömerdi, ama paylaştığı kod ikinci kez
girer. Çözücü ana iş parçacığında `requestAnimationFrame` ile dilim dilim koşar.
`setTimeout(0)` değil, çünkü iç içe beş çağrıdan sonra 4 ms'e kelepçelenir ve
boyama garantisi vermez. 2026-08-25'teki "`blob:` worker `file://`'in opak
kökeninde Chromium'da güvenilmez" iddiası ölçülmemişti, 2026-09-25'te ölçüldü ve
tutmadı: bkz. tuzak 136. Öneri araması bugün worker'da koşuyor.

### 136 · Tek dosyanın worker'ı sayfanın kendi betiğidir
Öneri araması (`pure/relax/`) worker'a taşınırken ayrı bir parça gömmek dosyayı
büyütürdü (tuzak 19). Ölçülen yol: derlenmiş sayfanın tek satır içi betiğinde
`import` ya da `export` yok, yani aynı metin `blob:` adresinden klasik bir worker
olarak da koşar. Chromium'da `file://`'dan 5/5 ve Linux exe'sinin WebKitGTK'sında
(`tauri://localhost`) çalıştı, dört worker gerçekten paralel. Önkoşul: betiğin
üstündeki hiçbir modül yüklenirken belgeye dokunmamalı. Bu da ölçüldü; paket bir
worker'da açıldı ve ilk `document is not defined` `main.tsx`'in gövdesindeydi.
`main.tsx` belge yoksa `serveRelax()`'ı başlatıyor. İki tuzak kalıyor. Bir modülün
tepesine konan tek bir `document` ya da `window` erişimi worker'ı açılışta
düşürür; `relaxPool.ts` bunu beş saniyelik "hazırım" beklemesiyle yakalayıp
ana iş parçacığına döner, yani kusur sessizce yavaşlığa dönüşür. Bunu
`data-oneri-isci`'yi okuyan iki test ölçüyor: Chromium'da `e2e/otomatik.spec.ts`,
WebKitGTK'da gerçek exe süiti. Derlenmiş betiğin klasik bir betik olarak
derlendiğini ayrıca `e2e/temel.spec.ts` soruyor, çünkü bir `import.meta` da aynı
sessiz yavaşlığı üretir. İkincisi, modül worker'ın hatası
iletisiz gelir (`message: undefined`); tanı için klasik worker ve bir `error`
dinleyicisi kullanılır. WebView2'de ölçülmedi.

### 20 · React reducer geri çağırımını geç çalıştırır
`change((d) => ...)` içine bir `ref` okuması koyup fonksiyondan sonra `ref`'i
temizleyince geri çağırım çalıştığında `null` buluyor ve iş sessizce atılıyor.
Otomatik dizmenin sonucu böyle kayboldu. Referans önce yerel bir değişkene
alınır.

### 46 · `pointerup`'ta `hasPointerCapture` false olabilir
Sürüklemenin sonunu ona bağlayınca hareket bitiyor ama commit çalışmıyordu:
çekmece yeni boyda duruyor, tercih yazılmıyor, yenilemede eski boya dönüyordu.
Jestin açık olduğu kendi bayrağıyla bilinir, capture yalnız serbest bırakırken
sorulur.

### 47 · `margin` ile araya sıkıştırılan tutamağın alt yarısını komşusu yer
Havuzun kulpu 9 px'ti ama `margin-bottom: -4px` ile `.pool-head`'in altına giriyordu,
`elementFromPoint` alt yarıda başlığı buluyordu ve fare tam ortaya indiğinde
olay gelmiyordu, oysa testte `boundingBox()` doğru kutuyu veriyordu. Bir tutamak kendi satırını alır ve görünür bir tutamak işareti
taşır, çünkü kılcal bir çizgi kenarlık gibi okunur.

### 55 · `startViewTransition` yakaladığı öğeyi tıklanamayan bir anlık görüntüyle değiştirir
Sekme geçişi bununla sarılınca `elementFromPoint` ızgaranın üstünde 553 ms
boyunca hücre değil `<html>` döndürdü. `drag.ts` hedefi tam o çağrıyla bulduğu
için geçişten sonraki yarım saniyede kapılan kart hiçbir yere düşmüyordu. Ölçüm
ve geri alınma kararı [DECISIONS.md](DECISIONS.md)'de.

### 60 · "Orta noktayı geçtim mi" bir sürükleme hedefi seçmez
Satır sıralamasının ilk hâli hedefi geçilen orta noktalarla buluyordu ve
`y > middle` eşitlikte yanlış olduğu için satırın tam üstüne bırakmak onu bir
sıra eksiğe koyuyordu. Paralel koşuda alt piksel farkları yüzünden bir flake
olarak göründü. Doğrusu kapsama: imlecin üstünde olduğu satırın indisi
(`rowDrag.ts`).

### 85 · `nth-child` ile sayılan bir sütun, bir satıra `colSpan` girdiği gün kayar
İmleç haçı sütunu `cell.cellIndex` ile bulup öteki satırlarda `:nth-child(N)`
arıyordu. İki saatlik blok tek bir `<td colSpan={2}>` olunca solunda birleşmiş
blok olan satırlarda haç imlecin soluna düştü. Süit yeşil kaldı, çünkü haç testi
boş bir ızgarada koşuyordu (tuzak 41). Bir konum DOM'daki sıradan sayılıyorsa `colSpan`, `display: contents`, koşullu bir
hücre ya da bir `<template>` onu bir sabah bozar. Çare bir sayı değil bir kimlik: `Grid.tsx`
gövde hücrelerine ve saat başlıklarına `data-col` yazar, birleşmiş hücre
kapsadığı sütundan yakılır. Başlığa `data-day` konmadı (tuzak 13).

### 105 · Bir ekranın en pahalı profil satırı israf olmayabilir
Program sekmesi açılırken `gridChrome.ts`'in `scrolled()`'ü profilin en pahalı
satırıydı. Ertelenince tıklamadan boyamaya geçen süre kıpırdamadı, çünkü o
düzen boyamanın zaten yapacağı düzendi. Pahalı görünen bir satır kaldırılıp
toplam yeniden ölçülür, kaldırılan iş çoğu zaman başka bir yere taşınır. Tuzak
117 bunun kardeşi ve öteki yönü: orada pahalı görünen satır gerçekten pahaydı,
ama işe yarayacağı sanılan çare yaramadı.
Ölçümler ve geri alınma [DECISIONS.md](DECISIONS.md)'de.

### 117 · Bir metin düğümünü değiştirmek belgenin tamamını yeniden yerleştirebilir
Sürüklerken gerekçe çubuğunun cümlesini yazmak, 6704 nesnelik bir belgede kökü
`#document` olan tam bir yerleşim tetikliyordu: hedef hücre her değiştiğinde bir
kez, 5,37 ms, yanında 5,24 ms tam görüntü alanı boyaması. Sebep `textContent`'in
kendisi değil durduğu yer, metin `nowrap` ve `ellipsis` taşıyan bir flex
öğesinin içinde, içerik değişince kutusu da değişebiliyor, ve Blink kökten
başlıyor.

Asıl tuzak çarede: iki tane "doğru görünen" CSS çaresi ölçülüp çürütüldü.
`contain: layout` çubuğa konunca düşen kare %21,7–24,3 oldu, yani tabandan
KÖTÜ; metin kutusuna `flex: 1 1 0; min-width: 0` tabanla aynı kaldı. İkisi de
yerleşim kökünü belgeden almadı. İşe yarayan şey mekanizmayı değil SIKLIĞI
değiştirmek oldu (`REASON_GAP = 100`, `88fffc2`): düşen kare %9,5–14,1'den
%1,1'e, Layout 543 ms / 107'den 216 ms / 42'ye indi. Bir yerleşim maliyeti
görülünce önce yazmanın ne sıklıkta olduğu sorulur, sonra CSS'e bakılır.

### 123 · `fixed` bir katman yalnız kodun kendi yaptığı kaydırmayı izlerse ekrana çakılı kalır
Sürüklerken hedef satırın üstünü ve altını karartan iki düzlem görüntü alanı
pikseliyle konuyor ve yalnız kenar kaydırmasından sonra yeniden konuyordu. Elde
kart varken tekerlek döndürülünce satır içerikle kaydı, gölgesiz şerit ekranın
gösterdiği yerde kaldı (kullanıcının not defteri, 2026-09-24). Çare kaydırmayı
kimin yaptığını sormamak: `window`'a `capture` ile bağlanan bir `scroll`
dinleyicisi ızgaranın kendi kaydırmasını da duyar. `e2e/program.spec.ts` →
"gölgesiz şerit hedef satırla birlikte kayıyor", düzeltme geri alınınca 60 px
sapıyor.

---

### 141 · Kapsayıcıya göre çözülen bir ölçü, sayfanın her yerleşiminde tabloyu baştan yerleştirir
Sığdır'ın sütunu `100cqw` üstünden kutudan türüyordu. Babanın adsız tam haftasında
kart satır boyunca gezdirilince, x1'de karelerin %23'ü düşüyordu; Rahat'ta hiç.
Yerleşim iki yoğunlukta da aynı sayıdaydı (bir taramada 47, gerekçe çubuğunun
yazması; tuzak 117), aynı kökten (`#document`) ve aynı kirli nesne sayısıyla
(9–10). Ama tanesi Rahat'ta 1,8 ms, Sığdır'da 53 ms. Kapsayıcıya bağlı ölçüler,
kapsayıcı her yerleştiğinde bütün hücreler için yeniden çözülüyor. Aynı değeri px
olarak sabitlemek bir taramanın yerleşimini 2554 ms'den 185 ms'ye indirdi.
`container-type`'ı kaldırmak yalnız yarısını indirdi, tabloyu px yapmak ve üç noktayı
kaldırmak hiçbir şey değiştirmedi. Çare kutunun genişliğini bir `ResizeObserver` ile
custom property'ye yazmak (`--wrap-w`, `platform/dom/gridFit.ts`).

2026-09-12'nin ölçümü bunu göremezdi: örnek okulda ve Rahat'ta alınmıştı (tuzak 119).
Aynı turun WebKitGTK yarısı ayrı bir sebep çıkardı. Orada kasma iki yoğunlukta da
vardı (%16), ve yedi adayın içinde yalnız çubuğun metni önemliydi. Her yazma bir kare
düşürüyordu, `contain: size layout` ile hiçbiri. Kural: **büyük bir tablonun içindeki
bir ölçü `cq*` birimine ya da kapsayıcıya bağlanmaz; gereken sayı JS'le bir kez
ölçülüp yazılır. Bir kasma şikâyeti kullanıcının verisinde ve kullanıcının
yoğunluğunda, iki motorda ölçülür.**

### 174 · WebKit `display: none` olan bir kutunun kaydırmasını sıfırlar
Program `<Activity mode="hidden">` ile gizlenir, yani `display: none`. Chromium ve
Firefox gizli kutunun `scrollLeft`/`scrollTop`'unu tutar, WebKit (Safari, iPad)
sıfırlar: sekmeden çıkıp dönünce ızgara başa dönüyordu. `program.spec.ts`'in
"kaydırmayı korurken" testi yalnız WebKit'te kırmızıydı (tarayıcı denetimi,
2026-11-16, `scrollLeft` 600 → 0). Kaydırmayı gizlenirken okumak geç: gizli kutu
0 der. Çare `useProgramScrollKeep` (`ui/shell/useMainScroll.ts`): `.grid-wrap` ve
`.pool-list`'in her kaydırması kutu yerleşikken (`getClientRects()` boş değilken)
not edilir, Program görününce bir layout effect boyamadan önce geri yazar.
Ölçen test aynı test, artık iki eksende.

### 175 · Dokunmada `pointerenter` öteki hücrelere gelmez
Müsaitlik'te boyama hücrelerin `pointerenter`'ına dayanıyordu. Dokunma bir
işaretçiyi indiği öğeye örtük olarak yakalar, bütün hareketler ve kalkış ona
gider, öteki hücreler hiçbir şey duymaz: iPad'de parmak yalnız ilk hücreyi
boyardı, ve `touch-action` olmadan sayfa kayardı. Çare hücreye değil konuma
sormak: tablo `pointermove`'da (fare dışında) `elementFromPoint` ile parmağın
altındaki `td[data-cell]`'i bulur, boyanan hücreler `touch-action: none`.
`dokunmatik.spec.ts` olayları yakalamanın yaptığı gibi hep ilk hücreye gönderir;
çare geri alınınca 4 yerine 1 hücre kapanıyor (WebKit).

### 176 · Radix'in uzun basışı menüyü `onContextMenu` olmadan açar
Kartın menüsü tek bir `ContextMenu.Trigger`'ın `onContextMenu`'sünden hedefini
öğrenir (`openMenu`). Radix'in tetikleyicisi dokunmada kendi 700 ms'lik basışıyla
da açar, ama `contextmenu` göndermeden: menü son sorulan kart için açılırdı,
boş hücrede de. Sürüklenebilir kartta ise kartın `pointerdown`'ı
`preventDefault` çağırdığı için hiç başlamaz. Çare `platform/dom/longPress.ts`:
500 ms'de parmağın indiği yere önce bir `pointercancel` (sürüklemeyi ve
Radix'in sayacını bitirir), sonra sağ tıkın `contextmenu`'sü. `pointercancel`
çıkarılınca `dokunmatik.spec.ts`'in "BOŞ hücrede basılı tutmak" testi kırmızı.

### 220 · Gömülü yazı yüzü ilk kullanıldığında çözülür, sayfa iki kez yerleşir
Plex `data:` URI olarak CSS'in içinde ve tarayıcı onu ancak bir metin o yüzü
istediğinde çözüyor: o an ızgaranın ilk yerleşimiydi. 4× CPU'da çözüm ~700 ms
sonra bitiyordu (ızgara 905 ms'de DOM'da, yüz 1574 ms'de `loaded`), yani bütün
sayfa yedek yazının ölçüleriyle yerleşti, `gridFit` tabanı onunla ölçtü, Plex
gelince ikisi baştan. `font-display: block` bunu gizler, çünkü o arada yazı çizilmez.
Çare açılışta `document.fonts.load('1em "IBM Plex Sans"')` (`ui/main.tsx`): çözüm
React haftayı okurken bitiyor (352 ms). Ölçü `scripts/acilis-olc.mjs`: ızgaradan
sonra uzun görev kalmıyor (`uzun` = `uzunIzgara`).

### 221 · İlk karede yazılan custom property ilk boyamadan sonrakinden beş kat pahalı
`gridFit`'in iki tabanı (`--cell-min`, `--head-min`) ilk boyamadan önceki karede
yazılınca, 4× CPU'da babanın haftasında bir stil geçişi (3348 öğe) ve tablo
yerleşimi ~270 ms; aynı iki yazı ilk boyamadan sonraki karede 35 ms (iki yönde
ölçüldü, 2026-11-16; nedeni tarayıcının içinde, burada çözülmedi). Ayrıca
`document.fonts`'a sormak sayfanın stilini ve yerleşimini günceller: tutturma
anında sorulunca açılışın ilk yerleşimi oydu. Çare: ilk taban ilk boyamadan sonra
yazılır, o kareye kadar tablo `data-fitting` ile saydam (yerini tutar, tabansız
hiç görünmez; `visibility: hidden` değil, çünkü gizli hücre odak almaz ve
`innerText`'i boş: Kontrol'ün Göster'i Program'ı bağlayıp aynı anda bir karta odaklanıyor,
E2E'de iki test kırmızıydı); gizli bir sekmede saydamlık hemen kalkar; `fonts.ready` de o zaman sorulur; `attachGridFit` yerleşim
etkisinde tutturulur ki gizleme ilk yerleşimden önce gelsin, sonra gelince bir
stil geçişi daha. Ölçü `scripts/acilis-olc.mjs` (`enUzun`, `izgara` artık görünür
ızgarayı sayar).


### 222 · Görünmeyen kutu da ilk açılışta yerleşir
Izgaranın her kapalı saati bir "×" metniydi (babanın haftasında 669 metin düğümü,
her biri açılışta şekillendirilip yerleşiyor) ve her kartın sabitleme düğmesi
fareyle üstüne gelinene kadar saydam olduğu hâlde içinde bir `<svg>` ve iki
`<path>` taşıyordu (199 kart × 3 kutu). Saydam ya da sönük olmak yerleşimden
kurtarmaz. Çare: çarpı `td.unavailable`'ın arka planında iki çizgi (glifin ölçüsü:
0,44em kare, ~0,12em çizgi, `currentColor`; baskıda ve zorunlu renklerde yine glif),
iğne düğmenin `::before`'u üstünde bir maske. Izgaradaki metin düğümü 1196'dan
527'ye, SVG kutusu 597'den 0'a. Ölçü `scripts/acilis-olc.mjs` (CI), görünüş
`renk.spec.ts` "kapalı saatin çarpısı".

### 223 · Chromium'un tarih kutusu her rakamda bir tarih bildirir
`<input type="date">`'e klavyeyle yazarken Chromium (babanın WebView2'si dahil)
her bölümde `input` ve `change` atar: gün bölümüne "25" yazılırken önce 2'si
tam bir tarihtir. Tarih sayfasının `Son gün`ü her değeri yazıyordu; 28 Ekim–18
Kasım yokluğu 2 Kasım'da bitti, 4, 10 ve 17 Kasım'ın ikameleri sessizce silindi
ve satır sayfadan gitti (inceleme 3, bulgu 1). Değeri yazmamak da çare değil:
kontrollü kutu kayıttaki değere geri döner, yazılan rakam unutulur. Firefox
değer tamamlanınca bir kez atar; yani Firefox'ta geçen test bunu göstermez.
WebKit (Safari, iPad) Chromium gibi her bölümde atar (aşağıda). Çare: `ui/dated/DateBox.tsx`, bir tuş basılıyken gelen
değer taslaktır, Enter'da ya da kutudan çıkınca yazılır, tuşsuz gelen hemen (takvim
seçici için aşağıya bak); ikame kaldıran yazış bunu sayıp `Geri al`'la söyler (tuzak 5'in
"önce say" ilkesi). Test: `e2e/ikame.spec.ts` "Son gün rakam rakam" (Chromium'da
`keyboard.type`; `fill` tuşsuz geldiği için hatayı göstermez), `DayDialog.test.tsx`.
**Takvim seçicisi de (inceleme 4, bulgu 1):** Alt+↓ ya da fareyle açılan takvimde
her ok tuşu sayfaya tuşsuz bir `input` atar (keydown seçiciye gider, sayfaya gelmez),
yani "tuşsuz = takvimden seçildi" yanlıştı: 18'den ←← ile 17 ve 16 ayrı ayrı yazıldı,
satır açık takvimin altından gitti. Seçicinin açık olduğu güvenle okunuyor: kutu
`:open`'a uyar (Chromium 133+, WebView2 güncel; bilmeyen tarayıcı seçicide hata atar,
`try` ile "kapalı" sayılır). Kapanınca hiçbir olay gelmez: Enter'ın keydown'u da
seçicinin; Esc eski değeri yine `:open` iken bir `input` ile geri koyar. Çare: `:open`
iken gelen değer taslak, kutu her karede bakar, `:open` bitince kutunun değeri bir kez
yazılır (Esc'te değişmemiş değer, yazılmaz). Bu bir sessizlik süresi değil, seçicinin
kapandığı an. Playwright fareyle takvimin içine tıklayamaz (tıklama sayfaya düşer),
fareyle açtığı takvim de klavyeyi almadı; test klavyeyle açar (`ikame.spec.ts` "takvimde
oklarla"), tek tıklık seçimin yolu `fill` (açık takvim yok, hemen yazılır). Gerçek
farenin günü `:open` iken mi sonra mı bildirdiği ölçülmedi; iki sırada da tek yazış.
**WebKit notu (2026-11-19):** "WebKit yazarken hiç atmaz" ve "Playwright WebKit'te kutu
klavyeyle değişmiyor" ikisi de yanlıştı. Ölçüm (Playwright WebKit 2388, Mac): kutu
klavyeyle değişiyor, "2" ile 2 Kasım, "5" ile 25 Kasım, her tuşta bir `input`, yani
Safari'de de `DateBox`'ın taslağı olmasa ara tarih yazılırdı; taslak orada da tutuyor,
Enter bir kez yazar. Testin kırmızısı bölüm sırasıydı: Playwright'ın Chromium ve
Firefox'u kutuyu dile bakmadan ay/gün/yıl dizer, gün bir Tab içeride; WebKit tr-TR'ye
uyar (gün.ay.yıl), kutuya odaklanınca gün seçili, Tab ayı seçer. Test WebKit'te Tab'sız
(`ikame.spec.ts` "Son gün rakam rakam"). `:open` WebKit'te yok, takvim testi orada atlanır.

## Düzen ölçümü ve hangi kutuya bakıldığı

**Kural.** Bir düzen iddiası gerçek tarayıcıda, onu dolduran gerçek veriyle, ve
doğru kutunun kendi ölçüsüne bakılarak doğrulanır. Yeşil geçen bir süit
"sığıyor" demek değil: testler çoğu zaman bir kontrolün var olduğunu ölçer,
metninin göründüğünü değil. Ölçümün alındığı kutu (pencere boyu, ölçek,
yoğunluk, eksen) ölçümün parçasıdır. Bir tabloyu kutuya yayarken fazlalığın
hangi sütuna gittiği ölçülür. Listelerde çalışan tarif tabloya
`min-width: 100%; width: max-content`, son sütuna `width: auto` vermek, çünkü bir
hücreye yazılan yüzde genişlik otomatik düzenli tabloda döngüseldir.

### 33 · Yazı boyunu büyütmek sabit piksellik bir sütunu sessizce kırpar
Gövde 14'ten 16 px'e çıkınca renk sütunu JSX'teki `width: 44` yüzünden 11.
öğretmenden sonra "1" yazmaya başladı ve süit yeşil geçti. Genişlik `ch`
cinsinden CSS'e taşındı. `e2e/renk-secici.spec.ts` seçiciyi `width: auto` ile
klonlayıp tarayıcının istediği genişliği ölçer, eski 44 px geri konunca test
kırmızıya döndü.

### 34 · `<th>`'ye verilen genişlik sütunun genişliğidir, kontrolün değil
Genişliği `<th>`'ye `ch` ile koymak kutuyu 44'ten 29 px'e daralttı: `<th>`
dolguyu içerir, ve başlıkla gövdenin punto farkı yüzünden aynı `ch` iki ayrı
piksel. Genişlik kontrolün kendisine verilir ve seçici aynı öğede olur
(`table.list td > select.color-pick`). Metin ya da `width: 100%` taşıyan
sütunun genişliği gerçekten sütunun meselesidir ve `<th>`'ye verilir, ama birim
başlığın `ch`'si: `.num` bir `<input>`'ta `8ch`, `<th>`'de `10ch`.

### 36 · Bir hücre boyu elle hesaplanmış yarımlarla yazılmaz
Hayalet kartın kaydırması `margin: -17px`, yani `34/2` idi. `--cell-*` rem'e
geçince %125'te hayalet parmağın altından kaydı. Türetilen bir ölçü türediği
değerden hesaplanır: `calc(var(--cell-w) / -2)`.

### 37 · `clamp()` bir hücreyi sütunun min-content'inden dar çizemez
Sığdır için `--cell-w` 28, 23 ve 18 px yapıldı, üçünde de hücre 33,69 px
çizildi. İlk teşhis (karttaki iki satır) yanlıştı, suçlu başlıktaki `"10:40"`
idi ve onu gizlemek tabloyu 2461'den 1728 px'e indirdi. Alt sınırın nereden
geldiği tek tek kapatılarak ölçülür, 78 sütun kenarlığının alt piksel payı da.

### 38 · `font-display: swap` ile `ch` cinsinden sütunlar her açılışta kayar
Gömülü yüz `data:` URI olsa bile eşzamanlı çözülmez: ilk düzen `ch`'yi yedek
fonta çözer, yüz gelince yeniden. Ölçülen `1ch` 6,86 px'ten 9,00 px'e. Çare
`font-display: block`, E2E de `document.fonts.ready`'yi bekler.

### 39 · `ch` puntoyla orantılı değildir
Plex'te 12 px'te 7,00, 15 px'te 9,00 px, oran 1,286. "Sütunlar ölçekle tam 1,25
büyür" diyen test fontun bir özelliğini iddia ediyordu. Doğru değişmez `ch`
sayısı.

### 41 · Boş bir ızgarada yapılan ölçüm hiçbir şey ölçmez
Havuzun Sığdır'a maliyeti boş haftada "sığıyor" çıktı, 426 kart konunca 174 px
taştı. Aynı oturumda "hedef ekran dışındaysa görünür oluyor" testi havuzun
alttan yer yemesine yaslanıyordu ve havuz taşınınca bir şey ölçmeden yeşil
geçti. Koşul zorlanır (kısa viewport, satırdan uzağa kaydırma) ve önkoşul ayrıca
iddia edilir.

### 48 · Küçülen bir flex kutusunun küçülmeyen çocukları taşar ve tıklanamaz olur
Üst çubuğa durum çipi eklenince `.tabstrip` daraldı ama `.tab`'ler `0 0` kaldı.
%150'de Ayarlar sekmesi çipin altına düştü ve testte "gizli" değil "zaman
aşımı" olarak göründü. Bir çubuğun daralırken neyi sırayla feda ettiği yazılır:
önce boşluk, sonra çipin cümlesi (noktası kalır), sonra belge adı, sekmeler
hiç.

### 50 · Bir tablo için ölçülmüş gerekçe başka bir tabloya taşınmaz
Müsaitlikte saatleri gizleyen ayar için "saat sütunun genişliğini belirler"
yazıldı, tuzak 37 olduğu gibi taşınarak. Ölçüldü ve yanlıştı:
`table.availability` `table-layout: fixed` ve `width: 100%`, tablo saatli de
saatsiz de aynı boyda. Gerçek gerekçe kullanıcınınkiydi, saatlere bakmak
istemiyor.

### 61 · `width: 100%` bir tablo sığmayan sütunun yerini küçülebilen sütundan alır
Öğretmen listesine iki sütun eklenince %150'de ad kutusu 232'den 26 px'e indi.
İki yarısı var: geniş içerik kendi kutusunda kayar (`.table-scroll`), ve
`min-width: max-content` ancak hücrelerin bir içerik genişliği varsa işe
yarar, yani tabanlar kontrole `ch` cinsinden verilir.

### 64 · Bir düzen kusurunu ölçerken hangi kutunun taştığına bakılır
"Sayfada ne olsun" satırlarının panelden taştığı sanıldı, test satırın kenarını
panelinkiyle karşılaştırdı ve bozuk derlemede yeşil geçti. Taşan şey kapsayıcı
değildi: `white-space: nowrap` öğenin kendi metnini kırpıyordu. Bir kırpılma
testi öğenin kendi `scrollWidth`'ine bakar.

### 70 · Değişken bir font aralık dışı ağırlığı hata vermeden kırpar
`styles.css` beş kuralda `font-weight: 700` istiyordu, yüz 400 ile 600 arasında kırpılıydı ve
beşi de 600 çiziyordu, üçü kâğıtta. "600 istendi" ile "700 istendi ve
reddedildi" aynı pikselleri üretir. Yeni bir eksen, `font-feature-settings` ya da `font-variation-settings` yazılınca yüzün o değeri
verebildiği ölçülür (`temel.spec.ts` 46). Bir CSS değeri yazmak karşılığının var olduğu anlamına
gelmez.

### 82 · Bir metni kaldırmak ondan yükseklik alan kutuyu da kaldırır
Renk seçicinin yüksekliği içindeki iki rakamdan geliyordu, rakamlar kalkınca
kutu 10 piksellik bir çubuğa döndü. Test göremezdi, `npm run ekran`'a bakmak
yakaladı. Çare `height: 1lh`. Bir öğeden metin çıkarılırken metnin ne taşıdığı
sorulur: genişlik, yükseklik, taban çizgisi.

### 100 · Sarmalanamayan bir grup kendi kartlarını kırpar
Havuz grupları `flex: 0 0 auto` idi. "Uzun bloklar önce" sıralamasında geniş grup
1920 px'lik tepside 4015 px istedi ve 2109 px'lik kart `overflow-x: hidden`
altında (`.pool-list`) erişilemez oldu. Çare `flex: 0 1 auto; max-width: 100%`, grup böylece kendi `flex-wrap`'ine düşüyor. Aynı turda
başlık kartların üstündeyken 84 px'lik tabana tek kart satırı sığmadı ve ekran
dışı sürükleme testi kırmızıya döndü (`boundingBox()` kırpılmış kutunun koordinatını veriyor,
`mouse.move` oraya gidiyor ve altında kart yok), başlık yana alındı. Bir kutu bölünmeden
önce hem kendi yönünün taşması hem öteki yönün tabanı ölçülür.

### 102 · Kıl payı sığan bir kutu kök kıpırdadığı gün sığmaz
Müsaitlik başlığı ders numarası ve saat taşıyor, saati kapatan ayar tablonun
boyunu değiştirmemeli. İki yıl boyunca tesadüfen değiştirmedi, çünkü pay 29,75
px'e karşı 30 px'ti. Kök 13 px'e inince saat açıldığında tablo 2,16 px büyüdü.
Çare bir sayı değil bir yapı: satır `visibility: hidden` ile gizlenir, yani satır
kutusu iki durumda da yerinde kalır. Aynı kusurun ikinci yarısı tuzak 103.

### 107 · Bir teslim yolu ölçtüğün her şeyden dar bir kutuda koşuyor olabilir
Exe'de Sığdır açıkken dersler görünmüyordu. `tauri.conf.json` penceresi
1600×1000 mantıksal piksel istiyordu ve büyütülmemişti, deponun bütün düzen
ölçümleri ise 1920'de yapılmıştı (`playwright.config.ts`'in viewport'u, `npm run ekran`). 1600×968'de 374 kartın 315'i `4…` yazıyordu.
Bunu koruyacak testin `clipped` sayacı kırpılmayı `.card`'da sayıyordu, ellipsis ise `.card-top`'taydı:
kusur yerindeyken eski metrik 0, yenisi 315. İlk düzeltme yalnız öğretmen
görünümünde ölçülmüştü, sınıf görünümünde (satır başının ikinci satırı `G dersliği` gibi uzun) 20 satır başının 20'si kırpılıyordu,
yani iki eksenli bir ızgara iki eksende ölçülür. Karşı önlem: pencere
`maximized`, `gorunum.spec.ts` 45 iki kutuda ve iki eksende kartı, satır başını
ve köşedeki eksen adını ölçer, `src/surum.test.ts` pencere ayarını çiviliyor.

---

### 121 · Bir kutuyu kendiliğinden yeniden boyutlandırmak, içindekini imlecin altından kaydırır
Havuz tepsisi ızgaranın kullanmadığı yere açılsın diye bir `ResizeObserver`
ızgaranın tablosunu izliyordu. Sınıf görünümüne geçmek tablonun boyunu
değiştiriyor, gözlemci ateşliyor, tepsi yeniden boyutlanıyor, ve o an bir kartın
kutusu okunmuş ama düğmeye henüz basılmamışsa sürükleme o boşluğa kayan başka
bir kartla başlıyor. Ölçüldü: değişiklikten önceki ağaçta altı koşuda altı geçiş,
sonrasında altı koşuda üç düşüş. "Yalnız büyüsün" daraltması işe yaramadı, çünkü
zararlı olan hareket zaten bir büyümeydi. Ayrım boyutlandırmanın yönünde değil
**tetiğinde**: bir kutu, kullanıcının elinin o an üstünde olabileceği bir şey
değiştiği için yeniden boyutlanmamalı. Havuzun tetiği ızgaranın şekli olmaktan
çıkıp kendi içeriği oldu (bir dünya yüklenmesi, programın boşaltılması) ve ölçüm
`useLayoutEffect`'e taşındı, yani boyamadan önceye. İkinci yarısı yazma sırasında:
`useLayoutEffect` `useEffect`'ten önce koşar, o yüzden aynı özelliği ikisinden de
yazmak sessizce birini eziyor.

### 140 · `clientWidth` yuvarlar, ve üç nokta kesirli kutuya bakar
Sığdır'da sığmayan kart satırı küçülüyor (`platform/dom/gridFit.ts`). Onu yazan kod da,
ölçen test de "kırpık mı" sorusunu `scrollWidth > clientWidth` ile soruyordu. İkisi de
tam sayı, ve `clientWidth` aşağı değil EN YAKINA yuvarlıyor: 24,53 px'lik bir kutu 25
sayılıyor. Bu makinede glif ilerlemeleri tam piksele oturuyor, "411A" 10 px'te 25 px.
Ölçüm "sığıyor" dedi, tarayıcı ise üç nokta çizdi. Babanın 211 kartının 79'u ekranda
"41…" okurken sayaç 12 diyordu. Bunu exe'nin ekran görüntüsü yakaladı; aynı Chromium
görüntüsüne bakılınca orada da aynıydı (2026-09-26). Kural: **kırpılma, yazının
kesirli genişliği (bir `Range`'in kutusu) ile öğenin kesirli kutusu
(`getBoundingClientRect`) karşılaştırılarak ölçülür**, ve bir sayaç en az bir kez
ekran görüntüsüyle yan yana okunur. `gorunum.spec.ts`'in `gridMetrics()`'i artık
böyle ölçüyor.

### 146 · Linux'un hinting'i glif genişliğini tam piksele yuvarlar, Windows yuvarlamaz
Sığdır'da babanın tam haftası Linux CI'da yeşil, Windows'ta kırmızıydı: 1920'de 5 kart
"41…" okuyordu, tavan 2 (`haftalik.yml`'in ilk koşusu). Sebep iki şeyin üst üste
gelmesiydi. Birincisi düzen: günü ayıran 3 px'lik çizgi o günün ilk saatinin hücresinin
**içine** çiziliyordu, yani o sütunun kartı 21,53 px, ötekiler 24,53. İkincisi yazı:
Linux'ta hinting glif ilerlemelerini tam piksele yuvarlıyor, Windows'ta (DirectWrite)
ilerlemeler kesirli. "410A" 9 px'te burada 21,00 px ve 21,53'e sığıyor, Windows'ta
22,38 ve sığmıyor. Windows'un kendisi gerekmeden ölçüldü: Windows koşusunun izindeki
DOM anlık görüntüsünden `gridFit.ts`'in yazdığı 210 oran okundu, ve Chromium
`--font-render-hinting=none` ile koşunca 210'u birebir aynı çıktı, kırpılan kart sayısı
da (5 ve 25/374). Çare düzende: Sığdır'da günün ilk sütunu çizginin genişliğini
(`--day-rule-w`) geri alıyor. Kural: **bir yazının sığıp sığmadığı ölçülürken iki
glif ölçüsü de denenir**, bu makinenin hinting'li ölçüsü ve `--font-render-hinting=none`;
babanın ekranı ikincisine benziyor. Ve bir kenarlık bir kutunun içinden yer, o kutu
öteki kardeşleriyle aynı genişlikte sanılmaz.

## CSS kapsamı, özgüllük ve custom property

**Kural.** Bir CSS değeri yazmak onun uygulandığı anlamına gelmez: daha güçlü bir
seçici onu ezebilir, custom property o öğeye ulaşmıyor olabilir, ya da değer
çoktan başka bir öğede hesaplanmış olabilir. Yeni bir zemin, durum ya da değişken
eklenirken neyi ezdiği ve nereden okunduğu sorulur. Bir durumun işareti bir
ölçüyü değiştiriyorsa o işaret bir renk olur. Statik konumlu bir kutuda
`z-index` okunmaz, konumlanmış komşusu sayı ne derse desin üstüne boyar.

### 14 · Tarayıcı açık temalı sayfayı kendi karartır
`color-scheme` iki temada da doğru kurulmazsa Brave ve Chrome kendi
algoritmalarını uygular ve işlevsel renkler çamurlaşır. Renk değerlerini
düzeltmek yetmez.

### 15 · Palet üstündeki metin temayla dönmemeli
Öğretmen renkleri pastel ve iki temada aynı. `color: inherit` koyu temada açık
metni pastel zemine düşürür. Palet renginin üstündeki mürekkep `--on-color`.

### 17 · Izgara hücresinin genişliğini `table.grid tbody td` belirler
`.break-col` (0,1,0) ondan (0,1,3) zayıf kaldı ve öğle arası ayracı aylarca dar
tanımlıyken bir ders kadar geniş çizildi. Yeni bir hücre genişliği verirken
seçici güçlendirilir ya da `!important` kullanılır, ve genişlik ölçülür.

### 35 · `select` `color: inherit` alır
Renk seçici zeminini paletten, mürekkebini temadan alıyordu ve koyu temada açık
renklerde indeks görünmüyordu. Tuzak 15'in unutulan tek yeriydi. Palet rengi
taşıyan her öğeye `--on-color`.

### 40 · Yeni bir zemin kuralı bir durumu ezebilir
Gün bandı (`table.grid tbody td.band`, 0,2,3) `td.unavailable`'ı (0,1,1) yendi ve
tek indeksli günlerdeki kapalı saatler taramasını kaybetti. Yalnız "kapalı saat
haçın altında kaybolmuyor" testi yakaladı. Yeni bir zemin eklenince hangi
durumları ezdiği tek tek yazılır.

### 45 · Bir custom property'nin iki sahibi varsa yakın olan kazanır
`--dock-h` hem `.pool`'a React inline stiliyle hem `.program-body`'ye
sürükleyiciyle yazılıyordu. Sürükleme DOM'a yazdı, yakın tanım kazandı ve ekranda
bir şey olmadı. Türetilen bir değişkenin tek sahibi olur.

### 52 · Bir custom property'nin kapsamı onun tanımının parçasıdır
`--sec` yalnız `.topbar` ve `.ribbon`'da tanımlıydı, `.panel > h2::before` ve
`.chip[aria-pressed]` doğdukları günden beri fallback'i çiziyordu. Bir şey
çizmemek değil yanlış şeyi çizmekti. `var(--sec, var(--accent))` gibi bir `var(--x, …)` yazan her yerde soru şu: x
buraya ulaşıyor mu? Karşı önlem `data-section`'ın kökte durması.

### 53 · Yeni bir görsel katman var olan bir sınıfa yeni bir değer değil yeni bir ad ister
Hedef satırı boyayan zayıf katman `drop-ok`'u kullansaydı "iki saatlik blok iki
hücre yakar" sayımı 40 bulurdu ve test okuyanı çözücüye yollardı. Ayrı adlar (`can-ok`,
`can-warn`, `can-no`) sayımı da ayraç testinin `not.toHaveClass(/drop-/)` iddiasını da olduğu gibi bırakıyor.

### 54 · Bir kaydırma kutusuna verilen `mask-image` kendi yapışkan çocuklarını kırpar
Sündürme `.main`'e uygulanabilir çünkü `position: sticky` bir çocuğu yok, `.grid-wrap`'e
uygulanamaz çünkü saat başlığı ve öğretmen sütunu tuttukları kenarda erirdi.
Izgara gölgeyle konuşur (`scrolled-y`, `scrolled-x`).

### 57 · Sıfır süre sıfır mesafe demek değildir
Her geçiş `--dur`'ü okuyordu ama her mesafe elle yazılıydı (`translateY(.5rem)`,
`translateX(100%)`, `scale(.96)`, `translateY(1px)`). 0 ms'lik bir geçiş öğeyi durdurmaz, ışınlar.
Mesafeler de token oldu: `--slide`, `--sweep`, `--press`, `--pop`
([DESIGN.md](DESIGN.md)).

### 58 · Bir tercihi hem makine hem kullanıcı veriyorsa hangisinin kazandığı yazılır
Hareket ayarı `prefers-reduced-motion`'ı ezseydi, sistemde "azalt" demiş biri bu
programda hareketi geri almış olurdu. Makine bir taban:
`@media (prefers-reduced-motion: reduce)` bloğu `[data-motion]` kurallarından
sonra ve eşit özgüllükte durur, yani sırayla kazanır. Kayıt yoksa tercih
sistemden türetilir, yoksa kıpırdamayan bir makinede düğmede "Tam" yazar.

### 94 · Bir durumun ağırlığı bir ölçüdür
Şeritte seçenekler arasında geçerken düğmeler kayıyordu ve iki sebep vardı.
`.btn[aria-pressed="true"]` `font-weight: 600` yazıyordu ve eşit sütunlu `.ribbon-group`'ta
en uzun seçeneği basmak dört kutuyu genişletip sonuncuyu 7,3 px kaydırıyordu.
Aynı ızgarayı kullanan sekme çubuğu, seçili sekmeyi yalnız renkle söylediği için
hiç kıpırdamadı (`.tab[aria-current]`). İkincisi `.main`'de `scrollbar-gutter: stable` yoktu,
taşan ve taşmayan bölüm sayfaya 10 px farklı genişlik veriyordu. Süit bunu
göremezdi, çünkü Playwright Chromium'u `--hide-scrollbars` ile açar.
`e2e/kayma.spec.ts` kendi tarayıcısını `ignoreDefaultArgs: ['--hide-scrollbars']` ile açar ve oluğun yer
kapladığını iddia etmeden önce ölçer. Program sekmesi oluktan muaf, çünkü
`overflow: hidden` de Chromium için bir kaydırma kabı.

### 110 · Bir `@container` kuralı kendi kapsayıcısını biçimlendiremez
Şeridin daralma kuralı `.ribbon`'a `container-type: inline-size` verip
`@container` ile adım adım yer kazanacaktı, ama ilk adım `.ribbon`'un kendi
`gap`'iydi ve o hiçbir eşikte değişmedi: bir kapsayıcı sorgusu yalnız
kapsayıcının torunlarına uygulanır, kapsayıcının kendisine değil. Kural yazılı,
seçici doğru, ve hiçbir şey olmuyor. Tuzak 52 ve 63'ün ailesinden ama ikisinden
de farklı: orada değişken o öğeye ulaşmıyordu ya da değer çoktan başka bir yerde
hesaplanmıştı, burada kuralın yazabileceği yer kısıtlı. Çare ölçüyü kapsayıcıdan
çocuklara taşımak: `gap` yerine `.ribbon > * + * { margin-left }`, çünkü çocuklar
torun sayılır. `e2e/serit.spec.ts`'in feda sırası testi aralığı taşıyan öğeden
okuyor, yani kural bir eşikte devreye girmezse kırmızıya dönüyor. Bir kutunun
kendi ölçüsünü kendi genişliğine göre değiştirmesi gerekiyorsa o ölçü çocuklarda
durur.

### 103 · Bir kuralın kapsamı yorumda değil seçicide yazılıdır
`:root[data-density='sigdir'] .hour-clock { display: none }` seçicisinde
`table.grid` yoktu ve Sığdır'da müsaitlik başlığının saatini de kapatıyordu:
düğme basılıyor, `aria-pressed` dönüyor, `data-avail-clock='acik'` yazılıyor, ekranda bir şey olmuyordu. Kuralın
yanındaki yorum kapsamı doğru anlatıyordu. `gorunum.spec.ts` 50 varsayılan
yoğunlukta koştuğu için göremedi. Bir ayar birden çok modda yaşıyorsa onu ölçen
test kusurun yaşayabileceği modda koşar.

### 142 · Çıplak bir sınıfın `z-index`'i etiketli bir tablo kuralına yenilir
Program ızgarasının köşe hücresi `.corner { z-index: 4 }` taşıyordu, ama bir `thead`
hücresi olduğu için `table.grid thead th { z-index: 2 }` onu ezdi: (0,1,3), (0,1,0)'dan
güçlü. Hesaplanan değer 2'ydi, başlıklarla eşitti, ve DOM sırasında sonra gelen saat
başlıkları yatay kaydırmada köşenin üstüne boyandı; 40 px "ÖĞRE" okutmaya yetti (DENETIM
DK3). Kural yazılıydı, uygulanmıyordu. Çare seçicinin kendisi: `table.grid thead th.corner`.
Onu `program.spec.ts`'teki test ölçer, kutuya değil `elementFromPoint`'e sorarak (tuzak
84).
### 179 · `prettier --write src/styles.css` bütün dosyayı yeniden biçimler ve bir testi kırar
`styles.css` projenin biçim komutunda (`npm run bicim`) yok: yalnız `.ts`, `.tsx`, `.mjs`
ve `index.html` biçimlenir. Değişen dosyaların listesi elle `prettier --write`'a verilince
CSS de gitti, 819 satır değişti (tek tırnaklar çift, uzun seçiciler bölündü), ve
`preferences.test.ts`'in hareket bloğunu `:root[data-motion="az"]` diye arayan testi
kırmızı oldu (Sadeleşme aşama 3A, 2026-11-16). Çare: prettier'a yalnız `bicim`'in
kapsadığı uzantılar verilir; `styles.css` ve `src/leaf/lang/` (`.prettierignore`) elle
yazıldığı gibi kalır. Biçim değişikliği içerik commit'ine girerse farkı okunmaz olur.

---

## Yazdırma ve kâğıt

**Kural.** Yazdırma hafife alınmaya yatkın, o yüzden sonda değil ortada test
edilir. Kâğıt ekranın bir çizimi değil fiziksel bir yüzeydir: mm cinsinden
ölçülür, ve kanıt için PDF üretilip gözle okunur.

### 8 · Yazdırma hafife alınır
Sayfa başına bir sınıf ya da öğretmen: satır gün, sütun ders, A4 yatay,
`table-layout: fixed`. 72 sütunlu ana tablo basılmaz. "Taşmıyor" yetmez:
sütunların eşit olduğu ve sayfanın gerçekten yatay çıktığı ölçülür (`page.pdf`
ve MediaBox).

### 31 · Tarayıcının üst ve alt bilgisi CSS ile gizlenemez, ama çizecek yer bulamazsa çizilmez
Tarih ve dosya yolu kenar boşluğu kutusunun içeriği. Tek yol `@page { margin: 0 }`
ve boşluğu `.print-page`'e dolgu olarak geri koymak. Sayfa kutusu sabit
yükseklikli olmalı ki içerik dikey ortalansın, ve tam 210 mm olursa kesirli piksel ile `break-after: page`
her programın ardına boş bir sayfa koyar, bu yüzden 205 mm yazılır. Ortalamada `safe center`
kullanılır, düz `center` taşmada sayfanın üstünü keser. Kanıt
`displayHeaderFooter: true` ile üretilen PDF'i okumak.

### 63 · `:root`'ta tanımlanan bir custom property'nin içindeki `var()` orada çözülür
`--fs-p-xl: calc(17pt * var(--p-type))` `:root`'ta tanımlıydı ve `.print-area`'da
ezilen çarpanı okumadı: dokuz ayarda başlık 22,7 px çıktı. Türetilmiş bir merdiven
türediği çarpanla aynı öğede tanımlanır.

### 86 · Bir taşmayı `scrollHeight` ile ölçmek flex sütununda sıfır döndürebilir
Dokuz baskı birleşimini gezen test `.print-page`'in `scrollHeight - clientHeight`'ine
bakıp dokuzunda da 0 buldu, oysa "Büyük"te içerik 714 px'lik sayfadan 739 px
istiyordu. `justify-content: safe center` bir flex sütunu taşmasını o yoldan
bildirmiyor. Çocukların sınırları içerik kutusuyla karşılaştırılır. İkinci
yarısı: `emulateMedia({ media: 'print' })` pencereyi değiştirmez, kâğıdı ölçen
test pencereyi de kâğıdın boyuna getirir.

### 210 · PDF metnindeki sekizlik kaçış hep üç hane yazılır
Elle yazılan PDF'te (`pdf.ts`) `–` 150 baytı `\226`, `ş` 254 baytı `\376` olur. İlk
sürüm sayıyı `toString(8)` ile yazıyordu: `\26` ardından gelen `6` (`Plan 1 – 6.`)
okuyucu için tek bir `\266` baytıydı ve satırın kalanı kaydı. Kaçış en çok üç hane okunur,
yani her zaman `padStart(3, '0')` ile yazılır; `pdf.test.ts` iki haneli bir kaçış arar.

### 211 · "Arka plan grafikleri" kutusu `print-color-adjust: exact` varken gerekmiyor
Çıktı'nın yardımı aylarca "renkler çıkmazsa Diğer ayarlar → Arka plan grafikleri"
diyordu. Ölçüldü (2026-11-16, Chromium `page.pdf({ printBackground: false })`): kural
yokken hücre rengi PDF'te yok, `print-color-adjust: exact` varken var. Edge ve exe
aynı motor. Bir öğüt ekrana yazılmadan önce öğüdün kaldırdığı sorun ölçülür;
`yazdir.spec.ts` rengi kutu kapalıyken arıyor.

---

## Ad çakışması ve erişilebilir ad

**Kural.** Playwright'ın `getByRole(name:)` ve `getByLabel`'ı alt dize eşler ve
büyük küçük harf ayırmaz. Bir kontrolün adı bir sekmenin adını içerirse süitin
yarısı kırılır. Kısa ve genel adlar `exact: true` ile aranır, metni değişen bir
kontrole kendi `aria-label`'ı verilir, bir panel metniyle değil başlığıyla
kapsanır, ve bir ekranı soran test hangi ekran olduğunu söyler.

### 49 · Yeni bir düğmenin adı bir sekmenin adıyla başlıyorsa süitin yarısı kırılır
"Programı boşalt" 27 yerde `name: 'Program'` sorgusunu ikiye çıkardı. Durum
çipinin cümlesi "…havuzda" ve başlığı "Kontrol sekmesini açar" olduğu için
`Havuz` ve `Kontrol` sorguları da kırıldı. `title` bir ada dönüşür ve o ad üç
piksel ötedeki sekmenin adı olabilir.

### 56 · Erişilebilir adı iki test katmanı iki türlü hesaplarsa ayrışır
jsdom duman testinin `buttonName()`'i önce `textContent`'e bakıyordu,
Playwright spesifikasyona uyup `aria-label`'ı üstün tutuyor. Görünüm düğmesi
simgesinin yanına metin alınca E2E "Sınıf görünümü"nü, duman testi "Sınıf"ı
gördü. İki katmanın bir ad üstünde anlaşamaması, birinin yanılmasından
beterdir. Bir adın GÖRÜNÜRLÜĞÜ iddia ediliyorsa ölçüm hesaplanmış
stili gören yoldan yapılır: `textContent` CSS'i hiç görmez, yani `display: none`
bir adı erişilebilirlik ağacından silse de "adı var" diyen bir iddia yeşil kalır.
2026-09-12'de şeridin feda sırası yazılırken tam bu oldu ve ölçüm `innerText`'e
çevrildi.

### 74 · Bir düğmenin adı bir sekmenin adını içeriyorsa da süit kırılır
Klasör uyarısına `Ayarlar → Veri` adında bir düğme kondu ve `name: 'Ayarlar'`
sorgusuna da cevap verdi. Aynı gün bir `.panel` `{ hasText: 'Bu program' }` ile
arandı ve komşu panelin cümlesi "bu program için" dediği için o bulundu, yani bir panel metniyle değil
başlığıyla kapsanır (`has: getByRole('heading')`). Bu
yüzden "Ayarlar"ın çekimleri (`ayarlarına`, `Ayarlar →`) düğme adlarında
kullanılmıyor.

### 104 · `<Activity mode="hidden">` sekmeyi DOM'da bırakır
Program React'in `<Activity>`'sine sarıldı, böylece ızgara geri gelirken
yeniden kurulmuyor, ve bu yedi testi kırmızıya döndürdü: `.empty-screen` iki öğe
buluyordu (Çıktı'nınki ve gizli Program'ınki), `getByLabel('Sırala')` havuzun
`aria-label="Havuz sıralaması"`'nı da buluyordu. Karşı önlem
`e2e/helpers.ts`'teki `onScreen()`. Gerçek kullanıcı etkilenmiyor, çünkü
`<Activity>` gizli dalı erişilebilirlik ağacından da çıkarıyor.

---

## Çeviri ve metin

**Kural.** Kullanıcıya görünen metin bir karakter değil bir rol, toplu
değiştirme ve tarama o rolü hedefler. Anahtar Türkçe cümlenin kendisi olduğu için
bir doğruluk Türkçe ekranda tanım gereği sağlanır, onu ölçen yer öteki
dillerdir.

### 12 · `Cuma` ve `Cumartesi` ikisi de `slice(0,3)` ile "Cum" olur
Gün kısaltmaları ilk üç harften değil `shortDay()` tablosundan gelir (`Cmt`,
`Pzr`).

### 80 · Karakter üstünden yapılan toplu değiştirme yorumları da bulur
`constraints.test.ts`'te ` — ` yerine ` · ` koyan bir değiştirme İngilizce
yorumları da değiştirdi, hiçbir şeyi kırmadan ve ancak `git diff` okununca görülerek. Karar bir teste taşındı:
`metin.spec.ts` kaynağa değil `document.body.innerText`'e bakar.

### 87 · Ölü anahtar tarayıcısı yorumlara da bakar
`i18n.test.ts` anahtarları bütün `src/`'nin ham metninde arıyor. `Kurulum → Okul`
ve `Yazdır → Çıktı` sonrasında eski kelimeler yorumlarda durduğu için
`'Kurulum': 'Setup'` ölü olduğu hâlde canlı sayıldı, mutasyonla ölçüldü. Bir
arayüz metnini yeniden adlandıran `lang/*.ts`'i elle düzeltir.

### 89 · Bir süit çevrilmemiş metni göremez
`t('Öğretmenler')` Türkçede `'Öğretmenler'` döndürür ve süit Playwright
ayarlarının `locale`'iyle Türkçeye sabitli. Sözlük bittiğinde süitin tamamı
yeşildi ve İngilizce ekranda on dört yerde Türkçe duruyordu. Bulan iki şey oldu: İngilizce sayfanın gövdesinde
Türkçe harf arayan bir tarama, ve en uzun dilde (Almanca) ekran görüntülerine
bakmak. Kaynakta görülebilen yarısını artık `i18n.test.ts` tutar: sözlükte eksik bir
`t()` cümlesi ve JSX'e `t()` dışında yazılmış Türkçe harfli bir metin.

### 90 · Bir sayı yuvaya girerse çoğullanamaz
Listelerin sayacı `'{toplam} {ne}'` idi ve Almancada `8 Raum` yazıyordu. Sayı
çevrilen anahtarın içine alındı (`countKey='{n} derslik'`).

### 143 · Türkçe metin anahtarsa, aynı yazılan iki anlam tek çeviriye düşer
Kimya'nın kısaltması `Kim`, Müsaitlik şeridinin "Kim" (kim?) etiketiyle aynı anahtardı.
Sözlükte o anahtarın tek bir değeri olabildiği için Kimya dört dilde "Who", "Wer",
"Quién", "Qui" okundu (DENETIM DK12). Kısa ve veriye yakın metinler (kısaltmalar) bu
çakışmanın asıl adayı: `Tar`, `Din`, `Fen`, `Sal`, `Cum` da birer kelime. Çare onları
sözlükten çıkarmak: yerleşik kısaltmalar `lang/kisaltmalar.ts`'teki kendi tablosundan
okunur. `i18n.test.ts` Kimya'nın "Who" olmadığını ve tablonun dört dilde tam olduğunu ölçer.

### 156 · Ölü anahtar tarayıcısı sözlüklerin kendisini de okuyordu
`i18n.test.ts` `src/`'ten `src/leaf/lang/`'e taşınınca kaynak taraması
`'../../**/*.{ts,tsx}'` oldu ve sözlükler artık `./en.ts` diye geliyordu; dışarıda
bırakan süzgeç hâlâ `./lang/` arıyordu. Her anahtar kendi sözlüğünde bulunduğu için
test aylarca bedava yeşildi, yalnız sözlükte kaçışla yazılan bir anahtar (`\"`)
yakalanıyordu. SD3'ün yeniden adlandırması üç ölü anahtar buldurdu. Süzgeç artık
`/^\.\/(en|de|es|fr)\.ts$/`; dosya taşınırsa glob anahtarlarının biçimine bakılır.

---

## Test hijyeni ve bedava yeşil

**Kural.** Yeşil bir süit, testin ölçmesi gereken şeyi ölçtüğünü göstermez. Bir
testin gerçekten bir şey ölçtüğü mutasyonla sınanır: kural bilerek bozulur ve
test kırmızıya dönmelidir. Mutasyondan önce dosya bir kopyaya alınır ve geri
alma o kopyadan yapılır, çünkü `git checkout -- dosya` o dosyadaki commit'lenmemiş
bütün işi siler. Bir derlemenin çıktısı susturuluyorsa çıkış kodu okunur, yoksa
testler bir önceki `dist/`'i ölçer. Bir test yardımcısı önkoşulunu bulamıyorsa
fırlatır. Genel hatırlatmalar: `Number('')` ve `Number(null)` sıfırdır ve bir
normalize fonksiyonunun testi her çağıranın verdiği tipi dener. `toHaveProperty`
noktayı yol ayracı okur, nokta taşıyan bir anahtarın varlığı `Object.keys` ile
sorulur. Bir JSX yorumu `{cond && (` ile öğenin arasına konamaz.

### 23 · Testi yargılayan denetçinin kendisi test edilir
`illegalBlocks()` her zaman `[]` döndürseydi çözücü matrisi ve E2E dünya testleri
bedavaya yeşil geçerdi. `worlds.test.ts` ona bilerek bozuk ızgaralar verir. Her
dünya testinde bir koruma var: kaydedilen yerleşim sayısı girişten büyük olmalı,
yoksa iddialar dizimden önceki ızgarayı yargılıyor olabilir.

### 24 · localStorage kaydı 400 ms gecikmeli ve "sonrasını oku" öncesini okur
Sayfanın yüklenmesi de kendi kaydını 400 ms sonra yazar, "önceki değer" o
yazımdan önce alındıysa beklenen değişiklik yüklemenin kendisi olur. Çare
`settledText()`: tıklamadan önce sayfanın gerçekten bir şey yazmış olmasını
beklemek.

### 25 · `--update-snapshots` tek başına yalnız kırmızı referansları yeniler
Eşiğin yuttuğu gerçek bir düzen değişikliği referansı sessizce eski bırakır,
hepsi için `--update-snapshots=all`. Eşik `maxDiffPixelRatio` idi. Görsel regresyon katmanı 2026-08-26'da
kaldırıldı, bu not bir referans katmanı yeniden kurulursa geçerli.

### 51 · `settledText()`'in ölçütü "bir şey yazıldı"dır ve boş durum da bir şeydir
`openWithSample` ızgarayı bekliyordu ama depoyu değil, arada depodaki en yeni
kayıt sayfanın boş yazımıydı. Çare yardımcıda: örnekten sonra depoda okulun
adını beklemek. Aynı hata `loadWorld`'de de duruyordu: `savedState` ilk değişiklik olarak dünyanın
yüklenmesini görüyordu ve 20 dünya testi dizimden önceki ızgarayı yargılıyordu, tuzak 23'ün koruması yakaladı. Bir tuzak
bir yerde kapatılınca aynı deseni kullanan her yer aranır.

### 59 · Görüntü alırken ya da boyanmış bir değeri okurken hareket bitmiş olmalı
`npm run ekran` solmanın ortasını yakaladı ve `dark-12-ayarlar-gorunum.png` boş çıktı. Sekme
geçişi paneli `translateY(var(--slide))` ile 7 px aşağıdan soluyor, erken okunan `getBoundingClientRect` rayın
kaydığını söylüyordu. Çare `document.getAnimations()` bitene kadar beklemek,
sabit bir `waitForTimeout` değil, çünkü süre bir ayar. Genişletilmiş hâli tuzak 99.

### 67 · Structured clone fonksiyon klonlayamaz
`klasor.spec.ts`'in `getFileHandle`, `keys()` ve `removeEntry`'yi düz bir nesneye koyan
sahte tutamağı IndexedDB'ye hiç giremezdi,
yani "klasör yeniden açılınca hatırlanıyor" testi imkânsız bir şeyi ölçüyordu.
Çare sahteyi küçültmek: gerçek bir `FileSystemDirectoryHandle` (OPFS, `navigator.storage.getDirectory()`) alınır ve
yalnız sürülemeyen `showDirectoryPicker` sahtelenir. İzin kapısı prototipe
yamanır, çünkü örneğe konan bir alan onu klonlanamaz yapardı.

### 68 · `addInitScript` her yüklemede koşar
İzin testi `localStorage['__izin']`'i `prompt` yapıp sayfayı yeniliyordu, init
betiği her yüklemede onu `granted`'a geri yazıyordu. Bir init betiği durumu
tohumlar, dayatmaz. `file://` altında depoya dokunan bir init betiğinin bedeli tuzak 108.

### 79 · Bir devriyenin maliyeti zaman aşımlarının toplamıdır
İlk `npm run patrol` üç dakikada hiçbir sekmeye uğramadan düştü, çünkü gezinme
başarısız tıklamayı `.catch()` ile yutuyordu ve her biri varsayılan 5 saniyeye mal oluyordu. Karşı önlemler kısa
tıklama ve `expect` süresi ve bir duvar saati bütçesi. `window.print()` kendisini
çağıran tıklamayı bloklar, devriyede boşa alınır.

### 83 · Hiçbir komutun okumadığı bir katılık katılık değildir
`tsconfig.json`'ın `include`'u `["src", "vite.config.ts"]` idi, `e2e/` ve config'ler hiçbir `tsc`
koşusunda yoktu. `npm run kontrol` yeşilken editörde 48 sorun duruyordu,
`@types/node` kurulu değildi ve her `node:fs`, `node:path` ve `Buffer` çözümsüzdü, ve `patrol.spec.ts` dışa aktarılmamış bir `Page`
tipi yüzünden tip güvencesiz koşuyordu. Çare `tsconfig.tools.json` (src dışındaki her şey, `types: ["node"]`, aynı `strict`),
`e2e/tsconfig.json` ve `npm run tipler`. `types`'ı ayrı tutmak bir bileşenin
`process`'e uzanmasını engeller.

### 84 · Ölçülen her şey "oradayım", ekran "değilim" diyorsa haklı olan ekrandır
Havuz destesinin rozeti DOM'da vardı, kutusu, görünürlüğü ve
`elementsFromPoint` sonucu doğruydu, ama statik üst kart konumlanmış kopyaların
altında boyanıyordu. İki ders kalıcı. `locator.screenshot()` öğeyi görünür alana
kaydırır ve önceki `getBoundingClientRect` ile uyuşmaz, sabit gerçek kırpmasız
tam ekran görüntüsünden gelir. Susturulmuş bir `npm run build` kırıldığı hâlde
test eski `dist/`'i ölçüp yeşil geçti.

### 92 · Bir yardımcının sessiz dönüşü zaman aşımı olarak görünür
`revealRibbon` `.main`'i bulamayınca `return` ediyordu, şerit katlı kalıyor ve
iddia beş saniye sonra düşüyordu. Bu bir tur boyunca "yük altında kararsız"
diye kayda geçti, yani bir kod kusuru ortam özelliği sanıldı. Yardımcı artık
fırlatıyor, ve çıplak `page.reload()`'dan sonra ekranı okuyan testler `open()`'ın
bekleyişlerini yapıyor.

### 99 · Geçiş sürerken okunan boyanmış değer inandırıcı bir yalandır
Raptiyenin "hover olmadan görünür" testi `getComputedStyle(...).opacity > 0.25` diyordu ve `opacity: 0` mutasyonuyla yeşil geçti.
İki sebep vardı: `dragAndDrop` imleci hücrede bıraktığı için `td:hover > .card-pin` kuralı
raptiyeyi açıyordu, ve imleç çekilince bile geçiş sürerken okunan opaklık
0,64'tü. Boyanmış bir değeri (opaklık, renk, dönüşüm) okuyan her ölçüm önce
hareketin bitmesini bekler: `settledMotion()` `e2e/helpers.ts`'te.

### 108 · `file://` altında belge başında depoya dokunan bir betik sonraki yenilemeyi bayat başlatır
Süitin paralel koşuda "kararsız" yedi testi aynı şeyden düşüyordu. `kapan.ts` dili her
testte `addInitScript` ile tohumluyordu, ve Chromium `file://` kökeninde belgenin en
başında localStorage'a dokunulunca (yalnız okumak da yetiyor) bir sonraki belgeyi zaman
zaman bir önceki turun deposuyla ya da boş bir depoyla başlatıyor. Beklemek çözmüyor,
http'de olmuyor, aynı yazım 50 ms sonra yapılınca olmuyor. Dört işçide tohumlu 142 bayat
okuma, tohumsuz 720 yenilemede 0. Çare depoya dokunmamak: dil Playwright ayarlarında
`locale` ile sabit. `file://` üzerinde koşan bir testin başlangıç betiği localStorage'a
dokunmaz. `context.storageState()` `file://` kökenini döndürmez, bu kökende depo sayfanın
içinden okunur. Ölçümler TESTFINDINGS'in 2026-09-11 kaydında.
Sınırın nerede olduğu 2026-09-12'de ölçüldü ve tetikleyici belgenin **öncesi**: `<head>` içinde
ayrıştırılırken koşan klasik bir betik depoyu okuduğu hâlde 400 yenilemede bir kez bile bayat
açılış üretmedi, aynı koşuda `addInitScript` ile kurulan tohum 200 yenilemede 9 bayat okuma ve 4
kalıcı kayıp verdi. Yani ürünün `<head>`'inde depo okumak bu tuzağa girmiyor, belge başına betik
enjekte etmek giriyor.
2026-10-10'da init betiği olmadan da bir kez görüldü (CI 38085275289, `kurulum.spec.ts:716`;
yenileme son yazımdan ~130 ms sonra): tetikleyici yalnız enjekte betik değil. Bu makinede 1 230
denemede, runner'da 400 denemede yeniden üretilemedi; sıklığı CI'da ~1/76 koşu. Ürün artık
açılışta boş okunan planı, anahtarı doluysa üstüne yazmıyor (TODO B7.30). Testte hata
enjeksiyonu yalnız okuma yolunu sarar (`Storage.prototype.getItem`), depoya dokunmaz.

### 109 · Vitest bir stil sayfasını `?raw` ile de boş dize olarak verir
Hareket tercihinin tabanı (tuzak 58) `styles.css`'teki sıraya dayanıyor ve bir birim
testi o sırayı kaynaktan okuyacaktı. `import styles from './styles.css?raw'` de
`import.meta.glob(..., { query: '?raw' })` de uzunluğu 0 olan bir dize verdi, çünkü
Vitest `test.css.include`'da adı geçmeyen her CSS dosyasını boşaltıyor, ham okuma
dahil. Test ilk koşuda kırmızıydı, ama iddiası yalnız bir `not.toMatch` olsaydı
bedavaya yeşil geçerdi. Çare `vite.config.ts`'te `css: { include: [/src\/styles\.css/] }`
ve testin başında okunan metnin boyunu soran bir koruma. Okunan bir kaynağı
yargılayan her test önce okumanın boş olmadığını sorar.

### 111 · Joker uzantılı bir `?raw` glob'u ağaçtaki her ikiliyi belleğe gömer
Belge kapısı deponun dosya listesini `import.meta.glob` ile çıkaracaktı ve ilk
hâli `eager: true` ile `../src/**/*` diyordu. Vitest tek bir test koşmadan V8'in
yığın sınırında düştü, çünkü eager biçim eşleşen her dosyayı kaynağın içine
satır içi gömüyor ve bu ağaçta gömülü bir woff2, bir `.ico` ve bir klasör dolusu
ekran görüntüsü var. Çare biçimi değiştirmek: bir dosyanın var olup olmadığını
soran kapının içeriğe ihtiyacı yok, ve tembel glob'un anahtarları o sorunun tam
cevabı. `raw.d.ts` iki biçimi ayrı ayrı bildiriyor ve tembel olanın yanında
sebebi yazılı. Bir glob'un maliyeti eşleşen dosya sayısı değil, eşleşenlerin
toplam boyudur.

### 112 · `import.meta.glob` kendi dosyasını hiç görmez
`docs.test.ts`'in yol kapısı diskteki dosyaları bu glob'la çıkarıyor ve
CLAUDE.md'nin `src/docs.test.ts` diyen satırını bayat saydı: Vite glob'a çağıran
dosyanın kendisini koymuyor, yani kapı kendi adına kördü ve o satırı sonsuza
kadar kırmızı tutardı. Ölçüldü, varsayılmadı: aynı glob'dan `src/platform/dom/drag.ts` ve
`src/surum.test.ts` geliyor, `src/docs.test.ts` gelmiyor. Çare listeye kendi
adını eklemek, ve sebebini yanına yazmak. Bir dosyanın kendi ürettiği listede
kendisini araması boş dönebilir.

### 124 · "Çözülemez" beklentisi dünyanın değil çözücünün o günkü sınırını yazabilir
`parcalanmis-gunler` dünyası `solved: false` bekliyordu. Onarım aşaması onu
24/24 çözünce stres süiti kırmızıya döndü, ve kırmızı olan çözücü değil
beklentiydi: OR-Tools CP-SAT aynı dünyada 0,01 saniyede bir hafta buluyor.
Beklenti, o gün aramanın ulaşabildiğini dünyanın özelliği diye kaydetmişti ve
her iyileşmeyi hata gibi gösterecekti. Bir dünyanın çözülemez olduğu tam bir
çözücüyle kanıtlanmadan yazılmaz. Kanıt betiği depoda değil, yöntemi WORKLOG'un
2026-09-24 girdisinde.

### 127 · Bu makinenin WebKitGTK'sı WebDriver'ın girdi benzetimini desteklemiyor
Gerçek exe `tauri-driver` ile açıldı; sayfa, betik, ekran görüntüsü ve pencere
çalıştı. Ama her tıklama, tuş ve işaretçi eylemi `unsupported operation` döndü.
XWayland'a geçmek (`GDK_BACKEND=x11`) değiştirmedi. WebKit'in kendi MiniBrowser'ı
da aynı cevabı verdi, yani sorun Tauri'de değil sistemin WebKitGTK'sında (2.52.5,
Fedora 44). Çare girdiyi sayfanın içinde olay olarak üretmek
(`scripts/webdriver.mjs`). Bedeli yazılı: bu süit gerçek bir fareye verilen
cevabı değil, gerçek programın sayfasını, köprüsünü ve diskini ölçer. WebKitGTK
güncellenince önce yerel girdi yeniden denenir.

### 128 · `el.click()` ızgarada klavye sayılır
Programmatik bir `click()` `detail: 0` taşır. `Grid.tsx` kartın tıklamasında
`detail === 0`'ı Enter ya da Space diye okur. 2026-09-26'dan beri bu kartın menüsünü
açıyor, o tarihe kadar kartı havuza geri gönderiyordu, çünkü
klavyeden kaldırma yolu oydu. Sürücünün ilk hâli tıklamayı böyle üretiyordu, yani
"karta tıkla" bir kartı ızgaradan silecekti. Sürücünün tıklaması
`new MouseEvent('click', { detail: 1 })`, bir farenin göndereceği gibi.

---

### 120 · Yanlış yere düşen bir mutasyon yeşil cevap verir, ve o cevap kanıt sanılır
Bu depoda bir testin gerçekten ölçtüğü mutasyonla kanıtlanıyor, yani kanıtın
kendisi de yanılabilir. `e2e/exe.spec.ts`'in tarih iddiası sınanırken tohumdaki
`date: '2026-09-02'` dizesi değiştirildi ve test yeşil kaldı, yani iddia bedava
yeşil göründü. Değildi: o dize dosyada iki kez geçiyor ve değiştirilen ilki,
başka bir testin tohumuydu. Sınanan testin tohumuna hiç dokunulmamıştı. Doğru
satır hedeflenince iki mutasyon da kırmızıya döndü. Ders şu: **bir mutasyonun
yeşil kalması ancak mutasyonun ölçülen yere düştüğü gösterilebiliyorsa bir şey
söyler.** Ucuz iki koruma var ve ikisi de bu turda işe yaradı: değiştirilen
dizenin dosyada kaç kez geçtiğini saymak (bir kez geçmiyorsa hedef belirsizdir),
ve mutasyonun kırmızıya döndürmesi BEKLENEN bir eşini birlikte koşturmak. İkincisi
kalibrasyondur: hiçbir mutasyonun kırmızıya dönmediği bir turda kanıtlanan şey
testin zayıflığı değil, mutasyonun hiç uygulanmamış olmasıdır.

2026-10-08'de iki örnek daha çıktı, ikisinde de dize doğru yerdeydi ama ölçülen şeye
varmadı. Kaynağa eklenen `void import.meta.url;` küçültücüde silindi ve derlenmiş
dosyayı ölçen iki E2E testi yeşil kaldı: `dist/index.html`'de `import.meta` hiç
geçmiyordu. Çözücünün `blocker()`'a verdiği durumdan ilişkiler silindi ve değişmez
yeşil kaldı: `blocker()` ilişkiyi durumdan değil indeksten okuyor. Üçüncü bir koruma
bu yüzden: **mutasyonun, testin okuduğu nesnede göründüğü sorulur.** Derlenmiş dosyayı
ölçen bir test için mutasyon `dist`'te aranır, bir fonksiyonu ölçen test için o
fonksiyonun bilgiyi gerçekte nereden okuduğuna bakılır. Kayıtlar TESTFINDINGS'te.

### 129 · Bir güvenceyi sınayan dünya, onun ikinci yolunu da kapatmalı
Öneri aramasının SAT modelinden "sınıfın kapalı saatinde başlayamaz" satırı
kaldırıldı ve yeni test yeşil kaldı. Mutasyon doğru yere düşmüştü (tuzak 120'nin
iki koruması da uygulandı), ama test dünyasındaki sınıf tam doluydu. Tam dolu bir
sınıfta model "her açık saat dolar" cümlesini de kuruyor, ve o cümle kapalı saati
ikinci bir yoldan dışarıda bırakıyordu. Dünyaya bir boş saat eklenince aynı
mutasyon kırmızıya döndü. Ders şu: **bir kuralın testi, o kuralın tek başına
tuttuğu bir dünyada kurulur.** Sonucu başka bir kısıtın da zorladığı bir dünyada
test kuralı değil ikisinin birleşimini ölçer. İki yolun ikisini de kapatan
mutasyon (model ve denetçi birlikte) ilk dünyada da kırmızıydı. Asıl yakalanması
gereken, yalnız birini kapatan mutasyon. Test `src/pure/relax/relax.test.ts`'te,
"sınıfın kapalı saati en ucuz çare olsa da önerilmiyor".

### 131 · Playwright her koşuda `test-results/`'u boşaltır, içinde yaşayan bir oturumla birlikte
Gerçek exe'nin sürücüsü açık oturumun kaydını ve sahte ev dizinini
`test-results/exe-surucu/` altında tutuyordu. Tur ortasında koşulan bir Playwright
süiti klasörü boşalttı, ve kayıtla birlikte o güne kadarki veri de gitti. Program ise
sahipsiz çalışmaya devam etti, portu ve ikiliyi tuttu, ve bir sonraki derleme
`ETXTBSY` ile düştü. Sürücünün yeri artık `scratch/exe-surucu/`, git'in de koşucuların
da dokunmadığı bir klasör. Aynı turda iki kapanış da sağlamlaştı. Çökmüş bir
sayfanın oturumunu kapatmak hata fırlatıyordu ve süreç grubunu öldüren satıra
hiç gelinmiyordu; artık hata yutuluyor ve süreçler her durumda öldürülüyor.
`exe-linux.mjs` de kopyalamadan önce eski ikiliyi siliyor.
Aynısı Stryker'ın kum havuzunda tekrarladı (2026-10-09): `test-results/mutasyon/tmp`
altındaydı, kuru koşu sürerken başlatılan bir E2E onu sildi ve koşu `ENOENT (chdir)`
ile düştü. Kum havuzu artık `scratch/mutasyon-tmp`'de; rapor `test-results/mutasyon/`'da
kalıyor, çünkü o koşunun sonunda yazılıyor.

### 132 · Sahte ev gerçek evin eksik bir kopyasıysa, program eksiği gerçek sanar
Sahte evin `user-dirs.dirs` dosyası yalnız `XDG_DOCUMENTS_DIR`'ı söylüyordu.
"Dosyaya kaydet" WebKitGTK'ya bir indirme verdi, WebKitGTK İndirilenler klasörü
bulamadı ve dosyayı programın çalışma dizinine yazdı, yani deponun köküne. Sayfa
bu sırada "İndirilenler klasörüne bakın" diyordu. Gerçek bir masaüstünde
İndirilenler tanımlı, yani kusur ürünün değil sahte evin. Sahte ev artık
`Downloads`'u da kuruyor, sürücü sahte evin içinde başlıyor, ve bir test dosyanın
`Downloads`'a düştüğünü, depoya düşmediğini ölçüyor. Kural: bir kum havuzu ürünün
dokunduğu her klasörü gerçek makinedeki gibi kurar. Bir eksik ürünün hatası gibi
görünür.

### 133 · WebDriver oturumunda GTK'nın dosya seçicisi açılmaz, ve bu ürün kusuru değildir
Gerçek exe turunda "Dosyadan aç"a hem sayfa içinden hem kullanıcının kendi
faresiyle basıldı ve hiçbir pencere açılmadı. Aynı ikili sürücüsüz, düz bir
program gibi açılınca aynı tıklama GTK'nın dosya seçme penceresini açtı. WebDriver
ile açılan bir WebKitGTK oturumu dosya seçiciyi otomasyona verir, çünkü WebDriver
dosya yüklemeyi o yoldan yapar. Ders şu: sürücüyle görülen bir "açılmıyor", önce
sürücüsüz bir açılışta denenir. Süit dosyayı girdiye sayfanın içinden veriyor ve
okuma yolunu ölçüyor; seçici penceresinin kendisini ölçmüyor.

### 144 · Bir sayfadan çıkarken giden istek `context.route`'u atlar
Roboders'i salt okunur gezecek korumanın ilk hâli yalnız ağ katmanıydı:
`context.route` GET ve HEAD dışındaki her isteği durduruyordu. Yerel bir deneme
sunucusuna karşı koşan test ilk koşuda kırmızı verdi: sayfa `pagehide` sırasında
`keepalive` ile gönderdiği POST'u sunucuya ulaştırdı. Ölçülünce delik daha
genişti. Başka bir sayfaya gitmek ya da bir bağlantıya tıklamak `pagehide`,
`visibilitychange`, `onunload` ve öznitelik olarak yazılmış `onpagehide`
dinleyicilerinin keepalive isteklerini ve `sendBeacon`'larını, bir `srcdoc`
çerçevesininkini ve boş bir çerçevenin temiz `fetch`'ininkini sunucuya ulaştırdı.
`page.close()` da öyle. `context.close()` ve `browser.close()` hiçbir şey
ulaştırmadı. Bir router'ın gördüğü şey sayfanın yaşarken gönderdiği istek, ve
sayfadan çıkış her bağlantı tıklamasında oluyor. Çare sayfanın içinde:
`scripts/roboders/koruma.mjs`'in `sayfaKorumasi()`'nı her çerçevede sayfanın
kendi betiklerinden önce koşan bir init betiği olarak kuruyor. Bu betik yazan
`fetch`'i ve XHR'ı reddediyor, `sendBeacon`'ı boşa çıkarıyor ve sayfanın çıkışı
dinlemesine izin vermiyor. Tur bir sayfayı değil tarayıcıyı kapatarak bitiyor.
`e2e/roboders-koruma.spec.ts` üç çıkışı da sınıyor, ve init betiği kaldırılınca
dördü kırmızıya dönüyor. Kural: bir isteği durduran bir koruma, sayfanın yaşarken
değil giderken gönderdiğini de sunucunun sayacıyla ölçer.

### 145 · MCP tarayıcısı görünür bir pencere açar ve Roboders korumasından geçmez
`.mcp.json`'daki iki tarayıcı sunucusu (`@playwright/mcp --browser chromium` ve
`chrome-devtools-mcp`) `--headless` olmadan kurulu: açıldıklarında ekranda bir Chromium
penceresi belirir, kullanıcı başka bir iş yaparken önüne çıkar. İkisi de
`scripts/roboders/koruma.mjs`'in hiçbir katmanından geçmez: onlarla Roboders'te bir
düğmeye basmak, bir forma yazmak ya da bir POST göndermek serbesttir, ve tuzak 144'ün
deliği orada hiç kapanmadı. Tur 0'da yazılırken fark edildi, Roboders'e o yoldan
gidilmedi. Kural: Roboders'e yalnız `scripts/roboders/` betikleriyle gidilir, MCP
tarayıcısı Roboders'in adresine açılmaz. Görünür pencere açacak bir iş (R6'nın
canlı yarısı, MCP tarayıcısı) kullanıcıya önceden söylenir.

### 147 · Stryker `x!++`'yı ayrıştıramaz, ve mutasyon iki hafta sessizce koşmadı
Stryker'ın enstrümantasyonu mutasyona uğrattığı her `++`/`--`'yı Babel ile yeniden
kurar, Babel de işlenen olarak bir non-null iddiasını (`x!`) reddeder: tek bir
`weight[index]!++` bütün koşuyu başlamadan düşürür. 2026-09-12'de `classOnDay[g]!++`
ile bir kez görülmüştü, 2026-09-24'te (`8794c95`) `solver.ts`'e yenisi girdi ve
mutasyon 2026-10-09'a kadar hiç koşmadı; 2.2.0 mutasyonsuz çıktı. Kimse fark etmedi,
çünkü mutasyon yalnız elle ya da haftada bir koşuyor. Aynı commit ikinci bir engel de
getirmişti: enstrümante kodda 5 s'yi aşan bir test, ve onun arkasında üçüncüsü, 5
dakikayı aşan ilk koşu. Her biri ancak öncekisi kalkınca göründü. Kural: **`x!++` ve
`x!--` yazılmaz, `x = x! + 1` yazılır**, ve bunu `eslint.config.js`'teki
`no-restricted-syntax` kuralı CI'ın `denetim` işinde yakalıyor (mutasyonla kanıtlı:
satır geri konunca lint kırmızı). `x! += 1` serbest, Babel onu kabul ediyor. Bir aracın
koşamaması bir bulgudur: bir mutasyon koşusunun "düştü" sonucu "hiç koşmadı" diye okunur.

### 148 · Bir kapının atladığı şey, kapıya yeni bir şey yaslanınca ilk sorulur
TRAPS'ın başına çapalı bir grup listesi kondu ve çapaların bağlantı kapısı A7'de
denetlendiği varsayıldı. Bir çapayı bozan mutasyon A7'den yeşil geçti: A7 aynı dosyadaki
`#çapa` bağlantılarını hiç okumuyor (`href.startsWith('#')` atlanıyor). Kapı kendi işinde
doğruydu, varsayım yanlıştı. Çare önce listenin kendi iddiası oldu (A10), 2026-10-23'ten
beri A7 aynı dosyadaki çapayı da okuyor ve A10 kalktı; bozulan bir çapayla kırmızı. Kural: **yeni bir şeyi var olan
bir kapıya emanet etmeden önce o kapının onu gerçekten okuduğu bir mutasyonla gösterilir.**

### 149 · Bir mutasyon kanıtında "kırmızı", testin koştuğu demek değil
Aynı gün iki kez sekiz mutasyonun sekizi de "kırmızı" çıktı ve hiçbiri bir şey
kanıtlamıyordu. Birincisinde toplu sarmalayıcı kendi argümanlarını test komutu diye
geçirdi, her koşu 127 ile döndü. İkincisinde kesilen bir oturumdan sonra iki test dosyası
boş kalmıştı, vitest her koşuda "test bulunamadı" ile düştü; tip, lint ve biçim boş
dosyayı temiz saymıştı. İkisinde de sıfırdan farklı çıkış kodu "test bu değişikliği
görüyor" diye okundu. Çare `scripts/mutasyon-kaniti.sh`'de: test önce değişmemiş kodda
koşar ve yeşil olmalıdır, ve 126, 127 ya da sinyal alan bir koşu kırmızı sayılmaz. İkisi
betiğin kendi koşularıyla gösterildi. Kural: **her mutasyon bu betikle yapılır, kendi
sarmalayıcısıyla değil** (TESTPLAN, "Test politikası").

### 151 · Kısıtlı PATH'le koşan bir kabuk testi, betiğe sızan dış komutu göremez
Linux başlatıcısının testi PATH'i yalnız sahte programlara kısıyordu, gerçek Chrome
bulunmasın diye. Başlatıcıya `mkdir -p "$ev/profil"` ekleyen mutasyon yeşil kaldı: `mkdir`
o PATH'te yok, `set -e`'siz betik "command not found"dan sonra devam etti, profil hiç
kurulmadı ve "profile dokunmuyor" iddiası bedava geçti. Aynı körlük her `rm` için de
geçerliydi. Çare `src/linuxKur.test.ts`'te: sahteler önde, `/usr/bin:/bin` arkada, ve
yalnız bir programın YOKLUĞUNU sınayan test sahtelerle tek başına koşar. Mutasyonla
gösterildi (TESTFINDINGS 2026-10-10). Kural: **bir kabuk testinin PATH'i, betiğin
yapmaması gereken şeyi yapabileceği kadar geniştir.**

### 164 · Bugünkü kodu eski diye numaralamak, eski kodu sınamak değildir
Okunarak bulundu 2026-11-16. `guncelleme-windows.yml`'in "eski" kopyası bu commit'in kodu,
0.0.1 diye derlenmiş: güncelleme yolu yeşildi ama sahadaki 2.2.0'ın `karar`'ı, `verify`'ı ve
takası hiç koşmamıştı, kurulum yolu (bekleyici, Restart Manager, kaldırma) da hiç, ve hiçbir iş
`ortools.dll`'i Windows'ta yüklemiyordu (`MOZAIK_ORTOOLS` yokken küçük model testi erken
dönüyor). Tuzak 161 tam bu boşlukta kaldı. Karşı önlem: aynı iş akışı yayınlanmış v2.2.0'ı
(özeti sabit) kendi düğmeleriyle koşuyor; adresi derlenmiş olduğu için github.com runner'da
hosts ve makinenin güvendiği bir sertifikayla yerel sunucuya çevriliyor
(`scripts/guncelleme-220.mjs`). `kurulum-windows.yml` kurulumu kurup kaldırıyor ve CP-SAT'ı
kurulan DLL'lerle koşuyor; `npm run yayinla` ikisini de bekliyor.

### 170 · Izgara bir render önce çizilir, havuz sonra: tek seferlik okuma eskiyi okur
`program.spec.ts`'in "dağılım seçicisi bütün seçenekleri açıyor" testi CI'da iki ayrı
dalda "> 146, received 146" ile düştü, ikisi de arayüze dokunmuyordu, ve yeniden
koşunca geçti (2026-11-15, 43769965101 ve 43773651075). Havuz planı `useDeferredValue`
ile bir render geriden izliyor (`Program.tsx`): bir bırakmada ya
da dağılım değişince ızgara önce boyanıyor, havuz React'in kesebildiği sonraki render'da.
Test ızgaranın boşaldığını bekledi, sonra havuzun saatini bir kez okudu; yüklü bir
makinede havuz henüz eski toplamı gösteriyordu. Aynı pencere `dragAndDrop()`'un hemen
ardında da açıktı, "önce" değeri bırakılan kartı hâlâ içerebiliyordu. Çare `e2e/helpers.ts`'te:
`poolHours()` havuzun saatini yığın boyuyla birlikte sayıyor (aynı kartlar tek bir
`.pool-card` olarak çiziliyor, `data-count` kaç tane olduğunu söylüyor), `dragAndDrop()`
havuz kartı bırakana kadar dönmüyor, ve test sonrasını `expect.poll` ile bekliyor.
İşlemci 8 kat yavaşlatılınca eski hâli düşüyor, yenisi geçiyor (WORKLOG 2026-11-16).
Aynı testin ikinci düşüşü yüklü makinede 30 s'lik test sınırıydı: `dragAndDrop()`
satırın görünen her hücresine fareyi götürüp 40 ms bekliyordu, CI'da test 11-13 s
sürüyordu. Sürükleme satırın cevabını başta bir kez boyuyor (`can-ok`), yardımcı artık
yalnız o hücreleri deniyor ve sabit beklemenin yerine vurgunun boyanmasını bekliyor.
Öğretmenler listesinin sıralaması da aynı ertelemeyle geliyor (`Teachers.tsx`):
`liste.spec.ts`'in sıralama testi seçimden hemen sonra okuyup eski sırayı buldu (CI'da
bir kez, yerelde tam süitte bir kez); iddiaları artık `toPass` ile yeniden deneniyor.
Kural: **bir ekranın ertelenmiş parçası, başka bir parçanın değiştiğini gördükten sonra
da tek seferde okunmaz, kendi değeri beklenir.**

## Ölçüm disiplini

**Kural.** Bir platform ya da performans iddiası ölçülerek yazılır, hele bir turun
gerekçesiyse. Bir ölçüm bir tarihtir, dayandığı mekanizma değişince yeniden
alınır. Ölçüm aletinin kendisi de sorgulanır. Bir şikayetten yazılan plan bir
sebep adlandırıyorsa turun ilk işi o sebebi ölçmektir.

### 42 · Bir ölçüm altındaki mekanizma değişince sessizce yalan olur
"Sığdır havuzu kapatır" kuralı 174 px'lik gerçek bir ölçüme dayanıyordu.
`.grid-wrap` bir container olup hücre `100cqw`'den hesaplanınca taşma 0 px oldu,
ama kural ölçüm gerekçesiyle belgede durdu ve kimse yeniden ölçmedi. Bir ölçüme
dayanan kuralın yanına neyin ölçüldüğü yazılır.

### 65 · Güvenli bağlam ile gerçek köken aynı şey değildir
Bir turun gerekçesi "`file://` güvenli bağlam değildir, orada Dosya Sistemi
Erişimi API'si yoktur" diye dört dosyaya yazıldı. Chromium'da ikisi de yanlış,
`file://`'ın eksiği bir köken:

```
isSecureContext                    true
showDirectoryPicker                function
navigator.serviceWorker.register   TypeError
navigator.storage.getDirectory     SecurityError
location.origin                    "file://"   (makinedeki her yerel sayfayla ortak)
```

Yakalayan bir ekran görüntüsüydü: "API yok" durumunun resminde "Klasör seç…"
düğmesi çıktı. Özellik `in window` ile tespit edilir, teslim yoluna göre
varsayılmaz, ve düzeltme bir test olur (`temel.spec.ts` 75).

### 81 · Bir rengi ölçmeden önce hangi uzayda yazıldığına bakılır
"Açık temada şerit az görünüyor" şikayeti ölçüldü ve doğrulandı sanıldı, tablo
tamamen yanlıştı: `contrast()` `rgb()` ayrıştırıyordu, boya
`color-mix(in oklab, …)` idi, Chromium `oklab(0.899 …)` döndürüyordu ve zemin iki
temada da siyah okundu. Renk 1×1 bir canvas'a boyanıp `getImageData` ile okununca tablo tersine döndü. Modern renk
sözdizimi (`oklab`, `oklch`, `color-mix`, `color()`) `getComputedStyle`'dan o hâliyle çıkar, sayıya çeviren her yol önce
sRGB'ye getirir.

### 101 · Bir şikayetten yazılmış plan bir sebep adlandırır ve o sebep ilk ölçülecek şeydir
Görev çubuğu simgesi için üç tur harcandı, her plan başka bir sebep adlandırdı
ve sonuncusu ("`bundle.icon` `--no-bundle` ile ikonu gömmüyor olabilir") bir iş listesine
dönüşmüştü. Yayınlanmış ikiliye bakmak on dakika sürdü: dokuz boyun dokuzu da
gömülüydü, ve aynı ölçüm "VERSIONINFO yok" maddesini de çürüttü. Kalan gerçek
sebep (24 px'te altı çubuğun araları 0,56 cihaz pikseli) ancak iki teori kalkınca
göründü. Ölçüm bir kapıya dönüştü: `scripts/exe-ikon.mjs`, `surum.yml`'in `exe`
işi.

### 113 · `dist/index.html`'in sha256'sı commit değişince kendiliğinden değişir
Taşıma turunun kuralı "taşımak çıktıyı değiştirmemeli" ve ölçüsü çıktının
sha256'sı. İkinci taşımadan sonra sha başka çıktı ve bir an "taşımadan fazlası
oldu" diye okundu. Sebep taşıma değildi: `scripts/surum.mjs` `git rev-parse
--short HEAD`'i `__SURUM__`'ün içine basıyor ve o dize demete giriyor, yani her
yeni commit çıktının baytlarını değiştiriyor. Ölçüm HEAD sabitken tekrarlandı
(değişiklikler zulaya alındı, aynı ağaç yeniden derlendi): iki sha aynı çıktı.
Bir çıktı karşılaştırması yalnız aynı HEAD üstünde anlamlıdır.

### 114 · Bir dosyayı bölmek çıktının baytlarını değiştirir, taşımak değiştirmez
Taşıma turunun ölçütü "sha256 değişmesin"di ve dört taşımada tuttu. Bölmede
tutmadı ve tutmaması doğru: demetleyici modülleri yeni sıraya göre yazıyor ve
kısa adları yeniden dağıtıyor, yani aynı davranış başka baytlar üretiyor. İlk
bölmede iki derleme aynı HEAD üstünde alınıp karşılaştırıldı, uzunluk birebir
aynı ve fark tek bir dokuz kilobaytlık bölgedeydi. Bir bölmenin ölçütü sha256
değil, çıktının BOYU ile süitin kendisi. Boy da değişebilir: altı modüllük
bölme dikişin tutkalı kadar büyüdü (`583eae6`, yüz on dokuz bayt).

### 115 · Bir kural kümesi adına bakılarak alınırsa gelen şey bir gürültü duvarıdır
Tip farkında ESLint kurulurken `strictTypeChecked`'ın kaç bulgu vereceği yüz ile
dört yüz arasında tahmin edildi, ölçüm 1228 çıktı. Şaşmanın kendisi bir bulgu: bir
kural kümesinin adı neyi ölçtüğünü söylemez, ve sayılmadan açılan bir küme bir kapı
değil bir gürültü duvarı kurar. Bulgular sayılmadı, sınıf sınıf okundu, dört kural
ayakta kaldı ve düşenlerin sebebi `eslint.config.js`'in başında tek tek yazılı. En
çok umulan kuralın hiçbir işe yaramadığı da ancak okununca görüldü:
`no-unnecessary-condition` mutasyon koşusunun "bu dal hiç çalışmıyor" dediği
mutantları bulacaktı, yirmi yedi bulgusunun hiçbiri o değildi, ikisi kuralın yanlış
pozitifi ve gerisi DOM'un etrafına bilerek konmuş korumaydı, yani kuralı açmak o
korumaları silmek olurdu. Bir aracın neyi bulacağı ölçülür, adından okunmaz. Ölçüm
WORKLOG'un 2026-09-12 tarihli araç turu girdisinde.

### 116 · Bir aracın otomatik düzeltmesi bir öneridir, derleyici hakemdir
`no-unnecessary-type-assertion`'ın `--fix`'i dört yerde derlemeyi kırdı ve kırdığı
her yerde haklı olan derleyiciydi: `element.closest?.(...) as HTMLElement | null`
biçiminde kural ile `tsc` çelişiyor, kural iddiayı gereksiz sayıyor ve derleyici
onsuz tipi daraltamıyor. İki kolay çıkışın ikisi de yanlıştı, kuralı susturmak
iddiayı denetimsiz bırakırdı ve düzeltmeyi olduğu gibi kabul etmek derlemeyi
kırardı. Çare aynı şeyi denetlenebilir yazmak oldu: `closest<HTMLElement>(...)`.
Tip argümanı iddianın söylediğini söyler ve onu derleyici denetler, oysa bir `as`
denetlenmez. Bir `--fix` koşusundan sonra `npm run tipler` koşulur, çünkü lint'i
yeşil bir ağaç derlenebilir bir ağaç demek değil.

### 118 · Kendi başlattığın arka plan işi de ölçüm penceresini bozar
Ölçüm turu kart halkasının bedelini ölçerken kendi E2E süitini arka planda
koşturuyordu ve düşen kareyi %60–72 gördü; aynı yama, aynı derleme, sessiz
pencerede %0–1,9 verdi. Aynı gün ikinci kez yaşandı: bir oturumun tip farkında
lint koşusu öteki oturumun kasma sayılarını iki katına çıkardı. Kural "başkası ölçerken bekle" değil, **koşan her
şey sayılır**: kendi başlattığın arka plan işi dahil, ve asıl tehlike orada:
başkasının yükünü fark edersin, kendininkini fark etmezsin. Ölçtüğün sayı senin
olmayan bir yük taşır ve bunu hiçbir şey söylemez. Sessizce düşen bir ölçüm
kırmızıya dönen bir testten beterdir, çünkü kendini bildirmez. İkinci yarısı ölçütte: tek yönlü bir koşu makinenin o anki yüküyle
karışır, A/B dönüşümlü koşulur, ve iz toplamı düşen kareden kararlıdır.

### 119 · Örnek okul kullanıcının şeklini taşımıyor, ve bir şikayet onun üstünde ölçülemez
Kullanıcının babası havuzda alttaki kartlara ulaşamadığını söyledi ve şikayet
örnek okulda ölçülecekti. Gerçek veri gelince ikisinin aynı şeyi göstermediği
görüldü: örnek okulda 367 blok 114 desteye düşüyor, desteler bir ile sekiz blok
arasında ve katmanlı çiziliyor; babanın okulunda 211 blok 205 desteye düşüyor,
199'u tek bloklu ve üç bloklu deste hiç yok. Yani şikayetin konusu sanılan şey
onun ekranında neredeyse hiç oluşmuyor. Aynı fark tepside de var: örnek okulda
76 kart katlamanın altında kalıyor ve sekiz öğretmen grubu sığıyor, babanın
verisinde 182 kart altta kalıyor ve tek bir grup sığıyor. Örnek veri bir duman
testidir, bir ölçüm zemini değil: onu üreten şey bir dağılım varsayımı, ve
kullanıcının şikayeti tam da o varsayımın tutmadığı yerden geliyor. **Bir
kullanıcı şikayeti kullanıcının kendi verisinde ölçülür**, ve gerçek veri yoksa
ölçümün adı "örnek okulda şunu gördüm" olur, "sebep bu" olmaz.

### 125 · "Aynı veriyi girdim" bir karşılaştırmanın önkoşulu değil, ölçülecek bir iddiası
Şikayet "babam Roboders'e aynı dersleri, hocaları ve müsaitlikleri girdi, orada
program çıkıyor, bizde çıkmıyor" idi. Roboders'in basılı çıktısı ayrıştırılıp
bizim veriyle hücre hücre karşılaştırıldı: 21 hücrede bizde kapalı olan bir
öğretmen saatine ders konmuş (iki öğretmen Cumartesi, biri Pazar sabahı), bir
öğretmen bizim sınırımızın üstünde 9 saat giriyor, ve orada bir sınıf fazla.
Bizim veride program hiç yok, CP-SAT 0,1 saniyede kanıtlıyor. Çözücüyü
suçlamadan önce iki girdinin aynı olduğu ölçülür, yoksa bir veri farkı aylarca
bir algoritma işi gibi kovalanır.

### 150 · Kilidi tutan betiği öldürmek, kilidin koruduğu komutu öldürmez
`timeout 600 scripts/agir.sh <komut>` süre dolunca yalnız `agir.sh`'i öldürdü: kilit
boşaldı, komut yetim olarak koşmaya devam etti ve başka bir oturumun ölçümü onunla
yan yana koştu (2026-10-09, test oturumunun Linux exe süreçleri ile zebra ölçümü).
Komutun süreç grubunu öldürmek de yetmezdi, çünkü Playwright her tarayıcıyı `detached`,
yani kendi grubunun lideri olarak başlatıyor. Çare: süre `agir.sh --sure N` ile verilir,
dışarıdan `timeout` sarılmaz. Betik komutun bütün ağacını ortamındaki bir işaretle
buluyor, süre dolunca, bir sinyal gelince ve komut geride bir şey bırakıp çıkınca önce
ağacı kapatıyor, kilit ancak ondan sonra boşalıyor. `src/agir.test.ts` ölçüyor.

### 171 · Birim testinin süre sınırı, yüklü bir makinede makineyi ölçer
Başka oturumların aynı çekirdekleri doldurduğu bir gecede (2026-11-16, 8 çekirdekte yük
ortalaması 78 ile 266 arası) `npm run hizli`'de yedi test Vitest'in sınırını aştı ya da ona dayandı:
`linuxKur.test.ts` (bash, git ve `npm run build` başlatıyor), `useFolder.test.tsx`
(her açılışta modülleri baştan yüklüyor), `App.test.tsx`, `sentences.test.tsx` ve
`programScreen.test.tsx` (bütün uygulamayı jsdom'da çiziyor), `relax.test.ts`
(saati olmayan SAT araması: "aynı girdi" 5 s'yi, derslik darboğazı 30 s'lik sınırında
24 s) ve `sample.test.ts`'in dropMap testi. İlk altısında beklenen bir saat ya da yarış
yok, iş eşzamanlı ve belirli; tek eksik süre sınırının gerekçesiydi. Dosyanın başında
`vi.setConfig({ testTimeout })` ile, neyin ağır olduğu ve ölçülen süreyle yükseltildi.
dropMap testi başkaydı: 50 ms'lik mutlak bir eşiği vardı ve açgözlü doldurmayı ikinci
kez kendi içinde koşuyordu, yani süresinin çoğu ölçtüğü şey değildi. Doldurma dosyada
bir kez yapılıyor, eşik de görelileşti: dolu haftanın medyanı boş haftanınkinin dört
katını geçmiyor, ikisi yan yana ölçülerek. Hücre başına haftayı yürüyen bir mutasyon
oranı 1,3'ten 6,7'ye çıkardı ve testi kırmızıya çevirdi, eski 50 ms'lik eşik aynı
mutasyonda (13 ms) yeşil kalırdı. Aynı gece tam süitte `solver.test.ts`'in "Roboders'teki
saatlerle haftanın tamamını diziyor"u iki blok eksik kaldı: sınır değil, sonuç düştü,
çünkü test çözücünün varsayılan 15 s'lik saatiyle koşuyordu ve yükte iş 18,5 s sürdü. İddia
"bu hafta dizilebilir"; çözücünün hamle sayan durma kuralı umutsuz onarımı zaten bitiriyor,
o yüzden bütçe 600 s, yanındaki "olduğu gibi kurulamıyor" testindeki gibi. E2E'de aynı
sınıf: `erisim.spec.ts`'in dolu veriyle axe taramaları tek başına 8-25 s, tam süitte dördü
30 s'yi aştı; taramalar `test.slow()` ile. Kural: **belirli ama ağır bir test sınırını
gerekçesiyle kendisi söyler; bir süre eşiği birim testinde yalnız aynı anda ölçülen
bir karşılaştırmaya karşı durur (TESTPLAN TP15); sonucu saate bağlı bir işin "yapabilir"
iddiası saati kapatarak sınanır.**

---

## Dizin

| Grup | Tuzaklar |
|---|---|
| Şema göçü ve veri kaybı | 4, 5, 6, 7, 11, 16, 28, 29, 30, 91, 97, 153, 159, 160 |
| Dağıtım kimlikleri, tek kaynak ve sürüm | 32, 66, 69, 72, 73, 77, 78, 93, 95, 106, 126, 130, 152, 154, 155, 157, 158, 161, 162, 163, 165, 166, 172, 177, 178 |
| Çözücü ve kısıt motoru | 21, 22, 26, 27, 75, 76, 98, 122, 134, 135, 137, 138, 139 |
| Sürükleme, saf DOM ve React sınırı | 1, 2, 3, 9, 10, 13, 18, 19, 20, 46, 47, 55, 60, 85, 105, 117, 123, 136, 141, 174, 175, 176, 220, 221, 222, 223 |
| Düzen ölçümü ve hangi kutuya bakıldığı | 33, 34, 36, 37, 38, 39, 41, 48, 50, 61, 64, 70, 82, 100, 102, 107, 121, 140, 146 |
| CSS kapsamı, özgüllük ve custom property | 14, 15, 17, 35, 40, 45, 52, 53, 54, 57, 58, 94, 103, 110, 142, 179 |
| Yazdırma ve kâğıt | 8, 31, 63, 86 |
| Ad çakışması ve erişilebilir ad | 49, 56, 74, 104 |
| Çeviri ve metin | 12, 80, 87, 89, 90, 143, 156 |
| Test hijyeni ve bedava yeşil | 23, 24, 25, 51, 59, 67, 68, 79, 83, 84, 92, 99, 108, 109, 111, 112, 120, 124, 127, 128, 129, 131, 132, 133, 144, 145, 147, 148, 149, 151, 164, 170 |
| Ölçüm disiplini | 42, 65, 81, 101, 113, 114, 115, 116, 118, 119, 125, 150, 171 |

**Çıkarılan numaralar: 43, 44, 62, 71, 88, 96.** Projeye özgü olmayan genel
JavaScript, CSS ve git bilgisiydiler. Tek satırlık hatırlatmaları grup
kurallarında duruyor: 43, 44, 62, 71 ve 96 "Test hijyeni ve bedava yeşil"
grubunda, 88 "Düzen ölçümü" grubunda. Bu numaralar yeniden kullanılmıyor, çünkü eski kayıtlardaki bir atıf yanlış tuzağı gösterirdi. En
büyük kullanılan numara 179 (177 ve 178 açık dallarda), yeni bir tuzak 180'den devam eder; 220 ve 221 `hiz/acilis`'in, 222 `hiz/acilis-2`'nin (açık dallar çakışmasın diye 220'den), 223 `duzelt/tur3`'ün. 173 boş kaldı (açık bir dala ayrılmıştı). 167 ile 169 arası
boş: 2026-11-16'da 159-166 alınmıştı ve açık dallar da numara bekliyordu, kararsız testler dalı çakışmasın
diye 170'ten başladı. Test stratejisi
dalı kendi numaralarını 150'den başlatmıştı, yani o dal birleşirken numaraları buradaki
sırayla çakışabilir.
