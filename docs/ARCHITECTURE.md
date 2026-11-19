# Mimari

Kodun katmanları, her dosyanın görevi ve katmanlar arasındaki sınırlar.

## Dört katman

Kod dört katmana ayrılıyor ve bağımlılık yalnız aşağı doğru akıyor.

```
src/leaf/          model/* · i18n/* · lang/* · preference/* · app/*
   |
src/pure/          constraints/* · entities/* · relax/* · feasibility/* · solver/*
                   grid/* · program/* · paper/* · io/* · listview/* · lists/* · forms/* · undo/* · dated/*
   |
src/platform/      storage/* · prefs/* · search/* · dom/* · exe/* · changelog · update
   |
src/ui/            main · shell/* · common/* · ve ekranların alanları
```

Klasör adları katmanların kendisi, yeni bir taksonomi değil: bir katman ihlali
bir klasör sınırını geçen import olarak görünsün diye. Birim testi test ettiği
modülün yanında durur, birden çok paketi saran test ana konusunun paketinde
(2026-10-24). Ağacı `import.meta.glob` ile tarayan iki test (`leaf/lang/i18n.test.ts`,
`pure/io/library.test.ts`) taşınırken globlarının kökü `src/`'de tutuldu, yani
taradıkları küme değişmedi. `src/`'nin kökünde kalanlar: `styles.css`, konusu
`src/`'nin dışında olan testler (belgeler, betikler, sürüm akışı ve `index.html`'i
de okuyan `preferences.test.ts`), ve `src/fixtures/`. Fikstürler kökte kalıyor
(2026-11-19, TODO RF22): tek bir paketin değiller (şema örneklerini `pure/io`, tam dolu
kursu çözücü, öneri araması, ızgara ve depolama testleri okuyor), ve yolla okunuyorlar:
birim testleri, E2E dosyaları, betikler ve üç iş akışı. `pure/io/`'nun yanına almak bu
yolların hepsini değiştirir ve demete bir şey kazandırmaz.

Her kaynak dosya bir katmanın altındaki bir klasörde, yani bir pakette durur (2026-10-24);
en derin `src/<katman>/<alan>/<altalan>/`, altalan yalnız on beş dosyayı aşan bir alanda.
Paketler bugün `leaf/model/`, `leaf/i18n/`, `leaf/lang/`, `leaf/preference/`, `leaf/app/`, `pure/constraints/`, `pure/entities/`, `pure/relax/`, `pure/feasibility/`, `pure/solver/`, `pure/grid/`, `pure/program/`, `pure/paper/`, `pure/io/`, `pure/listview/`, `pure/lists/`, `pure/forms/`, `pure/undo/`, `pure/dated/`, `pure/worlds/`, `platform/prefs/`,
`platform/search/`, `platform/storage/`, `platform/dom/`, `platform/exe/`, `ui/shell/`, `ui/common/`, `ui/plans/`, `ui/lists/`, `ui/program/`, `ui/print/`, `ui/ribbon/`, `ui/setup/`, `ui/lessons/`, `ui/dated/` ve `ui/settings/`. Paketin dışından içine yalnız `index.ts`'i (ya da
`index.tsx`'i) üstünden girilir, paketin kendi dosyaları birbirini serbestçe çağırır.
Testler bu kuralın dışında.

**Yapraklar** bütün katmanların ortak ihtiyacı: tipler, anahtarlar, dil ve tercih
fabrikası. Yalnız başka bir yaprağı import eder, kuralı aşağıda.

**Saf mantık** React, DOM ve localStorage bilmez. Her dışa aktarılan fonksiyonu
tarayıcı olmadan test edilebilir, ve sürükleme, çözücü ve sorun listesi aynı
fonksiyonları çağırdığı için bir kural sürüklerken başka, otomatik dizerken
başka anlama gelemez.

**Durum ve tesisat** saf mantığı tarayıcıya bağlar: localStorage, IndexedDB, Tauri
köprüsü, doğrudan DOM'a yazan etkileşimler, ve saf modülleri React'ten süren
kancalar.

**Bileşenler** çizer ve olay yakalar. Bir `.tsx` dosyasında çakışma hesabı
görülüyorsa yanlış yerdedir ve `pure/constraints/`'e taşınır.

## Dosya haritası

Yollar `src/`'ye göre. Test dosyaları (`*.test.ts`), dört çeviri sözlüğü,
kısaltma tablosu ve ikisinin giriş noktası (`lang/*.ts`) listede yok. Tek dosyalık bir
alanın `index.ts`'i yalnız o dosyayı açar ve ayrıca yazılmaz.

### Yapraklar

Bir yaprak yalnız yaprak import eder, ve çoğu hiçbir şey import etmez. Cümlenin
eski hâli "başka bir modülü çalışma zamanında import etmezler" diyordu ve
ölçülünce yanlıştı: `names.ts` ile `version.ts` `i18n.ts`'i, `i18n.ts`
`preference.ts`'i, `preference.ts` de `storage.ts`'i çağırıyor. Bunların hepsi
katmanın içinde ve hiçbiri ihlal değil. İki modülün ortak ihtiyacı, ikisinin de
altında bir yaprakta durur. Kuralı ölçen şey `.dependency-cruiser.cjs`'teki
`katman-yaprak`.

| Dosya | Görevi |
|---|---|
| `leaf/model/types.ts` | veri modeli: tipler ve `SCHEMA_VERSION`, mantık yok |
| `leaf/model/email.ts` | öğretmenin e-posta adresi (şema v17): saklanan adresin temizliği (`cleanEmail`), tek adrese benzerlik (`looksLikeEmail`) ve `mailto:` bağlantısı (`mailtoUrl`) |
| `leaf/model/phone.ts` | öğretmenin telefonu (şema v19): saklanan numaranın temizliği (`cleanPhone`), WhatsApp'ın okuduğu biçim (`whatsappNumber`) ve `wa.me` bağlantısı (`whatsappUrl`) |
| `leaf/model/keys.ts` | sözlük anahtarları, motorun dosyaları ile `rules.ts` birbirini import etmesin diye |
| `leaf/model/palette.ts` | kimlik paleti ve kullanılmayan en küçük rengi veren `firstFreeColor` |
| `leaf/i18n/i18n.ts` | aktif dil, çıplak `t()`, çoğul seçimi, ve derlenmiş dosyanın paketli sözlüğünü ilk istenişte açan `sozlukOf`. Uygulamadan yalnız tercih fabrikasını ve `preferenceKeys.ts`'i import eder, ikisi de altındaki yapraklar |
| `leaf/preference/preferenceKeys.ts` | her makine tercihinin localStorage anahtarı ve "Veriler nerede" tablosundaki adı, tablonun sırasıyla |
| `leaf/lang/names.ts` | programın kendi koyduğu gün ve branş adlarının ekranda nasıl okunduğu |
| `leaf/model/subjects.ts` | bir şeyin hangi branştan olduğu |
| `leaf/model/blocks.ts` | bir dersin haftasının bloklara nasıl bölündüğü, `clampBlocks` |
| `leaf/app/version.ts` | hangi derleme (`__SURUM__`) ve programın adı (`APP_NAME`) |
| `leaf/preference/preference.ts` | makine tercihleri fabrikası: oku, normalize et, sakla, `<html>`'e yaz. Sözleşmesi: `apply` `<html>`'e depodan önce yazar, kayıt yoksa yedek okuma anında sorulur, `normalize` iki tipi de kabul eder |
| `leaf/app/dateStamp.ts` | dosya adındaki tarih, yerel saatle (`dayStamp`, `minuteStamp`) |
| `leaf/preference/storage.ts` | localStorage'ın etrafındaki tek koruma (`safely`): okunamayan okuma yokluk, yazılamayan yazma düşer |
| `leaf/raw.d.ts` | Vite'ın `?raw` importunun tip bildirimi |

### Saf mantık

| Dosya | Görevi |
|---|---|
| `pure/constraints/index.ts` | kısıt paketinin giriş noktası: bölünmeden önceki tek dosyanın dışa açtığı her şey ve kuralların hepsi; dosyaların paylaştığı yardımcılar içeride kalır |
| `pure/constraints/occupancy.ts` | kim nerede meşgul: indeks (`buildIndex`, `Index`) ve çözücünün yerinde çalışan `occupy` ile `vacate`'i |
| `pure/constraints/engine.ts` | motorun hükmü: `blocker`, `blockerDetail` ve üstüne yumuşak kurallar (`check`) |
| `pure/constraints/blocks.ts` | ızgaradan blok okumak: `placedBlocks`, `blockSpans`, `pendingBlocks` |
| `pure/constraints/placing.ts` | bir bloğu koymak ve kaldırmak: `place`, `blockAt`, sabitleme, `liftBlock` ve sabite saygılı `removeBlock` |
| `pure/constraints/drop.ts` | bırakmanın ne yaptığı: `dropMap` (sürükleme başına bir kez), takas ve havuza düşürme, cümleleri, `applyDrop` |
| `pure/constraints/closed.ts` | yerleştikten sonra kapanan saatler (`closedConflicts`, tuzak 16) |
| `pure/constraints/sanitize.ts` | `sanitize`, her yüklemede ve her ayar değişikliğinde (tuzak 4, 5, 6) |
| `pure/constraints/pins.ts` | bir kapsamı topluca sabitlemek (`pinScopeCells`, `togglePinScope`) |
| `pure/constraints/study.ts` | öğretmenin soru çözüm saati (şema v20): konabilir mi (`studyBlocker`), `addStudy`, `removeStudy`; derse karşı kural `engine.ts`'te (`teacherStudy`), çözücü için `grid/programs.ts`'teki `withStudyClosed` |
| `pure/constraints/rules.ts` | ayarlanabilir kurallar: katmanlı sınırın çözümü (`lessonLimit`), boşluk sayımı (`gapsBetween`), `findViolations` |
| `pure/feasibility/index.ts` | programın neden dizilemediği: bölünmeden önceki tek dosyanın dışa açtığı her şey |
| `pure/feasibility/levels.ts` | kapasite basamağı (`capacityLevel`, `loadStatus`) ve raporun şekilleri |
| `pure/feasibility/naming.ts` | bir dersin adı (`lessonName`) ve bloklarının çoğunun boyu (`commonestBlock`) |
| `pure/feasibility/hole.ts` | takılan dersin sebebi, deliği adıyla (`holeReason`) |
| `pure/feasibility/capacity.ts` | öğretmen, sınıf ve dersliğin açık saati ile istenen saati (`buildCapacity`) |
| `pure/feasibility/advice.ts` | Danışman (`buildAdvice`) |
| `pure/feasibility/report.ts` | sorun listesinin bütün raporu (`buildReport`) |
| `pure/feasibility/stuck.ts` | sorun listesi satırlarının gruplanması: kapalı saatte ders ders başına (`groupStranded`), yerleşemeyenler bağlayan sebebe göre (`stuckReason`, `groupUnplaceable`), ihlalin kartı (`violationCell`) |
| `pure/feasibility/health.ts` | her sekmedeki durum satırı (`health`) |
| `pure/entities/bell.ts` | zil saatleri ve bir ders numarasının günlere göre saat grupları (`periodGroups`) |
| `pure/entities/index.ts` | okul verisini değiştiren paketin giriş noktası: bölünmeden önceki tek dosyanın dışa açtığı her şey ve `bell.ts`'in hepsi; dosyaların paylaştığı yardımcılar içeride kalır |
| `pure/entities/identity.ts` | adlandırma: `newId` (`Math.random`'ın tek yeri), iki harfli kısa ad, cinsiyetin üç okunuşu |
| `pure/entities/defaults.ts` | yeni bir okulun başlangıcı: zil, günler, sınırlar ve kurallar, saat adları, `emptyState` |
| `pure/entities/subjects.ts` | branşlar: kısa adları, seçicinin seçenekleri, öğretmen sırası, ekleme, ad değiştirme ve silme |
| `pure/entities/roster.ts` | derslikler, öğretmenler ve sınıflar: ekleme, güncelleme, silme, derslik aramaları ve listelerin elle sırası (`reorderList`) |
| `pure/entities/lessons.ts` | dersler: ekleme, güncelleme, başka öğretmene ya da sınıfa taşıma (`transferLesson`, `moveLessonToClass`), sınıfa başka derslik (`moveClassToRoom`) ve bunların sorusu ile bildirimi (`handQuestion`, `handNotice`), silme |
| `pure/entities/settings.ts` | okul ayarları ve `remapDays` (gün listesi değişince program kaymasın, tuzak 11), `settingsLoss` |
| `pure/entities/availability.ts` | kapalı saatler, bütün hafta ve açık kalan saatler (`openHours`) |
| `pure/entities/rows.ts` | Excel'den yapıştırılan satırlar öğretmen, sınıf ve derse |
| `pure/entities/counting.ts` | sayımlar: haftalık yük, saat etiketleri, kısa ad çakışmaları, planın özeti |
| `pure/entities/deleting.ts` | bir silmenin neyi götüreceği, sormadan önce (`deletionQuestion`, tuzak 4) |
| `pure/entities/inspect.ts` | tek bir öğretmen, sınıf ya da dersliğin haftası ve bilgileri (`entityWeek`, `entityFacts`) |
| `pure/entities/answers.ts` | öneriye verilen cevaplar (`answerYes`, `answerNo`, `forbids`, `dropAnswer`) |
| `pure/dated/dated.ts` | taban haftanın üstündeki tarihli katman (şema v18): tarihin gün sütunu (`dayOf`), gelmeyenler (`addAway`, `moveAway`, `setAwayEnd`), ikame (`setCover`, `coverRows` ile önerilerin sırası, `coverCount`), haftanın sayısı, adı ve geri alınması (`weekChanges`, `weekLabel`, `clearWeek`); çözücü ve ızgara onu okumaz |
| `pure/entities/relations.ts` | aynı gün olmasın ilişkileri |
| `pure/solver/solver.ts` | otomatik dizme, kendi kısıt mantığı yok |
| `pure/solver/improve.ts` | aramadan sonraki iyileştirme geçişi: blok taşıma ve takasla boşluk ve Uyar kuralları azalır, her adım `blocker()`'a sorulur |
| `pure/solver/shortfall.ts` | takılan koşunun cümlesi: dersleri açık saatini aşan öğretmen, sınıf ya da derslik, ya da aynı güne düşemeyen iki ders için haftada yetmeyen gün (`shortfalls`, `bindingPair`) |
| `pure/relax/index.ts` | öneri aramasının giriş noktası: bölünmeden önceki tek dosyanın dışa açtığı her şey; `sat.ts` ve dosyaların paylaştığı yardımcılar paketin içinde kalır |
| `pure/relax/options.ts` | aramaya ne sorulur ve ne döner: aileler ve neyi ucuz saydıkları, seçenekler, bütçeler (`FAMILY_CONFLICTS`), öneri, ilerleme ve sonuç |
| `pure/relax/verify.ts` | öneriyi veriye uygulamak ve denetlemek (`applyRelaxations`, `applySuggestion`, `verifySuggestion`) |
| `pure/relax/reading.ts` | bulunan haftayı değişikliğe geri okumak: açılan saatler, yükseltilen sınırlar, iki önerinin aynı olması (`sameChanges`, `outdone`) |
| `pure/relax/model.ts` | haftanın SAT formülü: başlangıç değişkenleri, saat başına "en fazla bir", günlük sınır sayaçları, ailenin izin verdiği değişikliklerin sayılan değişmezleri |
| `pure/relax/search.ts` | arama: `createRelaxer` dilimler, sayıyı "bundan azı yok"a kadar iter, en iyi haftanın yakınında daha ucuzunu arar; `suggest` sonuna kadar koşar |
| `pure/relax/sentences.ts` | babanın cümlesiyle öneri (`suggestionParts`, `suggestionLines`, `suggestionSentence`) ve reddedilen değişikliğin sebebi (`refusalText`) |
| `pure/relax/questions.ts` | öğretmene sorulacak sorular (`suggestionQuestions`), cevapların parçaları, önerinin dayandığı cevaplar (`suggestionUses`) |
| `pure/relax/diff.ts` | önizlemenin farkı (`suggestionDiff`) |
| `pure/relax/sat.ts` | küçük bir CDCL SAT çözücü ve kodlamaları (`atMostOne`, `totalizer`); öneri araması onu kullanır. Kodlamalar bir `Formula` alır: `Sat` ya da `CpFormula` |
| `pure/relax/cpsat.ts` | aynı formülün OR-Tools CP-SAT için kaydı (`CpFormula`), soru başına `CpModelProto` baytları, `SatParameters` (`cpParams`) ve `CpSolverResponse` okuyucusu (`readAnswer`); bağımlılıksız el yazması protobuf. Arama `createCpRelaxer` ile CP-SAT'a soruyor, exe `src-tauri/src/cpsat.rs` ile cevaplıyor. Öğretmen saati aileleri ve kurallar bu formülü değil `cpModel.ts`'i kullanıyor |
| `pure/relax/cpModel.ts` | haftanın doğrudan CP-SAT için yazılmış modeli, öğretmen saati aileleri (`teacherHours`, `teacherDays`, `fewTeachers`) ve kurallar için: eş bloklar sayılı tek grup, dolu sınıf saati "tam bir", açılan saat başlangıçların toplamı, günlük sınırlar doğrusal, kural adımları sahip başına üç sıralı bayrak. `Frame`'den kurulur (`buildCpWeek`), maliyetler (`cpCostsOf`), soru baytları (`cpWeekRequest`), cevaptan hafta (`cpGridOf`), haftadan değerler (`cpValuesOf`) ve çözücüsüz denetim (`cpEvaluate`). Kısıtların üçüncü yazımı; `cpModel.test.ts` onu `model.ts`'e ve `verifySuggestion`'a bağlar |
| `pure/relax/protoReader.ts` | yalnız testler için küçük bir `CpModelProto` okuyucusu: yazılan baytların anlamını çözücüsüz sınamak |
| `pure/grid/index.ts` | ızgara paketinin giriş noktası: `programs.ts`'in hepsi |
| `pure/grid/programs.ts` | bir planın içindeki program alternatifleri, açık olanı, ve "Programı boşalt"ın yalnız sabitlenenleri bırakması (`keepPinnedOnly`) |
| `pure/program/index.ts` | Program ekranı paketinin giriş noktası: geçici maske ve ekranın hesabı |
| `pure/program/programView.ts` | Program ekranının çizdiği şeyin hesabı: ızgaranın satırları (`buildRows`) ve önizlemenin işaretleri (`markPreview`), havuzun kartları, sırası ve başlıkları (`buildPool`), bekleyen branşlar, görünen günler, hücrenin sınıfı (`classOfCell`), sağ tık menülerinin okuduğu (`describeMenu`, `poolMenuFacts`), bırakmanın cümlesi (`dropNotice`) ve kenara ayrılan günün reddi (`blockMaskedDays`), şeridin sayıları (`describeStrip`) ve araç çubuğunun altındaki satır (`describeBar`). Programların kendisi `grid/`'de: `pure/constraints/` ile `pure/entities/` onları okuyor, bu dosya da onları, ve tek paket döngü olurdu |
| `pure/paper/index.ts` | kâğıt paketinin giriş noktası: sayfa modeli (`classSheet`, `teacherSheet`, `sheetHead`, `paperName`) ve tipleri, ve PDF'i (`sheetPdf`); kesme paketin içinde kalır |
| `pure/paper/sheet.ts` | bir sınıfın ya da öğretmenin basılan haftası veri olarak: başlık, alt satır, saat başlığı, teneffüste kesilmiş hücreler ve sınıf sayfasında kodların açıklaması; kaydedilen dosyanın adı (`paperName`). Bir öğretmenin sayfası tek başına üretilebilir (B3.8) |
| `pure/paper/pdf.ts` | kütüphanesiz tek sayfalık PDF: `pdfDoc` (A4 yatay, bir kalem: yazı, kutu, satıra bölme; gömülmemiş Helvetica, Türkçe harfler Latin-5 yerlerinde, yalnız ASCII bayt) ve onunla çizilen kâğıt (`sheetPdf`) |
| `pure/paper/mail.ts` | aynı öğretmen sayfasının düz metin e-postası ve `mailto:`'su: sınıra (`MAILTO_SINIRI`) sığan en dolu biçim, sığmazsa hiç |
| `pure/paper/cut.ts` | kâğıdın bir satırı hücrelere nerede kestiği: sınıf satırı saatin kendi bloğuyla (`cellSpan`), öğretmen satırı ızgaranın yürüyüşüyle (`teacherDayCut`), yani kâğıt ekranla aynı hücreleri basıyor |
| `pure/listview/listview.ts` | ara, sırala, süz: Türkçe katlama (`fold`), Türk alfabesi sırası (`compareTr`), elle sıralamanın açık olduğu durum (`canReorder`) |
| `pure/lists/` | dört liste ekranının arama, süzgeç çipi ve sıralama eksenleri (`lessonListConfig`, `teacherListConfig`, `classListConfig`, `roomListConfig`) ve üçünün sorun listesiyle paylaştığı yük durumu çipi (`loadStatusFacet`); ekranlar ne zaman yeniden kurulacaklarına kendileri karar verir |
| `pure/forms/lessonForm.ts` | ders ekleme formunun kuralları: hangi branşlar ve öğretmenler sunulur, birini seçmek ötekine ne yapar (`lessonChoices`, `chooseTeacher`, `chooseSubject`), eklemeden sonra ne kalır (`afterAdd`); taslak ekranın kendi durumunda |
| `pure/io/index.ts` | dosya paketinin giriş noktası: bir planı metne çeviren ve metinden okuyan her şey, beşinin bütün dışa aktarımları; hiçbiri depoya dokunmaz |
| `pure/io/parseState.ts` | kaydedilmiş dosyanın okuyucusu: kabul listesi, v1'den bugüne her göç, `parseState`, ve üst çubuğun daha sıkı kapısı `readPlanFile` |
| `pure/io/library.ts` | plan kitaplığının saf modeli: anahtarlar, plan üstverisi, bozuk dizin kuralları (`normalizeLibrary`) ve indirilen dosya adları. Depoya dokunmaz |
| `pure/io/bundle.ts` | bütün planları tek dosyada taşıyan zarf |
| `pure/io/import.ts` | Excel'den yapıştırılan satırların ayrıştırıcısı |
| `pure/io/sample.ts` | babanın ölçeğine yakın örnek okul |
| `pure/undo/undo.ts` | geri al yığını: `Box`, `Action`, `reduce` ve geçmişin tavanı |

### Durum, tercih ve depolama

| Dosya | Görevi |
|---|---|
| `platform/storage/index.ts` | depolama paketinin giriş noktası: kutuyu süren kanca, plan deposunun okunan yarısı, diske inen dosyalar, klasör ve "Veriler nerede"; ham localStorage tarafı (`libraryStore`), öteki pencerenin bekçisi (`otherWindow`) ve plan işlemleri (`usePlans`) paketin içinde kalır |
| `platform/storage/useStore.ts` | kutuyu süren kanca: `useStore`, gecikmeli otomatik kayıt ve sonucu (`saveTrouble`), açılışta okunamayıp kenara konan planlar (`setAside`), `park`, geri al kısayolu, `isTextInput` |
| `platform/storage/usePlans.ts` | plan kitaplığı işlemleri: `switchPlan`, `createPlan`, `deletePlan`, `renamePlan`, `markDraft`, `replaceLibrary`. Her biri ayrılan planı önce yazar, ve `park` bir parametre olduğu için bu kural imzada duruyor |
| `platform/storage/planStore.ts` | planın deposu: `storageWorks`, `savePlan`, `loadPlan`, açılıştaki okuma (`loadPlanAtStart`), oturum yedek zinciri (`rotateBackups`, `listBackups`) |
| `platform/storage/download.ts` | diske inen dosya: `downloadBackup`, `downloadBundle`, zarfa girecek durumları toplayan `collectStates`, ve bir PDF'in de indiği `downloadFile` |
| `platform/storage/libraryStore.ts` | plan kitaplığının localStorage tarafı, ham string alıp verir; başka pencere veriyi değiştirdiyse yazmaz; açılışta boş okunan plan şimdi doluysa üstüne yazmaz (`mayWritePlan`, `writeRefused`) |
| `platform/storage/otherWindow.ts` | başka bir pencere açık planı ya da plan listesini farklı bir değere yazınca bu pencerenin yazımlarını kapatır (`watchOtherWindows`, `writesClosed`, VK1) |
| `platform/storage/storageReport.ts` | "Veriler nerede": hangi kopya, hangi depo, ve her anahtar boyutuyla. Anahtarları `library.ts` ile `preferenceKeys.ts`'ten TÜRETİR |
| `platform/prefs/index.ts` | tercihler paketinin giriş noktası: aşağıdaki dördünü dışa açar |
| `platform/prefs/theme.ts` | tema, açık ya da koyu; hepsi `preference.ts` fabrikasından |
| `platform/prefs/dock.ts` | havuz çekmecesi: açık mı ve boyu; hepsi `preference.ts` fabrikasından |
| `platform/prefs/ribbon.ts` | düğme satırı: gösterilir mi ve okurken çekilir mi; hepsi `preference.ts` fabrikasından |
| `platform/prefs/scale.ts` | arayüzün ölçeği; hepsi `preference.ts` fabrikasından |
| `platform/prefs/motion.ts` | arayüzün ne kadar kımıldayabileceği; hepsi `preference.ts` fabrikasından |
| `platform/prefs/intro.ts` | tanıtım satırı görüldü mü; hepsi `preference.ts` fabrikasından |
| `platform/prefs/stored.ts` | iki yönlü tercihlerin yazılışı (`onOff`) |
| `platform/prefs/toolState.ts` | her sekmede nerede olunduğu: görünüm, bölüm, Öğretmenler ve Sınıflar'ın görünümü (`people`) ve ders formunun odağı, sorun listesinin bölümü, havuzun sırası ve süzgeci (`poolSort`, `poolFilter`); beş sekme ve eski kimliklerin karşılığı (`OLD_TAB`) |
| `platform/prefs/printOptions.ts` | kâğıtta ne olsun: tek kayıt, tek anahtar |
| `platform/prefs/programColor.ts` | Program kartlarını hangi varlığın rengi boyuyor |
| `platform/changelog.ts` | Yenilikler panelinin sürüm notları ve görülen sürüm |
| `platform/storage/folder.ts` | kullanıcının seçtiği klasör: dosya adları, günlük yedek, budama |
| `platform/exe/desktop.ts` | exe köprüsü: Tauri komutlarını bir `FileSystemDirectoryHandle` kılığına sokar, güncelleme komutları, e-posta programını açan komut (`desktopMail`) |
| `platform/update.ts` | bu kopyanın nasıl güncellendiği (`sw`, `exe`, `yok`) ve sitenin adresi (`SITE_ADRESI`) |

### Doğrudan DOM'a yazan modüller

| Dosya | Görevi |
|---|---|
| `platform/dom/index.ts` | doğrudan DOM'a yazan etkileşimler paketinin giriş noktası: yedisinin dışarıda kullanılan adları |
| `platform/dom/drag.ts` | sürükle bırak, Pointer Events ile, ve aynı taşımanın klavye eli (`startKeys`). Bir kanca (`useDrag`), yani listedeki tek React'li dosya |
| `platform/dom/gridChrome.ts` | imleç haçı ve yapışkan başlığın gölgesi |
| `platform/dom/roving.ts` | bir kutuyu tek Tab durağı yapar, oklarla içinde gezdirir (`attachRoving`); Program ızgarası, havuz ve gelemediği saatler ızgarası kullanır |
| `platform/dom/gridKeys.ts` | Program ızgarasının okları, boş hücrenin odakta aldığı ad, kaldırmadan sonra odağın döndüğü hücre (`focusCellSoon`) |
| `platform/dom/gridFit.ts` | ızgaranın kutusunun genişliğini `--wrap-w` olarak yazar (ızgaranın sütunu ondan türüyor, tuzak 141), ve en geniş dersin yazısından sütunun alt sınırını ölçer (`--cell-min`); hafta sığmazsa ızgara yana kayar |
| `platform/dom/poolSplit.ts` | havuz çekmecesinin boy tutamağı |
| `platform/dom/rowDrag.ts` | liste satırını sürükleyerek sıralama |
| `platform/dom/scrollFade.ts` | kayan bir kutunun üstünde ya da altında içerik olduğunu söyleyen sündürme |
| `platform/dom/ribbonScroll.ts` | şeridin okurken çekilip yukarı bakınca geri gelmesi |

### React köprüleri ve kabuk

| Dosya | Görevi |
|---|---|
| `platform/search/index.ts` | çözücü ve öneri araması paketinin giriş noktası: `useSolver`, `samePlan`, worker'ın girişi (`inWorker`, `serveRelax`) ve `searchLog`; `relaxPool` paketin içinde kalır |
| `platform/search/useSolver.ts` | çözücüyü `requestAnimationFrame` dilimleriyle sürer, takılan koşudan sonra öneri aramasını başlatır ve "Bu olmaz" ile yeniden başlatır |
| `platform/search/relaxPool.ts` | öneri aramasını worker'lara dağıtır, her yol bir hatta; worker kurulamazsa aynı aramayı ana iş parçacığında dilim dilim koşar. Exe'de CP-SAT varsa onun modellediği dört yolu ona verir ve bizim aramayı onun yanında koşar (`cpsatOr`) |
| `platform/search/relaxLog.ts` | her öneri aramasının bu makinedeki ölçümü (worker sayısı, ilk öneri, bitiş); son yirmisi saklanır, Hakkında en yenisini gösterir, yedek dosyası hepsini taşır (`searchLog`, `recorded`) |
| `platform/search/relaxWorker.ts` | sayfanın kendi betiği belgesiz koşunca (`main.tsx`) bir aramayı alır ve bulduklarını gönderir |
| `platform/storage/useFolder.ts` | `folder.ts`'i sürer ve bütün planları yazar |
| `ui/main.tsx` | ilk boyamadan önce tercihleri ve dili `<html>`'e yazar, ağacı bağlar; worker olarak koşarken bunların yerine öneri aramasını dinler |
| `ui/shell/Root.tsx` | provider yığını, `main.tsx` ile `App.test.tsx` aynı ağacı çizsin diye |
| `ui/shell/App.tsx` | kabuk: neyin ne kadar yaşadığına karar verir (sekme değişince ekranlar sökülür, tuzak 18) ve parçaları bağlar |
| `ui/shell/tabs.tsx` | beş sekme ve çizimleri; üst çubuk ve palet aynı listeyi okur |
| `ui/shell/icons.tsx` | üst çubuğun dört simgesi ve marka |
| `ui/shell/Topbar.tsx` | üst çubuk: sekmeler, durum satırı, plan seçici, geri al, dosya, palet, şerit ve tema düğmeleri |
| `ui/shell/Notices.tsx` | açık sekmenin üstündeki şeritler: kayıt çalışmıyor, depo dolu, başka pencere, okunamayan plan, yeni sürüm, klasör |
| `ui/shell/useMachinePrefs.ts` | App'in tuttuğu makine tercihi kopyaları ve üç geçiş (şerit, hareket, tema) |
| `ui/shell/useMainScroll.ts` | şeridin altındaki kaydırılan kutunun iki etkisi: sündürme ve şeridin çekilmesi |
| `ui/shell/useShortcuts.ts` | Ctrl+K, Alt+1..5 ve '?' |
| `ui/shell/usePaletteActions.ts` | paletin hedeflerin yanında sunduğu sık işler |
| `ui/shell/openPlanFile.tsx` | "Dosyadan aç": dosyayı bir kez okur, açılamıyorsa kendi cümlesiyle reddeder, iki planı sayarak onaylatır; açık plan boşsa ve geri alınacak bir şey yoksa sormadan açar (`isEmptyPlan`) |

### Bileşenler

| Dosya | Görevi |
|---|---|
| `ui/ribbon/index.tsx` | sekmeye göre düğme satırı: hangi şeridin çizildiğine karar verir ve birden çok şeridin okuduğunu (`health`, diyaloglar) hesaplar |
| `ui/ribbon/parts.tsx` | şeritlerin ortak parçaları (`Group`, `Sep`, `Spacer`, `ICON`) ve şerit fonksiyonlarının aldığı `StripContext`. Şeritler bileşen değil fonksiyon: sekme değişince React aynı `.ribbon` öğesini yeniden kullanır |
| `ui/ribbon/*Strip.tsx` | sekme başına bir şerit: `ProgramStrip`, `PeopleStrip` (Öğretmenler ve Sınıflar), `PrintStrip`, `SettingsStrip` (Okul bilgileri) |
| `ui/common/Dialogs.tsx` | programın sorduğu her soru: `useDialogs()` ile `confirm` ve `alert` |
| `ui/common/Toasts.tsx` | olan biteni söyleyen kısa satır |
| `ui/program/LessonEdit.tsx` | bir dersi ızgaradan ayrılmadan düzenler |
| `ui/shell/Palette.tsx` | Ctrl+K kutusu |
| `ui/shell/Commands.tsx` | paletin komut listesi |
| `ui/shell/ShortcutsHelp.tsx` | klavye kısayolları ekranı |
| `ui/common/T.tsx` | `useT()` ve `<T>` |
| `ui/common/GoTo.tsx` | bir sekmeye ve içinde Öğretmenler ya da Sınıflar'ın görünümüne, Okul bilgileri'nin bölümüne ya da sorun listesine götüren context ve `GoButton` |
| `ui/common/NextStep.tsx` | boş ekranların düğmesi: eksik ilk adım ve okul adı boşken zil ve günler |
| `ui/common/wrongFile.ts` | Mozaik'in kaydetmediği bir dosyaya söylenen iki cümle, iki dosya kapısında aynı |
| `platform/prefs/checklist.ts` | Başlarken açık mı, dar mı, kapalı mı, ve Yazdır ve gönder'de Yazdır'a basıldı mı |
| `ui/setup/` | dört liste ve Başlarken: `index.tsx` (`Setup` bir liste ve Özet'i, `Start` Başlarken ve ilk açılış teklifleri), `Checklist` (Başlarken'in beş işi), `Rooms`, `Subjects`, `Teachers` ve `Classes` (düz yazı listeler; satırı `PersonRow`, adı kişi sayfasını açar) |
| `ui/program/InspectorSheet.tsx` | kişi sayfası (2026-11-16, K5): öğretmenin, sınıfın ya da dersliğin bilgileri, gelemediği saatler, dersleri, sınırları, Yazdır, Gönder ve Sil; boş kimlikle `NewPerson.tsx`'in yeni öğretmen ya da sınıf formu |
| `ui/common/AvailGrid.tsx` | bir varlığın boyanan kapalı saat ızgarası; kişi sayfası çizer |
| `ui/print/PrintOne.tsx` | kişi sayfasının Yazdır'ı: tek kişinin sayfası, Yazdır ve gönder'in seçimlerine dokunmadan; `usePrintNow`, İkame listesi de onunla basılır |
| `ui/dated/DayDialog.tsx` | tarih sayfası (v18): bir tarihin gelmeyenleri, ikame seçicileri, İkame listesinin Yazdır'ı ve haftayı geri alma |
| `ui/dated/DateChip.tsx` | Program şeridindeki tarih çipi: `Bugün kim yok?` ya da bu haftanın değişiklikleri, bugünün tarih sayfasını açar |
| `ui/lists/` | liste ekranlarının ortak parçaları: `index.ts` giriş noktası, `AddPanel` (ekleme bloğunun başlığı ve tek cümlelik açıklaması), `ListTools` (listelerin üstündeki ara, sırala ve süz şeridi), `useRowOrder` (ortak elle sıralama kancası), `Paste` (yapıştırarak ekleme), `Summary` (Özet), `CapacityRows` (kapasite tablosu, Özet ve sorun listesi aynı çizimi kullanıyor) |
| `ui/lessons/` | Dersler (Öğretmenler ve Sınıflar şeritlerinin `Dersler`'i): `index.tsx` ekran ve liste, `LessonForm` (ekleme bloğu ve yapıştırma), `LessonRow` (listenin bir satırı), `LessonPicker` (odaklı kipte sağdaki öğretmen ya da sınıf listesi) |
| `ui/program/index.ts` | Program paketinin giriş noktası: `Program`, `Check`, kişi sayfası (`InspectorProvider`, `useInspect`) ve adım simgeleri; ızgara, havuz ve öneri paneli paketin içinde kalır |
| `ui/program/Program.tsx` | Program: ızgarayı, havuzu ve sağ tık menülerini bağlar, sürüklemeyi başlatır; satırları ve havuzu `programView.ts` hesaplar, ne zaman hesaplanacakları burada |
| `ui/program/GridMenu.tsx` | ızgaranın sağ tık menüsü (kart, satır ya da gün başlığı, sütun); okuduğunu `describeMenu` hesaplar, seçimleri Program'a döner |
| `ui/program/PoolMenu.tsx` | havuz kartının sağ tık menüsü; okuduğunu `poolMenuFacts` hesaplar |
| `ui/program/usePreview.ts` | önerinin önizlemesi: hangi yol, haftası hâlâ bu planın mı, farkı, "Önerilen"de hafta; Escape kapatır |
| `ui/program/PreviewBar.tsx` | önizlenirken ızgaranın üstündeki çubuk |
| `ui/program/Suggestions.tsx` | kurulamayan haftada sonuç satırının altındaki öneri paneli |
| `ui/program/AnswerBook.tsx` | önerinin cevap defteri: öğretmen öğretmen sorular, "Olur" ve "Olmaz"ın güçleri, sorulacakların sayfası |
| `ui/program/Grid.tsx` | ana ızgara, satır başına memo |
| `ui/program/GridRow.tsx` | ızgaranın bir satırı, kendi başına memo (tuzak 10) |
| `ui/program/LessonPool.tsx` | havuz |
| `ui/program/ProblemList.tsx` | sorun listesi: durum çipinin açtığı sayfa (Kontrol sekmesiydi) |
| `ui/program/reveal.ts` | sorun listesinin `Göster`i: Program'daki kartı ya da havuzdaki kartı görünür yapıp işaretler (`data-reveal`) |
| `ui/program/Inspector.tsx` | kişi sayfasını açan yol: bağlam, `useInspect()` ve sayfayı çizen provider |
| `ui/program/steps.tsx` | dört listenin tek tanımı ve varlık simgeleri (`KIND_ICON`) |
| `ui/print/index.ts` | Yazdır ve gönder paketinin giriş noktası: `Print` ve dışarıda bırakılan sayfaların şekli (`Excluded`, `NOTHING_EXCLUDED`); `Sheet` paketin içinde kalır |
| `ui/print/Print.tsx` | Yazdır ve gönder: hangi sayfalar, bir kâğıda kaçı, sayfada ne olsun ve damga; sayfanın söylediği `pure/paper`'dan |
| `ui/print/Sheet.tsx` | basılan bir sayfayı modelinden çizer, hiçbir şeye karar vermez |
| `ui/print/MailPanel.tsx` | Yazdır ve gönder'in "Gönder" paneli: öğretmen başına e-posta düğmesi ya da neden olmadığı, ve numarası varsa WhatsApp; ikisi de önce PDF'i kaydeder; exe'de Rust komutu, tarayıcıda düz `mailto:` bağlantısı. Kişi sayfasının `Gönder`'i ve `WhatsApp`'ı (`SendTeacher`) ve sınıfın `PDF kaydet`'i (`SavePdf`) aynı yol |
| `ui/print/send.ts` | bir kişinin kâğıdı PDF dosyası olarak (`sheetFile`), ve yeniden kullanılan yarı: bir PDF'i İndirilenler'e kaydedip WhatsApp sohbetini ya da e-posta programını açmak (`sendPdf`; exe'de `whatsapp_ac`, `eposta_ac`); İkame listesi de onu çağıracak |
| `ui/print/usePrintTitle.ts` | yazdırma penceresi açıkken sayfanın adı kaydedilecek dosyanın adı |
| `ui/settings/` | Okul bilgileri (Derslikler ve Branşlar dışındaki bölümler): `index.tsx` kabuk, `School` (Zil ve günler), `Rules` (Kurallar), `Appearance` (Görünüm), `Data` (Planlar ve yedek ile Hakkında; ikisinin işleyicileri), `Folder` (klasör paneli), `About` (sürüm, güncelleme, arama ölçümü, Yenilikler), `Plans` |
| `ui/common/BlockCounts.tsx` | dağılım seçici, iki ekranda kullanılıyor |
| `ui/common/ColorPick.tsx` | renk seçme diyaloğu |
| `ui/plans/DraftStart.tsx` | "Taslaktan başla", iki ekrandan açılır |
| `ui/common/Field.tsx` | etiketli kontrol |
| `ui/common/LimitBox.tsx` | boşken bir üst katmanın sayısını gösteren sınır kutusu |
| `ui/plans/useSample.ts` | örnek okulu yükleme sorusu |
| `ui/common/props.ts` | panellerin ortak prop'ları (`PanelProps`) |

### Yalnız testler için

| Dosya | Görevi |
|---|---|
| `pure/worlds/worlds.ts` | dünya üreteci (`makeWorld`, `WORLDS`) ve dizilmiş programı denetleyen `illegalBlocks` |

`pure/worlds/` `src/` altında, çünkü `tsconfig.json` yalnız `src`'yi kapsıyor ve
başka yerde duran bir dünya `tsc`'den hiç geçmezdi. Uygulama onu import etmediği
için Vite budar, `dist/index.html`'e girmez.

## Sınır kuralları

### İş mantığı bileşende durmaz

Çakışma, sınır, kapasite ya da blok hesabı saf mantık katmanında yazılır.
Program şeridinin sayıları (havuzda bekleyen blok, sabit olmayan yerleşmiş saat, `N sabit ders`) ve iki yıkıcı sorunun saydığı saatler `programView.ts`'teki `describeStrip`'ten,
Sorun listesinin sayıları `pure/feasibility/`'ten gelir. Program'ın satırları, havuzu ve
araç çubuğunun altındaki satır `programView.ts`'te hesaplanır; ne zaman
hesaplanacakları `Program.tsx`'te kalır, çünkü `Grid`'in memo sınırı `rows`'un
kimliği (tuzak 10). Havuzun hesabı da bu yüzden `App`'e çıkarılmaz.

### Hangi dosyaların testi var

`pure/constraints/`, `pure/feasibility/`, `import.ts`, `rules.ts`, `bell.ts`,
`palette.ts`, `solver.ts`, `pure/relax/`, `sat.ts`, `programView.ts`, `paper/sheet.ts` ve `blocks.ts` içindeki her dışa aktarılan fonksiyonun
testi var, ve bu dosyalara özellik testiyle birlikte eklenir. `parseState.ts`'teki
`parseState` ve `pure/entities/`'teki `remapDays` de test ediliyor: ilkinden her yedek
dosyası geçer, ikincisi gün listesi değişince programın kaymasını engelleyen tek
şey (tuzak 11).

### State'te ne durur

State okulun kendisini tutar: ayarlar, derslikler, branşlar, öğretmenler,
sınıflar, dersler, kapalı saatler ve program alternatifleri. Şema
[DATA.md](DATA.md)'de.

Bir bilginin State'te durup durmayacağına tek soru karar veriyor: bu bilgi bir
yedek dosyasıyla başka bir makineye taşınmalı mı? Şunlar taşınmamalı ve State'in
dışında duruyor:

- makine tercihleri (`platform/prefs/`, dil), çünkü koyu temalı bir makinede alınan yedek babanın temasını çevirmemeli ve kozmetik bir ayar için şema göçü yazılmamalı
- bir oturumdaki pozisyon (`toolState.ts`), çünkü "şu an neye bakıyorum" yarın açılışta hatırlanması gereken bir şey değil
- plan kimliği ve kitaplık (`library.ts`), çünkü bir yedek dosyası tek bir plan
- kullanıcının seçtiği klasörün tutamağı (IndexedDB), çünkü başka bir makinede o yol yok

Bir bilgi "pozisyon mu, tercih mi" diye sorulur: pozisyonsa `toolState.ts`'e gider
ve yeni bir depolama anahtarı açmaz, tercihse bir localStorage anahtarı alır,
anahtar "Veriler nerede" tablosundaki adıyla `preferenceKeys.ts`'e girer ve tercih
`preference.ts` fabrikasıyla kurulur ([DATA.md](DATA.md)).

### Sınırı ne ölçüyor

Katman sınırı, paket girişi ve döngü yasağı `.dependency-cruiser.cjs`'te yazılı ve
`npm run sinir` ile koşuyor, `kontrol`'ün içinde. Kurallar: yaprak yalnız
yaprak import eder, saf mantık yaprakların dışına çıkmaz, tesisat bir bileşen
çağırmaz, `pure/worlds/` üründen import edilmez, bir paketin içine dışarıdan yalnız
`index`'i üstünden girilir, ve bir katmanın kökünde dosya durmaz. Paket kuralı iki
tane: `paket-ici-alan` başka bir paketten gelen importu, `paket-ici-kok` bir katmanın
ya da `src/`'nin kökündeki bir dosyadan geleni ölçüyor. Kök kuralı da iki tane, çünkü
bir import'u ölçüyor: `katman-koku-hedef` kökteki bir dosyayı çağıranı,
`katman-koku-kaynak` kökteki bir dosyanın çağırdığını yakalıyor. Kökte bilerek kalan üç
dosya adıyla muaf: `ui/main.tsx` (`index.html` ve `scripts/favicon.mjs` onu yoluyla
anıyor), `platform/changelog.ts` (yayın betikleri ve `surum.yml` yolunu okuyor) ve
`platform/update.ts` (`SITE_ADRESI`). `leaf/raw.d.ts` bir tip bildirimi, grafikte yok;
`docs.test.ts` onu yoluyla arıyor. Grafik `npm run grafik` ile mermaid olarak yazdırılabilir.

Import grafiğinin göremediği üç kural `eslint.config.js`'te ve `npm run lint` ile koşuyor:
saf mantık React'i ve bir bileşen kitaplığını import etmez, `document`, `window`,
`navigator` ve depoya dokunmaz; tarayıcı deposuna yalnız sahipleri (`preference.ts`,
`libraryStore.ts`, `planStore.ts`, `storageReport.ts`, `folder.ts`) dokunur; ve
`Math.random` yalnız `pure/entities/identity.ts`'in `newId()`'sinde çağrılır. "Yalnız tip alınır"
deseni ayrı bir kural istemiyor: o iki `import type` düz importa dönerse döngü
yasağı kırmızıya dönüyor.

Bu bölümdeki cümlelerin geri kalanı hâlâ düzyazı, ve düzyazı olanların hangisi
olduğu bilerek yazılı: sürükleme sırasında React durumuna yazılmaması, uzun
ömürlü durumun `App`'te yaşaması ve çözücünün kısıt mantığını yeniden yazmaması
bir import grafiğinde görünmez, onları kendi testleri ölçüyor.

### Import döngüleri nasıl önleniyor

Çalışma zamanında döngü yok, ve bunu dört desen sağlıyor. Döngünün kendisi artık
ölçülüyor: `sinir` yalnız çalışma zamanı grafiğine bakıyor, yani bir `import
type` düz importa çevrilirse `tsc` yeşil kalır ama o kapı kırmızıya döner.

- **Ortak ihtiyaç aşağıda durur.** `keys.ts` anahtar üretir ki motorun dosyaları ile `rules.ts` birbirini çağırmasın, paketin index'i onları yeniden dışa aktarır ve çağrı yerleri değişmez. `subjects.ts`, `blocks.ts` ve `names.ts` aynı sebeple yaprak: `pure/entities/` zaten `pure/constraints/`'i çağırıyor, ikisinin ihtiyacı ikisinin de altında durmalı.
- **Yalnız tip alınır.** `rules.ts` `occupancy.ts`'ten yalnız `Index` tipini, `pure/entities/rows.ts` `import.ts`'ten yalnız satır tiplerini `import type` ile alır, derlemede silinir. `import.ts` `makeShort`'u `pure/entities/`'ten alıp yeniden dışa aktarır, kısaltmanın tek evi var.
- **State bilinmez, ham metin taşınır.** `library.ts` ve `libraryStore.ts` State'in ne olduğunu bilmez: ham string alıp verir, ayrıştırmayı `parseState.ts` yapar ve depo tarafını `planStore.ts` sürer. `bundle.ts` de öyle, içindeki her planı ham `unknown` olarak verir ve bozuk girdi kurallarını `normalizeLibrary()`'ye devreder. Üçü de `library.test.ts`'in katman sınırları bölümünde ölçülüyor, çünkü bir dosyanın neyi söyleyebileceği çalışma zamanında görünmez.
- **Anahtarlar bir yaprakta.** Tercih anahtarları ve tablodaki adları `preferenceKeys.ts`'te düz yazılı, `BASE_KEY`'den türetilmez. `storageReport.ts` onları sahipleri olan `changelog.ts` ya da `programColor.ts`'i import etmeden listeler, sahipler de anahtarı aynı yapraktan alır.

`Commands.tsx` `App`'te değil ayrı bir dosyada, çünkü komutların yarısı
`useInspect()` çağırıyor ve o kanca yalnız `InspectorProvider`'ın içinde çalışıyor,
`App` ise o provider'ı çizen bileşen.

### Doğrudan DOM'a yazma deseni

`drag.ts`, `gridChrome.ts`, `gridFit.ts`, `poolSplit.ts` ve `rowDrag.ts` aynı deseni izler:
dinleyiciler bir kez bağlanır, `pointermove` sırasında React durumuna yazılmaz,
DOM'a ya da tek bir custom property'ye yazılır, ve React'e yalnız sonuç bildirilir.
Sebep performans değil doğruluk: sürükleme sırasındaki bir yeniden çizim
sürüklemeyi koparıyor (tuzak 1), ve iki bin hücrelik bir ızgarayı her karede
yeniden çizmek imleci takılır hâle getiriyor. Sürüklemenin hedef satırı, bırakma
önizlemesi ve hayaleti de React prop'u değil, `drag.ts`'in doğrudan yönettiği
DOM.

Kural React'i tanımamak değil, hareket sırasında React'e yazmamak, ve beşi tam
bu noktada ikiye ayrılıyor: `gridChrome.ts`, `gridFit.ts`, `poolSplit.ts` ve `rowDrag.ts` bir
HTML elemanı alıp sökme fonksiyonu döndürür ve React'i hiç import etmez,
`drag.ts` ise bir kanca olduğu için `useCallback`, `useEffect` ve `useRef` alır.
Bu bir ihlal değil, `useDrag`'in bir bileşenin içinden çağrılmasının bedeli:
sürükleme boyunca yazdığı tek şey yine DOM. Sınır o yüzden "React import
edilmesin" diye ölçülemez, "`pointermove` sırasında durum güncellenmesin" diye
ölçülür.

### Uzun ömürlü durum `App`'te

Sekme değişince bileşen sökülür ve `useState` içindeki her şey gider (tuzak 18).
Bu yüzden baskı sayfa seçimi, çözücü koşusu (`useSolver`), klasör (`useFolder`) ve
her sekmenin pozisyonu (`toolState.ts`) `App`'te yaşar. Şerit `<main>`'in üstünde
durduğu için onu gösteren durum da orada olmalı.

### Çözücü kısıt mantığını yeniden yazmaz

`solver.ts` her yasallık sorusunu `blocker()`'a sorar, yani sürüklemeyi yargılayan
fonksiyonun kendisine. Kendine ait olanların hepsi aramayla ilgili: her dersin
arama başlamadan hesaplanan tavanı (tuzak 26), tam dolu bir sınıfın boş kalamayacak
hücrelerini soran pay denetimi (`coverable`, tuzak 122), takıldığında sebebi söyleyen
sayım (`shortfall.ts`), ve üç aşama. Önce
geri sarmalı bir arama kurar. Izgara `STALL_LIMIT` kadar düğüm iyileşmezse ya da
ağaç tükenirse en iyi ızgara bir onarım aşamasına geçer: yersiz bir blok en az
blok iten hücreye konur, itilenler sıraya girer. Onarımın itmek için saydığı
günlük sınırlar (aynı ders günde, öğretmen günde) kendi hesabı, ama son söz yine
`blocker()`'da: onun hayır dediği bir hamle yapılmaz. Onarım rastgeleliği tohumlu
bir üreteçten alır, yani aynı girdi aynı programı verir. Bulunan yasal hafta son olarak
bir iyileştirme geçişinden geçer (`improve.ts`): aramanın koyduğu blokları taşıyıp takas ederek (sabit ve tutulan hücreler yerinde)
boşlukları ve Uyar kurallarını azaltır, her konan bloğu yine `blocker()`'a sorar ve
haftayı hiç kötüleştirmez.

Bir ders blok boyu başına bir iş kalemine ayrılır, yani en çok üçe (`solver.ts`
`[3, 2, 1]` üstünde dönüyor), çünkü aramanın sayaçları (aday hücre kümesi, MRV,
ileri kontrol) elindeki blokların eşit boylu olduğunu varsayıyor. Kalemler aynı
sınıfı paylaştığı için `neighbours` onları birbirinin komşusu yapar. Yeniden
başlatmada ne kadarının dizildiği donmuş ızgaradan `placedBlocks()` ile boyuna
göre sayılır, `placedHours`'tan türetilmez, çünkü bir dersin kalemleri tek bir
sayıyı paylaşamaz.

`place()` her çağrıda sözlüğü kopyaladığı için aramanın iç döngüsüne pahalı. Onun
yerine `pure/constraints/`'teki `occupy` ve `vacate` kullanılır, `place()` ile
`buildIndex()` ikilisinin yerinde çalışan hâli. İkisinin sapmadığı
`constraints.test.ts`'te sabitleniyor.

Çözücü ana iş parçacığında dilim dilim koşar. Ayrı bir parça (chunk) olarak
derlenen bir worker tek dosyaya girmiyor (tuzak 19). Öneri araması ise worker'da
koşuyor, çünkü onun worker'ı ayrı bir parça değil, sayfanın kendi betiği:
aşağıda.

### Öneri araması kısıtları ikinci kez yazar, ama son söz yine `blocker()`'da

Yukarıdaki kuralın tek bilinçli istisnası `pure/relax/`. Kurulamayan bir haftada neyin
en az değişmesi gerektiği sorusu bir yerel aramayla cevaplanamadı (babanın verisinde
12 saat buldu, en küçüğü 4), bu yüzden hafta bir SAT formülü olarak yeniden
yazılıyor (`sat.ts`): blok başına başlangıç değişkenleri, sınıf, öğretmen ve
derslik saati başına "en fazla bir", günlük sınırlar için sayaçlar. Bu, kısıtların
ikinci bir yazımı ve ikisi ayrışabilir. Karşılığı şu: hiçbir öneri gösterilmeden
önce `verifySuggestion` onun haftasını değişmiş verinin üstünde `blocker()`'a
(her blok kaldırılıp yeniden sorulur) ve `rules.ts`'e sorar, ve ikisinden biri
itiraz ederse öneri atılır. Formül yanlışsa sonuç "öneri yok" olur, yanlış bir öneri
olmaz. Sınıfın ve dersliğin kapalı saati için bir `Relaxation` türü yok, yani hiçbir
öneri onları açamaz.

Arama da çözücü gibi dilimlenir ve sayarak durur: yol başına bir çatışma bütçesi
(`FAMILY_CONFLICTS`), saat yalnız genel bir tavan. Aynı veri her makinede aynı
öneriyi verir. Daha ucuz bir hafta önce en iyi haftanın yakınında aranır: iki,
üç ya da dört gün ve iki sınıfın bütün haftası serbest, gerisi yerinde. Bir tur
boyunca hiçbir komşuluk iyileştirmezse bütün hafta sorulur. Bulunan hafta ilk tur
bitince gösterilir, arama sürerken satır yerinde güncellenir.

Yollar ayrı worker'larda koşar (`relaxPool.ts`). Derlenmiş sayfanın tek satır içi
betiğinde `import` ya da `export` yok (ölçüldü), yani aynı metin klasik bir
worker olarak da koşar. `main.tsx` belge yoksa arayüzü değil `serveRelax()`'ı
başlatır, ve üstündeki modüllerin hiçbiri yüklenirken belgeye dokunmuyor
(ölçüldü: worker'daki ilk hata `main.tsx`'in gövdesindeydi). Dosyaya bir bayt
eklenmiyor. Satır içi betik yoksa (geliştirme sunucusu), Worker yoksa, ya da
worker beş saniyede cevap vermezse arama eskisi gibi ana iş parçacığında koşar.

Hatların biri bekler. Karma iki yol en az saat yolunun haftasından başlar, çünkü
kendi başlarına başlayınca çok daha kötü bir hafta bulurlar. Yedi worker varsa
(sekiz çekirdek) kendi hatlarında o yolun ilk haftası gelene kadar işsiz durur,
sonra onu `seed` olarak alırlar. Daha az worker'da en az saat yolunun hattında
onun arkasından gelirler. Bir cevaptan sonra kendi eski haftaları varsa
beklemezler.

Exe'de OR-Tools varsa (`cpsatOr`, 2026-11-16) arama iki adımdır ve her adımda
CP-SAT ile bizim arama yan yana koşar. Önce bizim arama üç öğretmen saati yolunu
tek formülde arar, CP-SAT aynı anda en az saati takılan haftadan. Sonra CP-SAT
modellediği dört yolu (`cpNative`) bizim haftalardan başlayarak, bizim arama
geri kalan yolları en az saat haftasından başlayarak arar. Bizim yollar
`handOff` ile ilk haftalarının yakınında kalır, ispatı CP-SAT'a bırakır. İki
çekirdekte CP-SAT bir soruya en çok altı saniye bakar, hiç hafta bulamazsa tam
süreyle bir kez daha. Kütüphane yoksa bugünkü arama aynen koşar.

### Exe bir adaptör takar

Exe hiçbir şeyi yeniden yazmaz. `folder.ts` dosya adlarının, günlük yedeğin ve
budamanın tek evi, `desktop.ts` beş Tauri komutunu bir `FileSystemDirectoryHandle`
kılığına sokar ve `saveInto()` exe'de olduğu gibi koşar. Rust'ta yalnız tarayıcıda
karşılığı olmayan şey var: hangi klasör, ve bir adın gerçekten bir ad olduğunu
doğrulayan kapı (`safe_name`). `src/platform/exe/desktop.test.ts` gerçek `saveInto()`'yu
adaptörün üstünde koşturur.

Kapanış da Rust'ta tutulur (TODO TB7, 2026-10-24): pencere kapatılmak istenince
`lib.rs` kapanışı durdurur ve sayfaya `kapaniyor` olayını yollar; `App.tsx` deponun
bekleyen kaydını (`park`) ve klasörün bekleyen yazımını (`useFolder`'ın `flush`'ı) yapıp
`kapanabilir` komutunu çağırır (`desktop.ts`'in `onDesktopClose`'u), pencere ancak o zaman
gider. Cevap gelmezse 5 s sonra yine gider. Bir tarayıcı sekmesinde bunun karşılığı yok:
kapanan sekme eşzamansız bir yazımı beklemez.

E-posta da öyle (TODO B3.4): sayfa `mailto:`'yu kurar, `mail.rs`'in `eposta_ac`'ı onu
kabuğa verir. Windows'ta önce `AssocQueryStringW` varsayılan bir e-posta programı var mı diye
sorulur, çünkü yokken `ShellExecuteW` başarı döner ve Windows'un "nasıl açılsın" seçicisini
(OpenWith) açar (runner'da ölçüldü, 2026-10-24); seçici program sayılmaz, komut satırı
olmayan paketli bir uygulamanın (yeni Outlook, Posta) COM işleyicisi ya da ProgID'si sayılır
(ölçülmedi). Komut yalnız `mailto:` ile başlayan, yalnız `encodeURIComponent`'in ürettiği
karakterleri ve `:@?&=` taşıyan ve sınırdan kısa bir adresi kabul eder, yani "herhangi bir
dosyayı aç"a dönüşemez ve bir `"` programın komut satırına giremez. Hiçbir şey gönderilmez.
WhatsApp'ın `whatsapp_ac`'ı aynı kabuk çağrısıdır, e-posta programı sorulmadan: yalnız
`https://wa.me/` ve ardından rakamla başlayan, aynı karakterlerden bir adresi varsayılan
tarayıcıya verir; exe penceresi WhatsApp'ın sitesine dönüşmez.

`isDesktop()` bir derleme bayrağı değil özellik tespiti, çünkü dört teslim yolu
aynı `dist/index.html`'i taşıyor ([BUILD.md](BUILD.md)).

Aynı kaynak Mac'te `Mozaik.app`'e (`update_mac.rs`) ve Linux'ta bir AppImage'a
(`update_linux.rs`) derleniyor; ikisi de manifestten yalnız kendi dosyasını indirip kendini
güncelliyor. Bu makinede derlenen Linux ikilisi (AppImage değil) yalnız geliştirme ve test
için: `update.rs`'in `self_update_here()`'ı onun indirmesini ve takasını reddeder, çünkü
manifestte onun dosyası yok ve Windows exe'sini kendi üstüne yazardı (tuzak 126).
