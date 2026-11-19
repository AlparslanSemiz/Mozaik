# Veri

Kaydedilen verinin şekli, şema göçü, depolama anahtarları, dosya biçimleri ve kısıt kuralları.

Tam hâli `src/leaf/model/types.ts`'te. Değiştirmek pahalı: yerleşim anahtarları, yedek
dosyaları ve localStorage içeriği bu şekle bağlı, o yüzden değiştirmeden önce
düşünülür.

## State

```ts
State {
  schemaVersion: 20
  settings: Settings
  rooms: Room[]
  teachers: Teacher[]
  classes: ClassGroup[]
  lessons: Lesson[]
  unavailable: Record<`${entityId}|${day}|${hour}`, 1>   // öğretmen, sınıf ve derslik
  programs: ProgramVariant[]                           // aynı okulun program alternatifleri
  activeProgramId: Id                                  // ekranda, Kontrol'de ve kâğıtta olan
  answers: { accepted: Relaxation[]; refused: Refusal[] }   // öneriye verilen cevaplar
  relations: Relation[]   // iki ders arasındaki kural: aynı gün olmasın
  dated: { absent: Absence[]; covers: Cover[] }   // taban haftanın üstünde tarihli katman (v18)
}
Absence    { id, from, to }                    // öğretmen ya da sınıf, 'YYYY-AA-GG', iki uç dahil
Cover      { date, classId, hour, teacherId, to? }  // o tarihte o saate kim girer; null = boş geçsin; to = o gün o saate taşındı
ProgramVariant {
  id, name
  placements: Record<`${classId}|${day}|${hour}`, lessonId>
  pinned:     Record<`${classId}|${day}|${hour}`, 1>   // sabitlenmiş hücreler
  study:      Record<`${teacherId}|${day}|${hour}`, 1> // öğretmenin soru çözüm saatleri (v20)
}
Settings {
  schoolName: string
  days:   Day[]
  hours:  string[]       // ders etiketleri, uzunluğu günlük ders sayısı
  bell:   Bell           // saatler hesaplanır, tek tek saklanmaz
  limits: Limits         // okul geneli sınırlar
  rules:  Rules          // her sınır için 'off' | 'warn' | 'block'
  subjects: string[]     // okulun branş listesi, tamamı saklanır
  subjectShorts: Record<string, string>   // yalnız değiştirilen kısaltmalar
}
Day        { name, longBreakAfter }             // 5 = öğle arası 5. dersten sonra, 0 = yok
Bell       { start, lessonMinutes, breakMinutes, longBreakMinutes }
Limits     { maxConsecutive, maxPerDay, minPerDay, maxSameLessonPerDay,
             maxGapsTeacher, maxGapsClass }     // 0 = sınır yok, iki boşluk alanı hariç
Room       { id, name }
Teacher    { id, name, short, subject, subject2, gender, color, limits, email }
             // limits: { maxConsecutive, maxPerDay, minPerDay }, null = okul varsayılanı
ClassGroup { id, name, roomId, color, maxSameLessonPerDay }
Lesson     { id, classId, teacherId, weeklyHours, blocks, second, maxPerDay }
```

Alanların anlamı:

- `Teacher.subject2` öğretmenin ikinci branşı ya da `''`. `''` bir değer, eksik veri değil: listelerin çoğu tek branşlı ve bu da veri.
- `Teacher.email` öğretmenin haftasının gönderileceği adres ya da `''` (v17, TODO B3.4). Kişisel veri: plan dosyasıyla, her yedekle ve paylaşılan her dosyayla birlikte taşınır (kullanıcının kararı, 2026-10-24: State'te). Yazıldığı gibi saklanır; yalnız satır sonu ve denetim karakteri düşer, okuyucuda da `sanitize()`'da da (`cleanEmail`), çünkü bir `mailto:`'da satır sonu adresi bitirip başka bir şey başlatır. Tek bir adrese benzeyip benzemediği (`looksLikeEmail`) saklamayı değil, Çıktı'daki düğmeyi belirler. Mozaik hiçbir şey göndermez: adres yalnız kullanıcının kendi e-posta programının açtığı bir `mailto:`'ya girer.
- `Teacher.phone` öğretmenin WhatsApp numarası ya da `''` (v19, TODO B3.4). Kişisel veri, `email` gibi taşınır. Yazıldığı gibi saklanır ama yalnız numaranın yazıldığı karakterler kalır (rakam, boşluk, `+ ( ) - .`, en çok 32), okuyucuda da `sanitize()`'da da (`cleanPhone`). WhatsApp'ın okuyacağı biçime (`whatsappNumber`: başında 0 olan 11 hane ya da 5'le başlayan 10 hane Türkiye'nin, gerisi `+` ya da `00` ile) yalnız düğme çevirir. Numara hiçbir yere gönderilmez: yalnız kullanıcının tıkladığı bir `https://wa.me/` bağlantısına girer.
- `Teacher.gender` `''`, `'k'` ya da `'e'`. Listelerde sıralama ve gruplama için, kâğıda çıkmaz. Bir boolean değil, çünkü boolean ikisinden birini varsayılan seçip herkese sessizce atardı.
- `Teacher.color` ve `ClassGroup.color` paletin indeksi, bir hex değer değil.
- `ClassGroup.roomId` sınıfın sabit dersliği. `null` ise derslik çakışması denetlenmez.
- `ClassGroup.maxSameLessonPerDay` ve `Lesson.maxPerDay` günlük sınırın katmanları, `null` bir üstteki katmanı kullan demek.
- `Lesson.weeklyHours` 1'den küçük olamayan bir tam sayı. Üst sınırı `WEEK_CEILING` (7 gün × 16 saat, ayarların kurabileceği en büyük hafta) ya da haftanın kendi gün × saati, hangisi büyükse; okuyucu, `sanitize()` ve ders düzenleme bu aralığa kırpar, ders hiç düşmez (`clampWeeklyHours`, TODO TB6). Excel'den yapıştırmada `WEEK_CEILING`'in üstündeki saat okunmaz, satır uyarıyla atlanır (TB9). Sınır bilerek haftanın kendi boyu değil: hafta küçülüp program yeniden açılınca sığmayan her dersin saati düşer, hafta büyüyünce geri gelmezdi (tuzak 5).
- `Lesson.blocks` birden uzun blokların listesi, büyükten küçüğe. Her eleman 2 ya da 3, toplamı `weeklyHours`'u geçmez, kalanı tek saat: 9 saat ve `[3, 2]` 3+2+1+1+1+1 demek. Karar veren tek yer `blocks.ts`'teki `clampBlocks`.
- `answers`, babanın öneri paneline verdiği cevaplar (TODO B5.11):
  - `accepted`: "Olur" dediği değişiklikler. Sonraki arama onları yapılmış sayar ve bedel saymaz.
  - `refused`: "Olmaz" dedikleri. Her arama onlardan uzak durur. Bir öğretmen saatine dört türde denebilir: yalnız bu saatler, bütün gün, günde en fazla N saat, öğretmene hiç dokunma.
  - Planın verisi, çünkü öğretmenlere sormak günler sürüyor ve program kapanınca cevaplar gitmemeli (kullanıcının kararı, 2026-09-25).
  - Yeni bir cevap onunla çelişen eskisini geri alır (`answerYes`, `answerNo`).
  - Bir öneri uygulanınca "Olur"lar verinin kendisi olduğu için silinir, "Olmaz"lar kalır.
  - Silinen bir öğretmenin, dersin ya da günün cevabı `sanitize()` ile düşer. Gün listesi değişince `remapDays()` cevabı da kaydırır.
- `relations`, iki ders arasındaki kurallar (aSc'nin Planlama İlişkileri, TODO B5.3). Bugün tek tür var, `notSameDay`: iki ders aynı güne konmaz.
  - İki yönlü: ilişki iki uçtan da okunur (`notSameDayOf`), aynı çift bir kez söylenir (`addNotSameDay`).
  - Sert bir kural: çözücü ve öneri araması onu hiç çiğnemez, onu çiğneyecek bir bırakma reddedilir. Dersler yerleştirildikten sonra eklenen ve çiğnenen bir ilişki Kontrol'de ihlal olarak listelenir, dersler yerinden oynatılmaz.
  - Öneri araması onu esnetilebilir bir yol saymaz.
  - Silinen bir dersin (sınıfıyla ya da öğretmeniyle birlikte silinenin de) ilişkisi `sanitize()` ile düşer, iki ucu aynı ders olan ya da tekrarlanan bir çift de.
- `dated`, taban haftanın üstünde tarihli katman (v18, ikame ve hafta istisnası, DECISIONS 2026-11-16 "İkame"):
  - `absent`: bir öğretmen ya da sınıf, `from`'dan `to`'ya (yerel takvim günü, iki uç dahil) gelmiyor. Gelmeyen sınıf gezi ya da sınav haftası: o günlerde dersleri ikame istemez, öğretmenleri boş sayılır.
  - `covers`: o tarihte bir sınıfın bir saatine kimin girdiği; `teacherId: null` "boş geçsin", `to` ile birlikte ders yalnız o tarih aynı günün `to`. saatine taşındı (hafta istisnası). Gelmeyeni olmayan bir derse de yazılabilir. Yer anahtarı değil tarih: hangi gün sütunu olduğu kayıtlı gün ADINDAN okunur (`WEEK`, Türkçe saklanır), yeniden adlandırılmış bir günün tarihi yoktur.
  - Taban hafta, Kontrol ve çözücü bu katmanı okumaz, ızgara yalnız salt okunur "haftanın görünüşü"nde (`weekView`, bellekte bir kopya); geçen bir tarihin kaydı silinmez, yalnız artık bir şey değiştirmez, ve ikameler öğretmenin adalet sayısı (`coverCount`) olarak kalır.
  - Bir yokluk silinince, kısalınca ya da başka güne taşınınca kaybettiği günlerin o kişiye ait kayıtları da düşer, yoksa ikame sayısında kalırdı.
  - Silinen öğretmenin ya da sınıfın yokluğu, sınıfı, saati, `to` saati ya da yerine gireni silinen kayıt `sanitize()` ile düşer; okunamayan tek bir kayıt (tarih değil, `from > to`, saat sayı değil) okurken tek başına düşer.
- `ProgramVariant.study`, öğretmenin soru çözüm saatleri (v20, plan: `docs/plan-elle-duzeltme-soru-cozum.md` B):
  - Ders değil ayrı bir katman: anahtar sınıf değil **öğretmen**, yani hiçbir sınıfı meşgul etmez ve öğrenci programında yoktur. Ders sayısına, sınırlara, pencere sayımına ve yük hesabına girmez. Çözücü yerleştirmez, baba öğretmen görünümünde elle koyar.
  - Öğretmenin kapalı saati gibi okunur: o saate öğretmenin dersi bırakılamaz (ret "<Ad> o saatte soru çözümünde"), `Kalanı diz` o saati boş bırakır. Dersi olan hücreye soru çözümü konamaz.
  - Program alternatifine ait, yerleşim ve sabitleme gibi. Silinen öğretmenin, kalkan günün ya da saatin anahtarı `sanitize()` ile düşer; gün listesi değişince `remapDays()` kaydırır, ve Zil/günler önce `settingsLoss()` ile sayıp sorar (tuzak 5).
- `Lesson.second` dersin öğretmenin ikinci branşından mı verildiği. Öğretmenin ikinci branşı silinince `sanitize()` onu `false` yapar, yoksa ders kimsenin vermediği bir branşı iddia ederdi.

### Varsayılanlar

Yeni bir proje (`pure/entities/`) Salı'dan Pazar'a altı günle (Pazartesi yok) ve günde
12 dersle doğar. Zil 09:00'da başlar: 40 dakika ders, 10 dakika teneffüs, 30
dakika öğle arası. Öğle arası hafta içi 5. dersten, Cumartesi ve Pazar 6. dersten
sonra, ve iki desende de 12. ders 19:10'da biter. `bell.test.ts` bunu açıkça iddia
eder.

Bütün sınırlar 0, yani sınır yok: bir sayıyı tahmin edip koymak yerine baba kendi
sayılarını giriyor. Kural seviyeleri: art arda, günde en fazla ve aynı dersten
günde en fazla `block`, günde en az `warn`, iki boşluk kuralı `off`, çünkü hiç
istemeyen bir okul yeni uyarılarla uyanmamalı. Branş listesi boş başlar.

## Şema sürümleri ve göç

| Sürüm | Değişen |
|---|---|
| v1 | Türkçe alan adları |
| v2 | İngilizce alan adları |
| v3 | `Day` nesneleri, zil saatleri, sınırlar ve kurallar |
| v4 | `settings.subjectShorts` |
| v5 | `ClassGroup.color` ve `settings.subjects` |
| v6 | `Teacher.gender` |
| v7 | `Lesson.pairs`, `blockSize`'ın yerine |
| v8 | `Teacher.subject2` ve `Lesson.second`: bir öğretmen iki branş verebilir |
| v9 | `Lesson.blocks`, `pairs`'ın yerine: blok 2, 3 ya da 4 saat |
| v10 | `pinned`: sabitlenmiş hücreler |
| v11 | `ClassGroup.maxSameLessonPerDay`: günlük sınıra bir orta katman |
| v12 | yerleşim ve sabitlemeler adlı program alternatiflerine taşındı |
| v13 | dört saatlik blok kaldırıldı, eski her 4 bir 3 ve örtük bir tek saat oldu |
| v14 | `Limits.maxGapsTeacher` ve `maxGapsClass`: boşluk kuralı, eksik alan 0 ve `off` |
| v15 | `answers`: öneriye verilen Olur ve Olmaz cevapları; eksik alan boş, okunamayan tek bir cevap tek başına düşer |
| v16 | `relations`: iki dersin aynı güne konmaması; eksik alan boş, okunamayan tek bir ilişki tek başına düşer |
| v17 | `Teacher.email`: öğretmenin adresi; eksik ya da metin olmayan alan `''`, satır sonu ve denetim karakteri düşer |
| v18 | `dated`: tarihli gelmeyenler ve ikameler; eksik alan boş, okunamayan tek bir kayıt tek başına düşer |
| v19 | `Teacher.phone`: öğretmenin telefonu; eksik ya da metin olmayan alan `''`, numara karakteri olmayan düşer |
| v20 | `ProgramVariant.study`: öğretmenin soru çözüm saatleri; eksik ya da metin olmayan alan boş sözlük, öğretmeni ya da günü olmayan anahtar düşer |

`parseState` v1'i v2'ye, v2'yi v3'e taşır. v3'ten v20'ye her sürüm tek bir
okuyucudan geçer, ve `readLessons()` her tarihsel ders biçimini tek yerde çevirir:
v1'den v6'ya `blockSize`, v7 ve v8'de ikili blok sayısı `pairs`, v9'dan v12'ye
doğrudan `blocks`, ve v13'ten beri eski her 4 bir 3 olur. Kimlikler, gün
indeksleri, program alternatifleri, yerleşimler ve sabitlemeler olduğu gibi
geçer. Yalnız bir koşunun içindeki blok sınırı yeniden okunur, ve hiçbir sert
kısıt o sınıra bakmaz (tuzak 75). Bilinmeyen, ileriki bir sürüm `null` döner,
tahmin edilmez. Üst çubuk o dosyaya "okunamadı" değil "daha yeni bir sürümle yazılmış" der (`readPlanFile()`).

Bu bilgisayarın deposundaki bir plan üç cevaptan birini verir: yok, okundu, okunamadı
(`readStoredPlan()`). Okunamayan daha yeni bir sürümün planı, yarıda kesilmiş bir metin ya da
`parseState`'i attıran bir gövde olabilir. Okunamayan anahtar dondurulur: açılışta, plan
geçişinde ve silmeden sonra açılan planda ekrana boş bir yer tutucu gelir, kırmızı şerit
nedenini söyler, ve ne otomatik kayıt ne klasör o anahtarın üstüne yazar. Dondurmayı yalnız
kullanıcının açık bir eylemi kaldırır: "Dosyadan aç" ya da "Her şeyi sil" ile o planın yerine
bir şey koymak, planı Planlar'dan silmek, ya da "Bütün planları dosyadan aç". 2026-10-24'e kadar
okunamayan plan "yok" sayılıyordu ve 400 ms sonra boş plan üstüne yazılıyordu (denetimin A1'i,
tuzak 153).

v5'ten önceki bir yedeğin branş listesi `defaultSubjects()`'e düşer, çünkü
listeden önce yazılmış bir dosya öğretmenlerinin taşıdığı branşları kaybetmemeli.
Bu iki yerde yapılıyor: `parseState` ve `migrateV2toV3`.

**Eski bir kopya yeni dosyayı açınca.** Bir alan sürüm artırılmadan eklenseydi eski kopya
dosyayı açar, alanı tanımadığı için okumaz ve ilk otomatik kayıtta silerdi. Bu yüzden her yeni
alan sürümü artırır: v17'lik bir program v18 dosyasını "daha yeni bir sürümle yazılmış" diye
reddeder, depodaki planı dondurur ve hiçbir şeyin üstüne yazmaz (`readStoredPlan`,
`readPlanFile`). Bedeli: v18 yazan bir program bir kez kaydettiyse, tarihli kaydı olmasa da,
o plan eski kopyada güncelleme ister.

**Şema değişince** sürüm artırılır, göç kodu yazılır, ve hem birim hem E2E testi
eklenir, çünkü açılamayan eski bir yedek kaybolmuş veri demek. `parseState.ts`'teki
kabul listesine bir önceki sürümün numarası elle eklenir: `parseState`
`SCHEMA_VERSION`'a değil o listeye bakıyor, ve v20 çıkarılırken `version === 19` bu yolla eklendi. Bu adımı ölçen test bir sayı
adlandırmıyor, `SCHEMA_VERSION - 1`'in okunabildiğini soruyor (tuzak 97).

## Planlar ve program alternatifleri

Bir plan bir program demek: kendi okulu, kendi öğretmenleri, kendi ızgarası.
Planlar `library.ts`'te tutulur ve plan kimliği State'e konmuyor, yani bir yedek
dosyası hâlâ tek bir plandır ve plan eklemek şemayı değiştirmez. Taslak ayrı bir
varlık değil, `PlanInfo.draft` bayrağı taşıyan ve yerleşimi boşaltılmış bir plan.
Plan değiştirmek geri al yığınını sıfırlar, çünkü bir planın hamlesi başka bir
plana uygulanamaz, ve geçişten önce bekleyen kayıt hemen yazılır (tuzak 28).

Bir planın içinde program alternatifleri var (v12): aynı okulu, öğretmenleri ve
dersleri paylaşan ayrı ızgaralar. Yerleşimler ve sabitlemeler alternatife ait,
ve ekranda, Kontrol'de ve kâğıtta olan `activeProgramId`. Alternatif eklemek, adlandırmak
ya da silmek geri al geçmişinde sıradan bir adımdır, bir alternatife geçmek adım değildir ama
geçmişi de silmez (2026-11-15'e kadar üçü de geçmişi temizliyordu): geçmiş bütün durumları
tuttuğu için geri almak bir hamleyi başka bir alternatife uygulamaz, o alternatifi
değişikliğiyle birlikte geri getirir.

Geçici görünüm (soluklaştırılan ya da gizlenen satır ve günler) 2026-11-16'da kalktı
(Sadeleşme K7). Yalnız bellekte tutulduğu için hiçbir dosyada ya da depoda izi yok.

## Değişmeyen kimlikler

Program Mozaik adını aldığında aşağıdaki adlar bilerek eski kaldı. Hepsi verinin
bulunduğu yeri söylüyor, ve kimliği değişen bir veri silinmiş sayılır.

| Kimlik | Nerede | Değişirse |
|---|---|---|
| `ders-programi*` localStorage anahtarları | `library.ts` (planlar), `preferenceKeys.ts` (tercihler) | kayıtlı planlar ve tercihler programda görünmez olur |
| `ders-programi-YYYY-AA-GG-SSDD.json`, `ders-programi-tumu-…`, `ders-programi-YYYY-AA-GG.json` | `library.ts`, `folder.ts` | budama kalıbı eski günlük yedekleri tanımaz ve birikirler |
| `Belgelerim\Ders Programı` | `lib.rs`'in `FOLDER`'ı, `desktop.ts`'in `EXE_FOLDER`'ı | exe eski yedeklerini bulamaz |
| `com.dersprogrami.arac` | `tauri.conf.json`'ın `identifier`'ı | WebView2 profili, yani exe'nin localStorage'ı başka bir klasöre gider ve program boş açılır (tuzak 95) |
| `ders-programi-klasor` | IndexedDB, `folder.ts` | seçilen klasörün tutamağı kaybolur |

Depo adı da bu listedeydi ve yeniden adlandırıldı, bedeli tuzak 106'da. Yedek
dosya adının `Mozaik-*` olup olmayacağı TODO §8'de açık bir soru.

## Depolama anahtarları

| Anahtar | Ne tutar |
|---|---|
| `ders-programi` | "1" kimlikli planın State'i (tarihsel anahtar, tuzak 29) |
| `ders-programi-plan-<id>` | öteki planların State'i |
| `ders-programi-planlar` | plan listesi: `{ activeId, plans: [{ id, name, draft }] }` |
| `ders-programi-yedek-0`, `-1`, `-2` | oturum yedekleri, açılıştaki plana ait |
| `ders-programi-silmeden-once` | son sorusuz silmeden önceki açık plan: `{ planId, at, label, state, seen? }` (TODO SD1) |
| `ders-programi-gunluk-YYYY-AA-GG-<plan>` | o planın o günün sonundaki hâli, planın anahtarındaki metin olduğu gibi; bugünün kopyası bir dönüşten önceki hâl (Eski hâline dön, K8) |
| `ders-programi-gunluk` | her planın son kaydedildiği gün: `{ [planId]: 'YYYY-AA-GG' }` |
| `ders-programi-tema` | tema |
| `ders-programi-dil` | arayüz dili |
| `ders-programi-kenar` | kenar çubuğu tercihi, ray kalktığı için tarihsel |
| `ders-programi-olcek` | yazı büyüklüğü (`--ui-scale`) |
| `ders-programi-yogunluk` | ızgara yoğunluğu, 2026-11-16'dan beri okunmuyor (K6); eski bir kopyanın yazdığı değer yerinde kalır ve tabloda görünür |
| `ders-programi-program-rengi` | Program kartlarını boyayan varlık |
| `ders-programi-arayuz-yogunluk` | arayüzün yoğunluğu, aynı sebeple tarihsel |
| `ders-programi-havuz` | havuz çekmecesi açık mı |
| `ders-programi-havuz-boy` | havuz çekmecesinin boyu, rem |
| `ders-programi-serit` | düğme satırı açık mı |
| `ders-programi-serit-gizle` | şerit kaydırınca gizlensin mi |
| `ders-programi-musaitlik-saat` | Müsaitlik'te saatlerin gösterilmesi, 2026-11-16'dan beri okunmuyor (K1, sekme kalktı; kişi sayfası saati hep gösterir); tarihsel |
| `ders-programi-hareket` | hareket (`tam`, `az`, `kapali`) |
| `ders-programi-tanitim` | örnek veri teklifi görüldü mü |
| `ders-programi-ilk-adimlar` | Okul'daki Başlarken listesi açık mı, daraltılmış mı, kapatılmış mı, ve Yazdır'a basıldı mı; tek bir JSON kaydı |
| `ders-programi-baski` | kâğıt seçenekleri, tek bir JSON kaydı |
| `ders-programi-yenilik-gorulen` | görülen sürüm notu |
| `ders-programi-oneri-olcum` | bu makinedeki son 20 öneri aramasının ölçümü (`relaxLog.ts`); okurken sayıları sayı olmayan satır düşer (TODO RK14) |
| `ders-programi-son-dosya` | son plan dosyasının zamanı ve ondan sonraki ilk değişikliğin zamanı, tek bir JSON kaydı (`fileSaved.ts`) |

Bu listenin tamamı Ayarlar → Hakkında'daki "Veriler nerede" tablosunda görünür, ve
satırları `storageReport.ts` üretir, tercihlerinkini
`preferenceKeys.ts`'teki listeden. `e2e/planlar.spec.ts` sayfanın gerçekten yazdığı
her `ders-programi*` anahtarını o tabloda arar. Yeni bir tercih anahtarı
`preferenceKeys.ts`'e tablodaki adıyla birlikte girer, çünkü tablonun işi
"hepsi burada mı" sorusunda güvenilmek: `ders-programi-baski` haftalarca eksikti,
çünkü ancak biri bir baskı ayarına dokununca yazılıyor.

Yalnız bir oturumu ilgilendiren bir tercih `sessionStorage`'a gider ve bu satır
borcunu doğurmaz. Güncelleme şeridinin `Sonra`'sı böyle: o oturumda bir daha
sorulmaz.

Son plan dosyasının kaydı (`ders-programi-son-dosya`) üst çubuğun ve Ayarlar'ın iki
dosyasında da yazılır. Tarihi Dosyaya kaydet'in ipucunda görünür; seçilmiş bir klasöre
yazılmayan bir tarayıcıda (Firefox, Safari, ya da klasör seçmemiş Chromium) dosyadan sonraki
ilk değişiklik bir haftayı geçince tek bir şerit çıkar, `Sonra` onu o oturum için kapatır.
Sitede iş taşıyan ilk değişiklikte bir kez `navigator.storage.persist()` istenir
(`persist.ts`).

Depo kökene bağlı: aynı tarayıcıda `alparslansemiz.github.io` ile
`mozaik.alparslansemiz.com` iki ayrı depo. Eski adresten yeni adrese geçiş planları bir
paket olarak kopyalar ve yeni adres Bütün planları dosyadan aç'ın sorusuyla sorar
(`move.ts`, [BUILD.md](BUILD.md) "Alan adına geçiş"); eski adresteki anahtarlar yerinde
kalır.

Seçilen klasörün tutamağı localStorage'da değil `IndexedDB['ders-programi-klasor']`'da,
çünkü bir `FileSystemDirectoryHandle` string değil ve onu saklayabilen yol structured
clone. State'e konmuyor: bu bilgisayarda alınmış bir yedek başka bir makineye bir
klasör yolu taşımamalı.

Kâğıt seçenekleri `theme.ts`'te değil `printOptions.ts`'te ve tek bir JSON
kaydında. `platform/prefs/`'teki tercihler ilk boyamadan önce `<html>`'e öznitelik olarak
yazılan düzen değerleri. Kâğıt seçenekleri ise çizim anında bir React prop'u olan
tek bir karar ("kâğıtta ne var"), ve her seçeneğe ayrı bir anahtar, tek bir soru
için ayrı ayrı okuma ve düzeltme demekti.

Havuz boyu piksel değil rem, çünkü `--ui-scale` %150'ye çıkınca sabit piksellik
bir çekmece, içindeki kartlar büyümüşken görsel olarak küçülür. Ayrı bir anahtarda
duruyor, çünkü `ders-programi-havuz`'un anlamı "`kapali` değilse açık" ve içine bir
sayı katmak ayrıştırıcısına ikinci bir dal sokardı. `platform/prefs/` bağımsız tercihleri
bağımsız anahtarlarda tutuyor.

Her tercih `preference.ts`'teki fabrikayla kurulur ve üç sözü tutar. `apply` değeri
`<html>`'e depodan önce ve aynı çağrıda yazar, depo çalışmasa da. Kayıt yoksa ya da
depo okunamıyorsa yedek sorulur, okuma anında ve `normalize`'dan geçmeden, ama
kayıtlı `"0"` ya da `""` yokluk sayılmaz. `normalize` denetimin verdiği tipi de
depodaki dizeyi de kabul eder ve `write` değeri ondan geçirerek saklar. Yedeğin
makineye bakıp bakmaması tercihin kendi kararı: hareket ve dil bakar, tema bakmaz
ve kayıt yoksa açıktır (`platform/prefs/`'teki gerekçe). Sözleşme `src/leaf/preference/preference.test.ts`'te,
her tercihin davranışı `src/preferences.test.ts`'te.

Hareket tercihi bir makine tercihi ve makinenin kendi tercihinin gerisine geçmez:
işletim sistemi "hareketi azalt" diyorsa seçim ne olursa olsun hareket kapalı, ve
ilk okumada kayıt yoksa tercih sistemden türetilir
(`normalizeMotion(raw, prefersReduced)`, [DESIGN.md](DESIGN.md), tuzak 58).

Dersler'in modu ve odağı, havuzun sırası ve süzgeci hiçbir yerde saklanmaz,
`toolState.ts`'te bir pozisyon olarak yaşar ([ARCHITECTURE.md](ARCHITECTURE.md)).

## Dosya biçimleri

```
{ "schemaVersion": 18, ... }   tek plan    ders-programi-YYYY-AA-GG-SSDD.json
{ "bundleVersion": 1, ... }    her plan    ders-programi-tumu-YYYY-AA-GG-SSDD.json
```

Üst çubuk tek planı yazar ve okur. Okurken `parseState`'ten sıkı olan `readPlanFile()`'dan
geçer: öğretmen, sınıf, ders ya da derslik listesinin alanı hiç yoksa (v1'de Türkçe adlarıyla)
dosya "eksik" diye reddedilir, boş bir liste ise geçerlidir. Bu dört listeden birinde kimliği
boş ya da iki satırda aynı olan bir dosya "okunamadı" diye reddedilir (2026-10-24, TODO B7.37),
çünkü yerleşim derse kimliğiyle bağlı; derslik, öğretmen ve sınıf kimlikleri birlikte tek sayılır,
çünkü kapalı saatin anahtarı yalnız kimlik. `parseState` localStorage'ı ve
oturum yedeklerini de okuduğu için hoşgörülü kalır. Yükleme sorusu dosyayı açık planla yan
yana sayar (öğretmen, sınıf, ders, yerleşmiş saat). `schemaVersion`'ı bu programınkinden büyük bir dosya bozuk sayılmaz, "daha yeni bir sürümle yazılmış" diye reddedilir ve programın güncellenmesi söylenir. Paket Ayarlar → Planlar ve yedek'te duruyor,
çünkü bir paketi açmak bu bilgisayardaki bütün planların yerine geçmek demek.
Paket `bundleVersion` taşır, `schemaVersion` değil: zarf ayrı sürümlenir, içindeki
her plan kendi `schemaVersion`'ıyla gelir ve aynı `parseState` göçünden geçer, ama üst
çubuğun kuralıyla okunur (`readBundlePlans`, 2026-10-23, TODO TB8): liste alanı eksik,
bozuk ya da daha yeni bir plan açılmaz ve buradaki aynı kimlikli plan kalır. Açılmayacak
planları onay sorusu sayar; daha yeni bir programın yazdığı planları ayrı sayar ve onlar için
programın güncellenmesini söyler, "eksik ya da bozuk" demez (`newer`, TODO B7.34). Hiçbir plan
okunamıyorsa soru sorulmaz ve hiçbir şey değişmez. Paket olmayan bir dosya "Bütün planları dosyadan
aç"a verilince üst çubuğa yalnız tek bir plansa yollanır (üst çubuğun kendi gerekçesiyle
reddedeceği eksik ya da yeni bir plan da); yarım kalmış ya da JSON olmayan dosya için
"okunamadı" denir (TODO B7.35).
`state`'i nesne olmayan bir girdi de okunamayan plan sayılır (`skipped`). Kimliği olmayan ya da
kendinden önceki bir girdinin kimliğini taşıyan girdi de açılmaz (ilki kalır), ama sessizce
değil: eksik sayısına girer ve onay ile not adını söyler (`dropped`, 2026-11-16). Depo dolduğu için
yazılamayan plan da açılmamış sayılır: buradaki aynı kimlikli plan kalır, yoksa dizine verisiz
satır girmez; hiçbir plan yazılamazsa hiçbir şey silinmez ve not depolamayı söyler.
`bundle.ts` zarfı bilir, State'i bilmez. Paket bir depolama anahtarı değil.
Zarfta isteğe bağlı bir `olcum` alanı da olabilir. O, bu makinedeki öneri
aramalarının ölçümü (`ders-programi-oneri-olcum`), ve babanın gönderdiği dosyanın
aramanın onun makinesinde nasıl koştuğunu söylemesi için orada (TODO B5.11).
`parseBundle` onu okumaz, bu yüzden `bundleVersion` artmadı. İki
biçimin birbirine karışmaması için üç önlem birlikte var (tuzak 30).

Seçilen klasöre bütün planlar yazılır ve her gün için ayrı bir yedek bırakılır
(`ders-programi-YYYY-AA-GG.json`, iş taşıyan son 10 gün). Yedekler ad kalıbıyla budanır,
sayılarak değil: klasör Belgelerim ve orada babanın kendi dosyaları duruyor, "en
yeni ondan gerisini sil" onların da üstünden geçerdi. Kalıba uymayan hiçbir dosyaya
dokunulmuyor, üst çubuğun saatli yedeği (`…-2026-08-26-1430.json`) dahil. Budama yalnız iş
taşıyan (bir öğretmeni, sınıfı, dersi ya da dersliği olan) günlükleri sayar, en yeni onunu ve
onlardan yeni her günlüğü bırakır, ve yalnız o gün iş taşıyan bir yazımdan sonra koşar. İş
taşımayan bir paket yalnız kaybedecek bir şey olmayan yere yazılır: olmayan ya da onun gibi boş
bir dosyaya (`holdsWork()`). Açılıştaki ilk yazım, exe'de de tarayıcıda da, yalnız açık plan
depodan okunduysa yapılır; yoksa ilk değişikliği bekler. Okunamayan bir plan pakete deposundaki
hâliyle girer (daha yeni bir sürümünki JSON olduğu için olduğu gibi), JSON bile değilse klasöre
hiç yazılmaz ve klasör satırı kırmızı olur, planın adıyla (TODO B7.44). 2026-10-24'e kadar exe
boş bir depoyla açılınca boş paketi canlı dosyanın ve günün yedeğinin üstüne yazıyor, budama da
boş günlüğü ona sayıyordu (denetimin A2'si, tuzak 153). Klasöre yazamamak sessiz kalmaz:
klasör silinmiş ya da izin geri alınmışsa satır kırmızı olur ve ne yapılacağını
yazar.

Bu pencerenin depodan OKUDUĞU planlarda hiç satır yoksa (depo boş, açık plan okunamadı ya da
planlar boş; dondurulmuş planlar sayılmaz, çünkü kopyayı açmak buradaki her planın yerine geçer)
klasöre yazılmadan önce klasöre bakılır (`newestInFolder`): canlı dosya, fazla küçülmüş değilse,
yoksa en dolu günlük; bakılırken de hiçbir şey yazılmaz. Orada iş varsa (`workOf`: dört listenin
satırları, öğretmen, ders ve yerleşmiş saatler) klasöre hiçbir şey yazılmaz, Ayarlar'ın klasör
satırı kırmızıdır ve bir şerit dosyanın adını, öğretmen ve ders sayısını söyler,
iki düğmeyle: "Belgelerim'deki son kaydı aç" dosyayı "Bütün planları dosyadan aç" gibi açar (okunamayan
dondurulmuş bir plan anahtarında kalır), "Boş başla" yazmayı serbest bırakır. İş taşıyan bir yazım
canlı dosyanın ya da günün yedeğinin dört liste satırının yarısının altına düşürüyorsa (`shrinks`;
yerleşim sayılmaz, "Programı boşalt" bilerek siler) ikisine de yazılmaz: paket günün kurtarma
dosyasına (`ders-programi-kurtarma-YYYY-AA-GG.json`) gider, budama koşmaz, ve bir şerit iki sayıyı
söyler, iki düğmeyle: "Belgelerim'deki son kaydı aç" klasördeki kopyayı açar (küçük hâl kurtarma
dosyasında ve silmeden-önce yuvasında kalır), "Yeni hâlini asıl dosya yap" bir soru sorup o klasör
için küçülmeyi kabul eder ve hemen yazar. Kabul yalnız o yazım için: sonraki keskin küçülme yine
kurtarma dosyasına gider (2026-11-16'ya kadar kabul oturum boyu sürüyordu, exe'de hiç sıfırlanmıyordu). Budama en
dolu günlüğü (`largest`, eşitlerde en yenisi) hiç silmez. 2026-11-16'ya kadar silinmiş bir profilde
tek öğretmen canlı dosyanın ve günün yedeğinin üstüne yazılıyor, tek öğretmenli günlükler de dolu
sayıldığı için on günde on gerçek yedeğin hepsi budanıyordu (denetim 2026-11-16, tuzak 159).

Sorusuz her silmeden önce (sınıf, derslik, branş, seçenek, öğretmen, ders, `Programı boşalt`),
`Her şeyi sil`, dolu planın yerine örnek okul ve `Dosyadan aç` öncesinde açık plan
`ders-programi-silmeden-once`'ya yazılır; `Yeniden yap` ve yer değiştiren
`Kalanı diz` öncesi de yazılır ama bir silme olmadıkları için sonraki açılışta önerilmez
(`quiet`, 2026-11-16) (tek yuva, boş ve dondurulmuş plan yazılmaz), seçilen
klasörde de günün `ders-programi-silmeden-once-YYYY-AA-GG.json` dosyasına (tek plan dosyası, gün
içinde her silmede yeniden yazılır; budama bunların en yeni on gününü bırakır). Silmeden sonraki ilk otomatik kayıt yuvaya planın o hâlinin parmak izini yazar
(`noteAfter`). Sonraki açılış, yuva açılan plana aitse, görülmemişse, açılan plandan farklıysa ve
plan silmeden sonra değişmemişse (parmak izi tutuyorsa) bir kez bir şerit gösterir; değiştiyse
geri getirmek sonraki işi de silerdi, yuva sessizce kalır. Şerit (nötr, kırmızı değil): "… Son silmeyi geri almak için: Geri getir". Geri getirmek geri
alınabilen bir adım; yerine geçtiği hâl de yuvaya yazılır ama bir daha önerilmez. Depo doluysa
yuva yer açar: kendi yazımı reddedilen yuva silinir (eskisi "son silme" diye önerilmesin), planın
reddedilen otomatik kaydı yuvayı silip bir kez daha dener (`writePlanText`).

**Günlük kopyalar (Eski hâline dön, Sadeleşme K8, 2026-11-16).** Ayar istemez, her
teslim yolunda aynı: exe'nin penceresinin de localStorage'ı var, ve seçilen klasörün
günlük paketleri bundan ayrı ikinci bir kopya. Bir planın yeni bir gündeki ilk kaydı,
kaydetmeden önce, planın anahtarında duran metni (son kaydedildiği günün bıraktığı
hâl) o günün anahtarına olduğu gibi kopyalar; hangi gün olduğunu `ders-programi-gunluk`
söyler (o da yazılamazsa eski kopyalar ona yer açar). Günde plan başına bir yazım ve iş taşıyıp taşımadığını soran tek bir okuma;
boş plan kopyalanmaz. Gün kaydı hiç yokken (bu sürümün ilk açılışı) metnin hangi güne
ait olduğu bilinmediği için kopya alınmaz, ilki ertesi gün gelir. Günün sonu kazanır:
bir dönüşten önce alınan bugünün kopyası ertesi günün ilk kaydında günün son hâliyle
değişir, dönüşten önceki hâl o zaman silmeden-önce yuvasında kalır. Her planın en yeni yedi günü kalır (`DAILY_COUNT`,
`library.ts`); silinen bir planın kopyaları o oturum boyunca kalır (silmenin
`Geri al`'ı planı kopyalarıyla geri getirsin diye) ve sonraki açılışta gün kaydıyla birlikte
silinir (`pruneOrphans`). Geri dönmek önce şimdiki hâli bugünün kopyası yapar (boş değilse,
bugünün eski kopyasının yerine), sonra silmeden-önce yuvasına (önerilmeden) ve seçilen klasöre yazar,
sonra kopyayı geri alınabilen bir adım olarak koyar. Depo dolunca plan önce gelir:
sığmayan bir kopya yalnız daha eski kopyaları siler, planın reddedilen kaydı önce
kopyaları en eskiden başlayarak, en son silmeden-önce yuvasını siler (`writePlanText`).
Başka bir pencere yazmayı kapattıysa (VK1) ya da plan okunamadıysa kopya da yazılmaz,
çünkü ikisi de kaydın kendi kapısından geçer. Kopyalar dosyaya ve pakete girmez.

Plan listesi (`ders-programi-planlar`) yalnız metni değişecekse yazılır, ve bu kopyanın
bilmediği alanlar, listenin kendisinde de her planın satırında da (kimliğiyle eşlenerek) korunur;
2026-11-16'ya kadar her açılış listeyi `normalizeLibrary`'nin cevabıyla yeniden yazıp daha yeni
bir kopyanın alanlarını siliyordu.

Bu tarayıcının kendi deposu kaydı reddederken (kota, VK2) her klasör yazımı oturuma özel
bir kurtarma kopyası da bırakır: `ders-programi-kurtarma-YYYY-AA-GG-SSDDss.json`, aynı
paket. Canlı dosya ile günün yedeği bir sonraki açılışta depodaki eski durumla yeniden
yazılıyor, kurtarma kopyası ise hiçbir oturumda yeniden kullanılmaz ve günlük budamasına
girmez. Oturumluk kurtarma kopyalarının, günlük kurtarma dosyalarının ve silmeden-önce dosyalarının her
türünden en yeni on kalır, en yenisi hiç silinmez (`sparePrunable`; 2026-11-16'ya kadar hiçbiri
silinmiyor, Belgelerim'de birikiyordu). Exe'nin `remove_file`'ı yalnız bu üç tarihli kalıbı siler
(`yedek_mi`). Başka bir pencere açık planı ya da plan listesini
değiştirdiyse bu pencere klasöre de yazmaz (VK1). Açılışta boş okunan açık planın anahtarı
şimdi doluysa da yazmaz: ne depoya ne klasöre (TODO B7.30). Açılışta açık plan okunamıyorsa
(dondurulur, yukarıda) okunabilen ilk plan açılır; okunamayan anahtarında bayt bayt ve dizinde
kalır, ekranda tek satır adını söyler (`useStore`'un `setAside`'ı, 2026-10-24, TODO TB1). Geçiş
dizine yazılmaz: dizinde etkin plan okunamayan kalır, her açılış yeniden geri döner ve yeniden
söyler, ve geri dönülen oturum yedek zincirini döndürmez, okunamayan planın zincirdeki son sağlam
kopyası yerinde kalsın diye. Okunabilen plan yoksa boş yerine-geçen açılır ve şerit söyler. Planlar
listesi okunamayan planı "okunamadı" diye ve sayısız gösterir, silme sorusu metninin de gideceğini
söyler; taslaklarda "Bu taslak okunamadı".

## Neden böyle

- **Branş öğretmenin alanı, ve iki tane olabilir.** "Türkçe ve Edebiyat" bir hiyerarşiyle anlatılamadığı için alt branş değil çift branş seçildi. Dersin hangi branştan verildiği bir bayrak (`Lesson.second`), branşın adı değil: ad ikinci bir gerçek olur ve öğretmenin branşı düzeltilince sessizce saparak kalırdı. `Teacher.subject` bir kimlik değil bir ad, yeniden adlandırmak ucuz kalsın diye.
- **Derslik sınıfın sabit alanı.** Yerleştirirken oda seçilmez, ama iki sınıf aynı dersliği paylaşıyorsa çakışma denetlenir.
- **`placements` düz bir sözlük, dizi değil.** Gün ya da saat sayısı değişince taşan anahtarlar silinir (tuzak 5). Ayarlar'da bu değişiklik önce kaç yerleşmiş ve sabitli saatin kalkacağını sayan bir soru sorar.
- **Blok ayrı bir varlık değil, ve ızgara blok sınırı saklamaz.** Ardışık anahtarlara aynı `lessonId` yazılır. Bir dersin blokları eşit boylu olmayabildiği için (`2+1`) bir koşu birden çok türlü okunabilir, ve hangisi olduğuna tek bir fonksiyon karar verir: `pure/constraints/`'teki `placedBlocks()` gün ve saat sırasıyla gezer, her koşuda önce uzun blokları alır, kalanı tek saat sayar. Izgara, havuz, sağ tık ve denetçi aynı fonksiyondan okur (tuzak 75).
- **Haftalık saatin şekli bir liste.** `blocks` birden uzun blokların boylarını, `weeklyHours` toplamı söyler, ve liste toplamı geçemediği için ikisi çelişemez. Tek sayı olan `pairs` yalnız "şu kadar ikili" diyebiliyordu, ondan önceki `blockSize` ise "her blok bu boyda" diyebiliyordu ve `2+1`'i söyleyemiyordu.
- **Anahtarlarda isim yok, hep kimlik.** Bir ad değişince yerleşim bozulmasın.
- **Zil saatleri hesaplanır.** Başlangıç ve üç süre yetiyor, günlerin tek farkı öğle arasının nereye düştüğü. Ders başına satır tutmak aynı bilgiyi on iki kez saklamak olurdu.
- **Kapalı saatler tek sözlükte.** Kimlikler üç liste arasında benzersiz, yani öğretmen, sınıf ve derslik aynı `unavailable` haritasını paylaşabiliyor. İkinci bir sözlük ikinci bir göç ve ikinci bir `sanitize` dalı demekti.
- **Sınırlar katmanlı.** `settings.limits` okul geneli, `Teacher.limits`, `ClassGroup.maxSameLessonPerDay` ve `Lesson.maxPerDay` içindeki `null` "bir üsttekini kullan" demek. "Aynı dersten günde en fazla" üç katmanlı ve sıra en dardan en genişe: dersin kutusu, sınıfın kutusu, okul. Her katmanda gerekçe aynı: 25 hocaya aynı sayıyı 25 kez girdirmemek, ve "510 bir günde aynı dersten en fazla 2 saat görsün"ü o sınıfın her dersine tek tek yazdırmamak. Çözen tek yer `rules.ts`'teki `lessonLimit()`, sınıf parametresi sondan ve isteğe bağlı (tuzak 76), sık çağrılan yollar sınıfı elden verir. Bir kutunun yer tutucusu bir üstteki katmanın sayısıdır, çünkü kullanılmayacak bir sayı gösteren yer tutucu yanlış bir şey söyler.
- **Branş kısaltmasında yalnız değiştirilen saklanır.** `Matematik`'in `Mat`'ı gömülü tablodan gelir. `subjectShorts`'a ancak varsayılandan farklı bir şey yazılınca kayıt düşer ve varsayılana geri yazılınca silinir. Böylece yedek gömülü tabloyla şişmez ve tablo iyileşirse eski proje de faydalanır.
- **Branş listesi tam saklanır.** `subjects` kullanıcının düzenlediği bir liste, ve gömülü tablodan türetilen bir liste "Fransızca'yı kaldır"ı ifade edemezdi. Branş silmek cascade gerektirmez, çünkü öğretmen branşın adını taşıyor.
- **Renk bir kimlik.** Her öğretmenin ve sınıfın kendi rengi var, `addTeacher` ve `addClass` kullanılmayan en küçük indeksi verir (`firstFreeColor`), sıradakini değil. Paletin kendisi [DESIGN.md](DESIGN.md)'de.
- **`schemaVersion` ilk günden var**, eski yedekler göç edebilsin diye.

## Kısıtlar

`blocker()` sırayla bakar ve ilk engelde döner. Mesaj somut: "Çakışma var" değil,
`"MÇ o saatte 433 sınıfında"`, çünkü programı dizen kişinin bir sonraki hamlesini
bu cümle belirliyor.

**Sert kısıtlar**, seviyeleri olmadan engeller:

1. Blok gün sonuna sığıyor mu (`dayEnd`)
2. Sınıfın o saatleri boş mu (`classBusy`)
3. Sınıf o saatte kapalı mı (`classClosed`)
4. Öğretmen o saatte müsait mi (`teacherClosed`)
5. Öğretmen o saatte başka sınıfta mı (`teacherBusy`)
6. Dersliği paylaşan başka bir sınıf o saatte ders yapıyor mu (`roomBusy`)
7. Derslik o saatte kapalı mı (`roomClosed`)
8. Aynı gün olmaması istenen bir ders o gün var mı (`relatedDay`, `State.relations`, v16). Kullanıcının iki ders arasına koyduğu kural olduğu için seviyesi yok, hep engeller.

**Ayarlanabilir kısıtlar**, `settings.rules`'ta `block` ise engeller, `warn` ise
yalnız sarı boyar (`rule`):

9. Öğretmen art arda en fazla N saat
10. Öğretmen günde en fazla N saat
11. Bir sınıf aynı dersten günde en fazla N saat

`minPerDay` (geldiği gün en az N saat) yerleştirirken denetlenemez, çünkü günün
ilk dersini koyarken her zaman ihlal edilir. Yalnız `findViolations()` üstünden
Kontrol'de çıkar ve seviyesi `block` olamaz.

Bir ilişki (8) dersler yerleştikten sonra eklenirse ve çiğnenirse `findViolations()`
onu `notSameDay` kuralıyla ve `block` seviyesinde listeler; dersler yerinden
oynatılmaz. Çözücü ve öneri araması onu hiç çiğnemez: çözücü `blocker()`'dan geçer
ve onarım evresi ilişkili dersin o günkü bloklarını da yerinden edilecekler sayar,
öneri aramasının formülünde iki dersin aynı günü birlikte tutması yasak.

**Boşluk kuralları** (`maxGapsTeacher`, `maxGapsClass`, v14) aynı desende. Bir gün
içinde ilk ve son dolu saat arasında kalan boş saat sayılır. Tek tanımı
`rules.ts`'teki `gapsBetween()` ve üç okuyucusu var: iki kural ve `worlds.ts`'teki
çözücü kalitesi ölçümü (`gridQuality()`). Bir bırakmayı engelleyemez, yani yalnız
`Kapalı` ya da `Uyarı` seçilebilir. 0 öteki sınırlardan farklı olarak olduğu gibi
kullanılır ("hiç boşluk olmasın", öteki dört kuralda ise `limit > 0` şart), ve etkinliğini yalnız seviye belirler
(`gapRuleActive()`, `ruleActive()`'in ayrı ikizi).

`blocker()` sert kısıtları ve `block` seviyesindeki kuralları döndürür, `check()`
onun üstüne `warn` seviyesindekileri uyarı olarak ekler, ve ikisi aynı
`limitBreaches()` fonksiyonunu kullandığı için mesajları ayrışamaz. `blocker()`
`blockerDetail()`'in ince bir sarmalayıcısı: asıl fonksiyon mesajın yanında bir kod
da döndürür (yukarıdakiler, `missing` ve `rule`; ilişkinin kodu `relatedDay`). Sebepleri sayan her yer
(Kontrol'ün yerleşemeyen dersleri, çözücünün tıkanma cümlesi) koda göre gruplar,
çünkü mesaj gün ve saat adı taşıyor (tuzak 22).

### Bir kartı bırakırken

`dropMap()` sürükleme başında her hücrenin yargısını bir kez hesaplar (tuzak 2).
Bu bir çizim kararı değil, kısıt motorunun cevabı, ve `check()`'in üstüne iki şey
ekler.

- **Takas.** Izgarada duran bir kart, altında tek bir hedef blok bulunan bir hücreye bırakılıyorsa ve iki hamle de yasalsa (`swapBlocks`), iki kart yer değiştirir. Hedef birden çok bloksa takas ancak o bloklar bırakılan saatleri tam dolduruyorsa (aynı gün, boşluksuz, üst üste binmeden, toplam boy aynı) ve hepsi aynı sırayla kartın eski saatlerine yasal olarak geçebiliyorsa teklif edilir: iki saatlik bir blok, öğretmenin başka sınıftaki iki tek saatiyle yer değiştirebilir (TODO B5.7). Sınıfın kendi dersi ile öğretmenin başka sınıftaki dersi aynı saatteyse bu bir takas değil, hücre reddedilir. Takas denenip reddedildiyse ve hücrenin engeli takas ortağının kendisiyse (öğretmen o saatte o sınıfta), cümle ortağı değil takasın hangi yarısının neden olmadığını söyler: "Takas olmaz, 431 · MÇ eski yerine geçemiyor: E dersliğinde Çarşamba 4 saatinde 430 var".
- **Havuza döndürme.** Takas yoksa tek bir ret geçersiz kılınabilir: hücrede sınıfın kendi başka dersi varsa o ders havuza döner. Öteki retler başkasıyla ilgili (öğretmen başka sınıfta, derslik dolu, saat kapalı) ve önündeki bloğu havuza atmak onların hiçbirini doğru yapmaz. Oradaki blok sabitlenmişse hücre reddedilir ve sebep cümlesi sabitlemeyi söyler. Havuza döndürdükten sonra da reddedilen bir hücrenin cümlesi o asıl sebep olur, "sınıf dolu" değil. İzin verilen hücre yeşil değil sarı, çünkü izin var ama bir şey kaybediliyor. Bütün hamle tek geri al adımı ve kaybedilen ders bildirimde adıyla yazılır.

### Sabitleme

Sabitlenmiş bir blok yalnız sabitleme kaldırılınca iner. Bu kilidi taşıyan
yollar: `removeBlock` (sağ tık, menü, Delete), `dropMap` (üstüne bırakma ve takas),
sürüklemenin başlangıcı, `solver.ts` (`keepPlaced: false` sabitlenmiş hücreleri
tohum olarak alır), ve şeritteki `Yeniden yap` ile `Programı boşalt`. Elle bırakılan bir blok bırakıldığı yerde bu kilidi alır (2026-11-16, `applyDrop` ve takasta yer değiştiren her blok). Bilinen iki
istisna var. Bir dersi başka bir öğretmene ya da sınıfa aktarmak o dersin
sabitlemelerini kaldırır. Ayarlar → Zil ve günler'de bir günü ya da saati kaldırmak
o gün ya da saatteki sabitlemeleri de kaldırır, ama önce sabitli saatleri ayrıca
sayan bir soru sorar (`settingsLoss()`). Kilit `pinned`'da, hücreye bağlı ve derse değil, çünkü bir
ders birden çok blok hâlinde iner ve kilitlenen şey bir kare.

Denetçi `illegalBlocks()` kapısız `liftBlock()`'u kullanır, çünkü "bu blok buraya
geri konabilir mi" bir kural sorusu, ve sabitleme bir kural değil (tuzak 98).

### Kapalı saatte kalmış ders

Müsaitlik program dizildikten sonra düzenlenince dolu bir saat kapanabilir. Ders
silinmez (veri kaybı olmaz ilkesi), kırmızı işaretlenir ve Kontrol'de sayılır
(`closedConflicts()`, tuzak 16).
