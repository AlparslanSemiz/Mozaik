/**
 * French. The keys are the Turkish sentences - see the long note at the top of
 * `src/i18n.ts` for why. Four things to keep in mind while editing:
 *
 *   - A key that no longer appears anywhere in `src/` is DEAD, and
 *     `i18n.test.ts` says so. Editing the Turkish copy orphans its
 *     translation, which is the price of using sentences as keys.
 *   - `{slot}` names have to match the Turkish exactly, and their ORDER may
 *     not; that freedom is the point.
 *   - `**` marks emphasis. It must stay balanced; `<T>` splits on it.
 *   - `{n:one|other}` is a plural, and the form is chosen by
 *     `Intl.PluralRules`, not by `n === 1`. Turkish keys never carry one:
 *     Turkish takes no plural after a number.
 *
 * Ordered by the file each sentence is drawn from, so a screen can be read
 * here in the order it is read there.
 */
import { registerSozluk } from "../i18n";
import type { Sozluk } from "../i18n";

const FR: Sozluk = {
  "program renk tercihi": "préférence de couleur de l’emploi du temps",
  "{bir} ile {iki} yer değiştirecek": "{bir} et {iki} vont échanger leurs places",
  "Takas olmaz: {sebep}":
    "Pas d’échange : {sebep}",
  "Takas olmaz, {ne} eski yerine geçemiyor: {sebep}":
    "Pas d’échange, {ne} ne peut pas prendre l’ancienne place : {sebep}",
  "{bir} ile {iki} yer değiştirdi": "{bir} et {iki} ont échangé leurs places",
  "{ad} ({n} ders)": "{ad} ({n} {n:leçon|leçons})",
  // -------------------------------------------- the week and the subjects
  //
  // DATA drawn, never data stored: `settings.days[].name` and
  // `settings.subjects` stay Turkish in the file so a backup means the same
  // thing on every machine and `remapDays()` keeps building its mapping from
  // them (pitfall 11). Only the seven and the twenty-one this program itself
  // put there are translated; anything the reader typed is drawn as typed.
  Pazartesi: "Lundi",
  Salı: "Mardi",
  Çarşamba: "Mercredi",
  Perşembe: "Jeudi",
  Cuma: "Vendredi",
  Cumartesi: "Samedi",
  Pazar: "Dimanche",
  Matematik: "Mathématiques",
  Fizik: "Physique",
  Geometri: "Géométrie",
  Kimya: "Chimie",
  Biyoloji: "Biologie",
  Türkçe: "Turc",
  Edebiyat: "Littérature",
  Tarih: "Histoire",
  Coğrafya: "Géographie",
  İngilizce: "Anglais",
  Felsefe: "Philosophie",
  "Din Kültürü": "Religion",
  Almanca: "Allemand",
  Fransızca: "Français",
  Müzik: "Musique",
  Resim: "Dessin",
  "Beden Eğitimi": "Éducation physique",
  "Sosyal Bilgiler": "Sciences sociales",
  "Fen Bilimleri": "Sciences",
  Rehberlik: "Orientation",
  "İnkılap Tarihi": "Histoire des réformes",
  Kim: "Qui",

  // src/App.tsx
  "plan dosyası": "fichier de plan",
  "Plan dosyaya yazıldı. İndirilenler klasörüne bakın.":
    "Plan écrit dans un fichier. Regardez dans le dossier Téléchargements.",
  Program: "Emploi du temps",
  "Düğme satırını gizle": "Masquer la barre de boutons",
  "Düğme satırını göster": "Afficher la barre de boutons",
  "Ekran hareketlerini aç": "Activer les mouvements à l’écran",
  "Ekran hareketlerini kapat": "Désactiver les mouvements à l’écran",
  "Bu dosya bütün planları içeriyor": "Ce fichier contient tous les plans",
  "Bu dosya daha yeni bir sürümle yazılmış":
    "Ce fichier a été écrit par une version plus récente",
  "Okunamayan plan açılmadı: {adlar}.":
    "Un plan illisible n’a pas été ouvert : {adlar}.",
  "· okunamadı": "· illisible",
  "Kayıtlı metni okunamadı; açılmıyor, silinmedi.":
    "Son texte enregistré n’a pas pu être lu ; il n’est pas ouvert et n’a pas été supprimé.",
  "Bu planın kayıtlı metni okunamadı; silinirse o metin de gider. Bu işlem geri alınamaz.":
    "Le texte enregistré de ce plan n’a pas pu être lu ; le supprimer supprime aussi ce texte. Cette action est irréversible.",
  "Bu taslak okunamadı": "Ce brouillon n’a pas pu être lu",
  "Bu dosya okunamadı": "Ce fichier n’a pas pu être lu",
  "Açık olan planın yerine geçecek": "Il remplacera le plan ouvert",
  "Planı aç": "Ouvrir le plan",
  "Bu dosya eksik":
    "Ce fichier est incomplet",
  "Dosyada: {ogretmen} öğretmen, {sinif} sınıf, {ders} ders, yerleşmiş {saat} saat.":
    "Dans le fichier : {ogretmen} {ogretmen:enseignant|enseignants}, {sinif} {sinif:classe|classes}, {ders} {ders:cours|cours}, {saat} {saat:heure placée|heures placées}.",
  "Şu an: {ogretmen} öğretmen, {sinif} sınıf, {ders} ders, yerleşmiş {saat} saat.":
    "Maintenant : {ogretmen} {ogretmen:enseignant|enseignants}, {sinif} {sinif:classe|classes}, {ders} {ders:cours|cours}, {saat} {saat:heure placée|heures placées}.",
  "Plan dosyası açıldı.": "Fichier de plan ouvert.",
  Bölümler: "Sections",
  Plan: "Plan",
  "Geri al": "Annuler",
  "Geri al (Ctrl+Z)": "Annuler (Ctrl+Z)",
  "İleri al": "Rétablir",
  "Dosyadan aç": "Ouvrir depuis un fichier",
  "Klavye kısayolları": "Raccourcis clavier",
  // -------------------------------------------------- ShortcutsHelp.tsx
  "Genel kısayollar": "Général",
  "Komut paletini aç/kapat": "Afficher ou masquer la palette de commandes",
  "Bir sekmeye git": "Aller à une section",
  "Bu ekranı aç": "Ouvrir cet écran",
  "İptal et veya kapat": "Annuler ou fermer",
  "Odaklı dersi havuza kaldır": "Renvoyer la leçon ciblée dans le réservoir",
  "Odaklı dersin sağ tık menüsünü aç":
    "Ouvrir le menu contextuel de la leçon ciblée",
  Listeler: "Listes",
  "Yeni satır ekle veya düzenlemeyi onayla":
    "Ajouter une ligne ou confirmer la modification",
  "Tutamaktan bir satırı sırada taşı":
    "Déplacer une ligne dans l’ordre depuis sa poignée",
  "Satırı listenin başına veya sonuna taşı":
    "Déplacer la ligne au début ou à la fin de la liste",
  Diyaloglar: "Dialogues",
  Onayla: "Confirmer",
  "Düğme satırı": "Barre de boutons",
  Yenile: "Recharger",
  Sonra: "Plus tard",
  "Klasörü düzelt": "Réparer le dossier",
  "**Son değişiklik bu bilgisayara kaydedilemedi:** depolama alanı dolu. İşinizi kaybetmemek için **Kaydet** düğmesine basın.":
    "**La dernière modification n’a pas pu être enregistrée sur cet ordinateur :** le stockage est plein. Pour ne pas perdre votre travail, cliquez sur **Enregistrer**.",
  "**Kayıtlı plan okunamadı.** Üzerine yazılmadı; burada yapılanlar kaydedilmez. Plan dosyanızı **Dosyadan aç** ile açabilirsiniz.":
    "**Le plan enregistré n’a pas pu être lu.** Il n’a pas été écrasé ; ce que vous faites ici n’est pas enregistré. Vous pouvez ouvrir votre fichier de plan avec **Ouvrir depuis un fichier**.",
  "**Bu bilgisayarda otomatik kayıt çalışmıyor.** Mozaik kapanınca yaptığınız her şey kaybolur. Çalışırken ve bilgisayarı kapatmadan önce sık sık **Kaydet** düğmesine basın.":
    "**L’enregistrement automatique ne fonctionne pas sur cet ordinateur.** Tout ce que vous faites est perdu à la fermeture de Mozaik. Appuyez souvent sur **Enregistrer** pendant le travail et avant d’éteindre l’ordinateur.",
  "**Yeni sürüm hazır.** Şu an {surum} sürümünü kullanıyorsunuz; yenisi **Yenile** deyince gelir. İşiniz kaybolmaz.":
    "**Une nouvelle version est prête.** Vous utilisez {surum} ; la nouvelle arrive quand vous appuyez sur **Recharger**. Votre travail n’est pas perdu.",
  "**{klasor}** klasörüne yazılamıyor: tarayıcı izni sormadan devam etmiyor. İşiniz şu an yalnız bu tarayıcıda duruyor.":
    "Impossible d’écrire dans le dossier **{klasor}** : le navigateur ne continue pas sans demander l’autorisation. Pour l’instant votre travail n’existe que dans ce navigateur.",
  "**{klasor}** klasörüne **yazılamıyor**. {sebep} İşiniz şu an yalnız bu tarayıcıda duruyor.":
    "**Impossible d’écrire** dans le dossier **{klasor}**. {sebep} Pour l’instant votre travail n’existe que dans ce navigateur.",

  // src/ui/availability/Availability.tsx
  "{ad} sınıfı": "classe {ad}",
  "{ad} dersliği": "salle {ad}",
  "Haftanın bu saatini değiştir": "Basculer cette heure de la semaine",
  "{gun}: bütün günü değiştir": "{gun} : basculer toute la journée",

  // src/ui/CapacityRows.tsx
  Ad: "Nom",
  Açık: "Ouvert",
  Yük: "Charge",
  Durum: "État",

  // src/ui/program/Check.tsx
  "Kontrol edilecek bir şey yok.": "Il n’y a encore rien à contrôler.",
  İmkânsız: "Impossible",
  "Programın durumu": "État de l’emploi du temps",
  "Yerleşmiş saat": "Heures placées",
  "Kapalı saatte ders ({n})": "Cours à une heure fermée ({n})",
  Açıklama: "Explication",
  "Kapalı saat": "Heures fermées",
  "Kural aşımları ({n})": "Dépassements de règles ({n})",
  "Kesin": "Strict",
  "Yerleşemeyen dersler ({n})": "Cours impossibles à placer ({n})",
  Ders: "Cours",
  Sebep: "Motif",
  Öğretmenler: "Enseignants",
  "Öğretmenin açık saat sayısı, ona yüklenen ders saatinden az olamaz.": "Les heures ouvertes d’un enseignant ne peuvent pas être inférieures aux heures qui lui sont attribuées.",
  Sınıflar: "Classes",
  "Sınıfa yüklenen toplam ders saati, sınıfın AÇIK olduğu saatlere sığmalı.":
    "Le total des heures attribuées à une classe doit tenir dans les heures où la classe est OUVERTE.",
  Derslikler: "Salles",
  "Aynı dersliği paylaşan sınıfların TOPLAM ders saati de haftaya sığmalı. En çok gözden kaçan darboğaz burasıdır.":
    "Le TOTAL des heures des classes qui partagent une salle doit aussi tenir dans la semaine. C’est le goulot d’étranglement le plus souvent oublié.",
  "**Sorun görünmüyor.** Öğretmen, sınıf ve derslik açık saatleri yüklenen ders saatlerini karşılıyor. Program dizilebilir.": "**Rien ne semble poser problème.** Les heures ouvertes des enseignants, classes et salles couvrent les heures attribuées. L’emploi du temps peut être construit.",
  "**Sorun görünmüyor.** Bazı öğretmenlerin açık saati ya da bazı sınıf ve dersliklerin açık saati yüküne eşit ya da çok yakın (**Sıkışık**): orada boş saat kalmıyor ya da çok az kalıyor, ama program dizilebilir.": "**Rien ne semble poser problème.** Certains enseignants ont autant d’heures ouvertes, ou certaines classes ou salles autant d’heures ouvertes, que d’heures attribuées, ou presque (**Serré**) : aucune ou très peu d’heures de marge, mais l’emploi du temps peut être construit.",
  "**Dikkat edilmesi gereken noktalar var.** Aşağıdaki listelerde":
    "**Certains points méritent votre attention.** Dans les listes ci-dessous, les lignes marquées",
  "yazan satırlar programın dizilmesini engeller. Önce onları çözün.":
    "empêchent de construire l’emploi du temps. Réglez-les d’abord.",
  "Kalan **{n}** saat bekliyor. **Program** sekmesindeki **Kalanı diz** düğmesine basın.": "Il reste **{n}** {n:heure|heures} à placer. Appuyez sur **Placer le reste** dans l’onglet **Emploi du temps**.",
  "İpuçları ({n})": "Conseils ({n})",
  "Bunlar programı engellemez; veri girişinde gözden kaçmış olabilecek noktalardır.":
    "Cela ne bloque pas l’emploi du temps ; ce sont des points qui ont pu être oubliés lors de la saisie des données.",
  "İpucu yok.": "Aucun conseil.",
  "Not": "Remarque",

  // src/ui/common/ColorPick.tsx
  Vazgeç: "Annuler",

  // src/ui/shell/Commands.tsx
  Git: "Aller à",
  Yap: "Faire",
  "derslik yok": "pas de salle",
  "{n} sınıf": "{n} {n:classe|classes}",

  // src/ui/plans/DraftStart.tsx
  "Bu taslağın verisi bulunamadı":
    "Les données de ce brouillon sont introuvables",
  "{ad} kopyası": "Copie de {ad}",
  "“{ad}” taslağından yeni bir plan açıldı.":
    "Un nouveau plan a été ouvert à partir du brouillon « {ad} ».",

  // src/ui/program/Grid.tsx
  "Öğle arası": "Pause déjeuner",
  "Sürükleyerek taşıyın · sağ tık: seçenekler":
    "Glissez pour déplacer · clic droit pour les options",
  "{sorun}. Sürükleyerek taşıyın, sağ tıkla seçenekleri açın":
    "{sorun}. Glissez pour déplacer, clic droit pour les options",

  // src/ui/program/Program.tsx — the grid's own menu
  "Havuza kaldır": "Renvoyer au bac",
  sabitlenmiş: "épinglé",
  "Dersi düzenle": "Modifier le cours",
  "Sabitlemeyi kaldır": "Détacher",
  "Bu ders sabitlenmiş. Önce sabitlemeyi kaldırın.":
    "Ce cours est épinglé. Détachez-le d’abord.",
  "Ders sabitlendi.": "Cours épinglé.",
  "Sabitleme kaldırıldı.": "Cours détaché.",

  // src/ui/program/LessonEdit.tsx
  "Günde en fazla": "Maximum par jour",
  "Haftaya dağılış değiştirilirse bu dersin programdaki yerleşimleri kalkar, sabitlenmiş olanlar da":
    "Si la répartition change, ce cours quitte l’emploi du temps, y compris les leçons épinglées",

  // src/ui/Ribbon.tsx — what the two destructive questions promise
  "{ad}: bilgileri ve haftalık programı":
    "{ad} : informations et emploi du temps hebdomadaire",

  // src/ui/program/Inspector.tsx
  Kapat: "Fermer",
  "Haftalık programı": "Emploi du temps hebdomadaire",
  "Kayıt bulunamadı": "Aucun enregistrement trouvé",

  // src/ui/program/LessonPool.tsx
  "Yerleşmeyi bekleyen dersler": "Leçons en attente de placement",
  "Havuz yüksekliği": "Hauteur du bac",
  "Sürükleyerek havuzun boyunu ayarlayın":
    "Faites glisser pour régler la hauteur du bac",
  Havuz: "Bac",
  "Havuzu kapat: ızgara bütün yüksekliği alır":
    "Fermer le bac : la grille prend toute la hauteur",
  "Havuzu aç": "Ouvrir le bac",
  "Hepsi yerleşti": "Tout est placé",
  "{n} saat bekliyor": "{n} {n:heure attend|heures attendent}",
  "sürükleyip bırakın": "glisser-déposer",
  "{ust} · {alt} {brans} · {boy} saatlik ders":
    "{ust} · {alt} {brans} · leçon de {boy} heures",
  " · {n} tane bekliyor": " · {n} en attente",
  " · dersin {yerlesen}/{toplam} saati yerleşti":
    " · {yerlesen} des {toplam} heures du cours placées",

  // src/ui/ListTools.tsx
  "{ne} ara": "Rechercher {ne}",
  "Ara…": "Rechercher…",
  "Aramayı temizle": "Effacer la recherche",
  Sırala: "Trier",
  "Girildiği sıra": "Ordre de saisie",
  "Önce bir sıralama seçin": "Choisissez d’abord un tri",
  "Süzmeyi kaldır": "Retirer le filtre",
  "**{gorunen}** / {sayim}": "**{gorunen}** sur {sayim}",
  "Satırları elle sıralamak için **Sırala**’yı “Girildiği sıra”ya alın ve süzmeyi kaldırın.":
    "Pour réordonner les lignes à la main, réglez **Trier** sur « Ordre de saisie » et retirez le filtre.",

  // src/ui/shell/Palette.tsx
  "Komut paleti": "Palette de commandes",
  "Ara veya komut yaz": "Rechercher ou saisir une commande",
  "Öğretmen, sınıf, derslik ara ya da bir komut yaz…":
    "Recherchez un enseignant, une classe ou une salle, ou saisissez une commande…",
  Esc: "Échap",
  Sonuçlar: "Résultats",
  "Eşleşen bir şey yok.": "Aucune correspondance.",

  // src/ui/print/Print.tsx
  Gün: "Jour",
  "Yazdırılacak program yok.": "Il n’y a pas d’emploi du temps à imprimer.",
  "{ne} ({secili}/{toplam})": "{ne} ({secili}/{toplam})",
  "{ad} sınıfı · Haftalık ders programı":
    "Classe {ad} · Emploi du temps hebdomadaire",
  Çıktı: "Impression",
  "Yazdır ({n} kâğıt)": "Imprimer ({n} {n:feuille|feuilles})",
  "Hiçbir sayfa seçili değil, basılacak bir şey yok.":
    "Aucune page n’est sélectionnée, il n’y a rien à imprimer.",
  "Sayfa düzeni": "Mise en page",
  "Bir kâğıda kaç program": "Emplois du temps par feuille",
  "Kâğıttaki yazı": "Texte sur le papier",
  "Sayfada ne olsun": "Ce qui figure sur la page",
  "Çıktı özeti": "Récapitulatif d’impression",
  Kâğıt: "Feuilles",
  Sayfa: "Pages",
  "A4 yatay": "A4 paysage",
  Renk: "Couleur",
  "Seçilen sayfaların **{n}** tanesi tamamen boş. O öğretmenlerin programı henüz dizilmemiş. **Program** sekmesinden dizebilirsiniz.":
    "**{n}** des pages sélectionnées sont entièrement vides. Les emplois du temps de ces enseignants n’ont pas encore été construits. Vous pouvez le faire dans l’onglet **Emploi du temps**.",
  "Seçilen sayfaların **{n}** tanesi tamamen boş. O sınıfların programı henüz dizilmemiş. **Program** sekmesinden dizebilirsiniz.":
    "**{n}** des pages sélectionnées sont entièrement vides. Les emplois du temps de ces classes n’ont pas encore été construits. Vous pouvez le faire dans l’onglet **Emploi du temps**.",

  // src/ui/program/Program.tsx
  "Buraya bırakılabilir.": "On peut le déposer ici.",
  "Program yapılıyor…": "Emploi du temps en cours…",
  "{yerlesen}/{toplam} ders · {sure} sn": "{yerlesen}/{toplam} leçons · {sure} s",
  "Satırlar öğretmen. Hücrede sınıf ve derslik yazar. Yerleşmiş dersi sürükleyerek taşıyın, sağ tıklayınca havuza döner.":
    "Les lignes sont les enseignants. Une case indique la classe et la salle. Faites glisser une leçon placée pour la déplacer ; le clic droit la renvoie dans le bac.",
  "Satırlar sınıf. Hücrede öğretmen ve branşı yazar. Yerleşmiş dersi sürükleyerek taşıyın, sağ tıklayınca havuza döner.":
    "Les lignes sont les classes. Une case indique l’enseignant et sa matière. Faites glisser une leçon placée pour la déplacer ; le clic droit la renvoie dans le bac.",
  "Bütün {n} saat yerleşti.": "Tout est placé : {n} {n:heure|heures}.",
  " (ve {n} saat daha)": " (et {n} {n:heure de plus|heures de plus})",
  "Durduruldu. {yerlesen} / {toplam} saat yerleşti.": "Arrêté. {yerlesen} heures sur {toplam} placées.",
  "{yerlesen} / {toplam} saat yerleşti.": "{yerlesen} heures sur {toplam} placées.",
  "{bas} {ders}: {saat} saat yerleşemedi. {sebep}{digerleri}.":
    "{bas} {ders} : {saat} heures n’ont pas pu être placées. {sebep}{digerleri}.",
  "Henüz dizilecek ders yok.": "Il n’y a pas encore de cours à placer.",
  "Buraya döndüğünüzde dersler alttaki havuzda bekliyor olacak.":
    "À votre retour, les cours attendront dans le bac en bas.",
  Tamam: "OK",
  Öğretmen: "Enseignant",
  Sınıf: "Classe",

  // src/ui/Ribbon.tsx
  "Liste boş": "La liste est vide",
  Durdur: "Arrêter",
  "Yeniden yap": "Placer à nouveau",
  "Programı boşalt": "Vider l’emploi du temps",
  "Sorun yok": "Aucun problème",
  "Sorunlar ({n})": "Problèmes ({n})",
  "{n} uyarı": "{n} {n:avertissement|avertissements}",
  "İkisi de": "Les deux",
  "Renkli bas": "Imprimer en couleur",

  // src/ui/lessons/index.tsx
  "Yeni ders": "Nouveau cours",
  Branş: "Matière",
  "Sınıfa göre": "Par classe",
  "Öğretmene göre": "Par enseignant",
  "Haftalık saate göre": "Par heures hebdomadaires",
  "Blok sayısına göre": "Par nombre de blocs",
  "{ders} ders · {saat} saat":
    "{ders} {ders:cours|cours} · {saat} {saat:heure|heures}",
  "Dersler · {sayilar}": "Cours · {sayilar}",
  "{kim} · {brans} dersleri · {sayilar}":
    "{kim} · cours de {brans} · {sayilar}",
  "{kim} dersleri · {sayilar}": "Cours de {kim} · {sayilar}",
  "Önce sağdaki listeden bir {ne} seçin.":
    "Choisissez d’abord {ne} dans la liste de droite.",
  "Sınıf seçin": "Choisissez une classe",
  "Bütün branşlar": "Toutes les matières",
  "Öğretmen seçin": "Choisissez un enseignant",
  "{brans}: {n} öğretmen": "{brans} : {n} {n:enseignant|enseignants}",
  "Haftalık saat": "Heures hebdomadaires",
  "Haftaya dağılış": "Répartition sur la semaine",
  Ekle: "Ajouter",
  "Dersleri yapıştır": "Coller des cours",
  "Sınıf · Öğretmen (ad veya kısa ad) · Haftalık saat · Blok (1 · 2 · 3)":
    "Classe · Enseignant (nom ou nom court) · Heures hebdomadaires · Bloc (1 · 2 · 3)",
  "Günde en fazla {n} saat kuralı bu dersi hiçbir yere sığdırmaz":
    "La règle « au plus {n} heures par jour » ne laisse aucune place à cette leçon",
  "{boy} saat > günde {n}": "{boy} h > {n}/jour",
  "{sinif} · {kim}: {saat} saat ({dagilim})":
    "{sinif} · {kim} : {saat} heures ({dagilim})",
  "{n} satır eklenemedi":
    "{n} {n:ligne n’a|lignes n’ont} pas pu être {n:ajoutée|ajoutées}",
  "Sınıf veya öğretmen bulunamadı:": "Classe ou enseignant introuvable :",
  "Önce onları ekleyip tekrar deneyin.": "Ajoutez-les d’abord, puis réessayez.",
  "Bu aramaya uyan ders yok.": "Aucun cours ne correspond à cette recherche.",
  "Bu ders bir günde en fazla kaç saat":
    "Maximum d’heures de ce cours en une journée",
  "Aynı gün olmasın": "Pas le même jour",
  "Aynı gün olmasın: ders ekle": "Pas le même jour : ajouter un cours",
  "Ders ekle…": "Ajouter un cours…",
  "Kaldır: {ne}": "Retirer : {ne}",
  "{sinif} · {kim} dersinin branşı": "Matière du cours {sinif} · {kim}",
  "Haftaya dağılış değiştirilirse bu dersin programdaki yerleşimleri kalkar":
    "Changer la répartition retire les placements de ce cours de l’emploi du temps",
  Sil: "Supprimer",
  "Hangi öğretmen": "Quel enseignant",
  "Hangi sınıf": "Quelle classe",
  "Seçtiğiniz öğretmen için ders girin. Soldaki liste de o öğretmene daralır.":
    "Saisissez des cours pour l’enseignant choisi. La liste de gauche se limite aussi à cet enseignant.",
  "Seçtiğiniz sınıf için ders girin. Soldaki liste de o sınıfa daralır.":
    "Saisissez des cours pour la classe choisie. La liste de gauche se limite aussi à cette classe.",
  "Ders listesi": "Liste des cours",
  "Excel’den yapıştır": "Coller depuis Excel",

  // src/ui/settings/Appearance.tsx
  Tema: "Thème",
  "Yazı büyüklüğü": "Taille du texte",
  Izgara: "Grille",
  Örnek: "Exemple",
  Saat: "Heure",
  "Ekran hareketleri": "Mouvements à l’écran",
  Dil: "Langue",
  "**Tam.** Tasarlandığı gibi.": "**Complet.** Comme prévu.",
  "**Kapalı.** Hiçbir şey kaymaz, hiçbir şey solmaz.":
    "**Désactivé.** Rien ne glisse et rien ne s’estompe.",

  // src/ui/settings/Data.tsx
  "Nereye kaydedilsin": "Où enregistrer",
  "Klasör seç…": "Choisir un dossier…",
  "Başka klasör seç…": "Choisir un autre dossier…",
  "İzin ver": "Autoriser",
  "Şu an yalnızca bu bilgisayarın tarayıcısında saklanıyor.":
    "Pour l’instant, il n’est conservé que dans le navigateur de cet ordinateur.",
  "Sürüm ve güncelleme": "Version et mise à jour",
  Sürüm: "Version",
  Yenilikler: "Nouveautés",
  "Eski sürümler": "Versions précédentes",
  // src/platform/changelog.ts — release-note bullets, translated like any other UI copy
  "Program kurulamayınca Mozaik neyin değişmesi gerektiğini yol yol söylüyor, her yol tek tıkla uygulanıyor ve Ctrl+Z ile geri alınıyor.":
    "Quand un emploi du temps ne peut pas être construit, Mozaik dit ce qui devrait changer, voie par voie ; chaque voie s’applique d’un clic et s’annule avec Ctrl+Z.",
  "Öneri panelinde öğretmenlere sorulacak sorular var, her birinde Olur ve Olmaz; cevaplar planla birlikte saklanıyor.":
    "Le panneau des suggestions liste les questions à poser à chaque enseignant, chacune avec Oui et Pas possible ; les réponses sont enregistrées avec le plan.",
  "Izgarada göster, önerilen programı uygulamadan önce ızgarada işaretli gösteriyor.":
    "Afficher sur la grille marque l’emploi du temps suggéré sur la grille avant de l’appliquer.",
  "Otomatik diz takılınca vazgeçmiyor, bulduğu en iyi programı onararak devam ediyor.":
    "Le placement automatique n’abandonne plus quand il bloque : il continue de réparer le meilleur emploi du temps trouvé.",
  "Dersin sayfasında “Aynı gün olmasın” satırı: iki ders aynı güne konmuyor.":
    "Une ligne « Pas le même jour » sur la fiche du cours : deux cours ne tombent jamais le même jour.",
  "Bir kart, bırakıldığı saatleri dolduran kartlarla yer değiştirebiliyor.":
    "Une carte peut échanger sa place avec les cartes qui remplissent les heures où on la dépose.",
  "Ayarlar → Hakkında, öneri aramasının bu bilgisayarda ne kadar sürdüğünü gösteriyor.":
    "Réglages → À propos indique combien de temps prend la recherche de suggestions sur cet ordinateur.",
  "Kontrol, program tamamken sıkışık satırlar için artık “Dikkat” demiyor.":
    "Contrôle ne dit plus « points à surveiller » pour des lignes serrées quand l’emploi du temps est complet.",
  "Dil değişince bildirimler yeni dilde; boş ekranlar dersler için Dersler sekmesini gösteriyor.":
    "Les avis suivent le changement de langue ; les écrans vides renvoient à l’onglet Cours pour les cours.",
  "Program düğme satırında Renk menüsü: kartlar öğretmene, sınıfa, dersliğe ya da branşa göre boyanıyor.": "Un menu Couleur dans la barre de boutons de l’emploi du temps colore les cartes par enseignant, classe, salle ou matière.",
  "Bir kart başka bir kartın üstüne bırakılınca, iki hamle de uygunsa ikisi yer değiştiriyor.":
    "Déposer une carte sur une autre échange les deux quand les deux déplacements sont permis.",
  "Okunmamış sürüm notu varken Ayarlar şeridindeki Hakkında düğmesinde bir nokta çıkıyor.":
    "Un point sur le bouton À propos du ruban Réglages tant qu’il reste des notes de version non lues.",
  "Mozaik’in penceresi artık ekranı kaplayarak açılıyor, küçük bir kutuda değil.":
    "La fenêtre de Mozaik s’ouvre maintenant en plein écran, pas dans une petite boîte.",
  "Sığdır yoğunluğunda kart yazıları kırpılmıyor: sınıf numarası “4…” değil “411” okunuyor.":
    "En densité Ajuster, le texte des cartes n’est plus coupé : le numéro de classe se lit « 411 », pas « 4… ».",
  "Sığdır, satır başından ve gün ayraçlarından kazandığı yeri ders sütunlarına veriyor.":
    "Ajuster donne aux colonnes des cours la place qu’il gagne sur les en-têtes de ligne et les séparateurs de jour.",
  "Yazı büyüklüğü yüzde 100’ün altındayken kart yazısı da onunla birlikte küçülüyor.":
    "Quand la taille du texte est sous 100 pour cent, le texte des cartes diminue avec elle.",
  "Sınıf ve öğretmen boşluk kuralları, planlama analizi ve Danışman notları eklendi.":
    "Les règles de trous pour les classes et les enseignants, l’analyse de planification et les remarques du conseiller ont été ajoutées.",
  "Klavye kısayolları için bir yardım ekranı eklendi (üst çubuk ya da “?” tuşu).":
    "Un écran d’aide pour les raccourcis clavier a été ajouté (barre supérieure ou la touche ?).",
  "Ayarlar → Hakkında bölümüne bu “Yenilikler” paneli eklendi.":
    "Ce panneau des nouveautés a été ajouté à Paramètres → À propos.",
  "Program kartlarını sürükleme, yoğun programlarda yaklaşık yüzde 63 hızlandırıldı.":
    "Le glissement des cartes est environ 63 pour cent plus rapide sur les emplois du temps chargés.",
  "Windows görev çubuğu simgesi 20 piksel ve üzerinde ayrıntılı logoyu kullanıyor.":
    "L’icône de la barre des tâches Windows utilise le logo détaillé à partir de 20 pixels.",
  "Dersler → Sınıftan görünümündeki gereksiz Branş başlığı kaldırıldı.":
    "L’intitulé Matière superflu a été retiré de Cours → Par classe.",
  "Nasıl açıldı": "Comment il a été ouvert",
  Adres: "Adresse",
  "Güncellemeleri denetle": "Rechercher des mises à jour",
  "Yeni sürümü indir": "Télécharger la nouvelle version",
  "Kurulumu indir": "Télécharger l’installateur",
  "Şimdi kur": "Installer maintenant",
  "Kuruluma bak": "Voir l’installateur",
  "**Mozaik’i bu bilgisayara kurun.** Öneri araması (CP-SAT) için gerekli, onunla çok daha hızlı. İndirmek {mb} MB yer kaplar.": "**Installez Mozaik sur cet ordinateur.** La recherche de suggestions (CP-SAT) en a besoin et va beaucoup plus vite avec. Le téléchargement occupe {mb} Mo.",
  "**Kurulum indi.** **Şimdi kur** deyince Mozaik kapanır, kurulum bir ilerleme çubuğuyla çalışır ve Mozaik kendiliğinden yeniden açılır. Planlarınız kayıtlı, hiçbir şey kaybolmaz. Masaüstündeki ya da görev çubuğundaki eski Mozaik simgesi de kurulan programı açar.": "**L’installateur est arrivé.** Avec **Installer maintenant**, Mozaik se ferme, l’installation se déroule avec une barre de progression et Mozaik se rouvre tout seul. Vos plans sont enregistrés, rien n’est perdu. L’ancienne icône de Mozaik sur le bureau ou dans la barre des tâches ouvre aussi le programme installé.",
  "**Mozaik’i bu bilgisayara kurun.** Öneri araması (CP-SAT) ancak kurulumla gelir ve çok daha hızlıdır. Planlarınız yerinde kalır.": "**Installez Mozaik sur cet ordinateur.** La recherche de suggestions (CP-SAT) n’arrive qu’avec l’installation, et elle est beaucoup plus rapide. Vos plans restent où ils sont.",
  "Şimdi yeniden başlat": "Redémarrer maintenant",
  "Bakılıyor…": "Vérification…",
  "En son sürümü kullanıyorsunuz.": "Vous utilisez la dernière version.",
  "Yeni sürüm iniyor…": "Téléchargement de la nouvelle version…",
  "Her şey silinecek": "Tout sera supprimé",
  "Devam et": "Continuer",
  "{yazilan} plan dosyaya yazıldı; {eksik} planın verisi bulunamadı.":
    "{yazilan} {yazilan:plan écrit|plans écrits} dans le fichier ; les données de {eksik} {eksik:plan|plans} sont introuvables.",
  "{yazilan} plan tek dosyaya yazıldı.":
    "{yazilan} {yazilan:plan écrit|plans écrits} dans un seul fichier.",
  "Bu dosya Mozaik’in daha yeni bir sürümüyle yazılmış. Mozaik’i güncelleyin.":
    "Ce fichier a été écrit par une version plus récente de Mozaik. Mettez Mozaik à jour.",
  "Bu bilgisayardaki bütün planların yerine geçecek":
    "Il remplacera tous les plans de cet ordinateur",
  "Buradaki {buradaki} plan silinip dosyadaki {gelen} plan açılacak. Bu işlem geri alınamaz.":
    "Les {buradaki} {buradaki:plan|plans} d’ici seront supprimés et les {gelen} {gelen:plan|plans} du fichier ouverts. Cette action est irréversible.",
  "Hepsini değiştir": "Tout remplacer",
  "Dosyadaki hiçbir plan okunamadı; hiçbir şey değişmedi.":
    "Aucun plan du fichier n’a pu être lu ; rien n’a changé.",
  "{acilan} plan açıldı, {yazilamayan} plan yazılamadı. Depolama dolmuş olabilir. Dosyayı saklayın.":
    "{acilan} {acilan:plan ouvert|plans ouverts}, {yazilamayan} n’ont pas pu être écrits. Le stockage est peut-être plein. Conservez le fichier.",
  "Dosyadaki {yeni} plan Mozaik’in daha yeni bir sürümüyle yazılmış, açılmayacak. Mozaik’i güncelleyin.":
    "{yeni} {yeni:plan du fichier a été écrit|plans du fichier ont été écrits} avec une version plus récente de Mozaik et ne {yeni:sera pas ouvert|seront pas ouverts}. Mettez Mozaik à jour.",
  "{yeni} plan Mozaik’in daha yeni bir sürümüyle yazıldığı için açılmadı. Mozaik’i güncelleyin.":
    "{yeni} {yeni:plan a été écrit|plans ont été écrits} avec une version plus récente de Mozaik et n’{yeni:a|ont} pas été {yeni:ouvert|ouverts}. Mettez Mozaik à jour.",
  "Dosyadaki {eksik} plan eksik ya da bozuk, açılmayacak.":
    "{eksik} {eksik:plan du fichier est incomplet ou endommagé et ne sera pas ouvert|plans du fichier sont incomplets ou endommagés et ne seront pas ouverts}.",
  "{acilan} plan açıldı, {eksik} plan eksik ya da bozuk olduğu için açılmadı.":
    "{acilan} {acilan:plan ouvert|plans ouverts} ; {eksik} {eksik:était incomplet ou endommagé et n’a pas été ouvert|étaient incomplets ou endommagés et n’ont pas été ouverts}.",
  "{acilan} plan açıldı.": "{acilan} {acilan:plan ouvert|plans ouverts}.",
  "Bütün planlar tek dosyada": "Tous les plans dans un fichier",
  "Bütün planları dosyaya kaydet ({n} plan)": "Tout enregistrer dans un fichier ({n} {n:plan|plans})",
  "Bu bilgisayardaki bütün planların yerine dosyadakiler geçer":
    "Les plans du fichier remplacent tous ceux de cet ordinateur",
  "Bütün planları dosyadan aç": "Tout ouvrir depuis un fichier",
  "Bütün planları içeren dosya": "Le fichier contenant tous les plans",
  "Bu planın verisi": "Les données de ce plan",
  "Örnek okul verisi": "Données d’école d’exemple",
  "Bu planın yerine hazır örnek okulu koyar":
    "Met l’école d’exemple à la place de ce plan",
  "Örnek okulu yükle": "Charger l’école d’exemple",
  Sıfırla: "Réinitialiser",
  "Her şeyi sil": "Tout supprimer",
  "Veriler nerede": "Où sont les données",
  Anahtar: "Clé",
  Ne: "Quoi",
  Yer: "Taille",
  "Bu bilgisayardaki otomatik yedekler":
    "Sauvegardes automatiques sur cet ordinateur",
  "Henüz otomatik yedek yok; ilki Mozaik bir daha açılınca alınır.":
    "Pas encore de sauvegarde automatique ; la première sera faite à la prochaine ouverture de Mozaik.",
  "Otomatik yedek": "Sauvegarde automatique",
  "bir önceki açılış": "ouverture précédente",
  "{n} açılış önce": "il y a {n} {n:ouverture|ouvertures}",
  "daha yeni bir sürümle yazılmış, bu sürüm açamıyor":
    "écrite par une version plus récente, cette version ne peut pas l’ouvrir",
  "okunamadı": "illisible",
  "O zamana kadar üst çubuktaki **Kaydet** tek çare.":
    "En attendant, **Enregistrer** dans la barre du haut est le seul recours.",
  "**{klasor}** klasörü seçilmiş, ama tarayıcı izni her açılışta yeniden soruyor. **İzin ver** deyin.":
    "Le dossier **{klasor}** est choisi, mais le navigateur redemande l’autorisation à chaque démarrage. Choisissez **Autoriser**.",
  "**{klasor}** · yazılıyor…": "**{klasor}** · écriture…",
  "**Yeni sürüm hazır.** Üstteki **Yenile** düğmesine basın.":
    "**Une nouvelle version est prête.** Appuyez sur le bouton **Recharger** ci-dessus.",
  "**v{surum} çıktı{tarih}.** İndirmek {mb} MB yer kaplar. İndirdikten sonra ne zaman geçeceğinize siz karar verirsiniz.":
    "**v{surum} est sortie{tarih}.** Le téléchargement occupe {mb} Mo. Une fois téléchargée, vous décidez quand basculer.",
  "**v{surum} indi.** Yeniden başlatınca yeni sürüm açılır. Planlarınız kayıtlı, hiçbir şey kaybolmaz.":
    "**v{surum} est téléchargée.** Au redémarrage, la nouvelle version s’ouvre. Vos plans sont enregistrés, rien n’est perdu.",

  // src/ui/settings/Plans.tsx
  "Bu işlem geri alınamaz.": "Cette action est irréversible.",
  "{ogretmen} öğretmen, {sinif} sınıf, {ders} ders ve yerleşmiş {saat} saat silinecek. Bu işlem geri alınamaz.":
    "{ogretmen} {ogretmen:enseignant|enseignants}, {sinif} {sinif:classe|classes}, {ders} {ders:cours|cours} et {saat} {saat:heure placée|heures placées} seront supprimés. Cette action est irréversible.",
  "“{ad}” planı silinecek": "Le plan « {ad} » sera supprimé",
  "Planı sil": "Supprimer le plan",
  "Planlar ({n})": "Plans ({n})",
  "Yeni plan": "Nouveau plan",
  "Boş plan": "Plan vide",
  "Bu planın kopyası": "Copie de ce plan",
  "Öğretmenler, sınıflar ve dersler kalır; dizilmiş program boşalır":
    "Enseignants, classes et cours restent ; l’emploi du temps construit est vidé",
  "Taslak olarak kaydet": "Enregistrer comme brouillon",
  Taslak: "Brouillon",
  İçerik: "Contenu",
  "{ad} adı": "nom de {ad}",
  "· açık olan": "· ouvert",
  "Bu planın verisi bulunamadı": "Les données de ce plan sont introuvables",
  "{ogretmen} öğretmen · {sinif} sınıf · {ders} ders":
    "{ogretmen} {ogretmen:enseignant|enseignants} · {sinif} {sinif:classe|classes} · {ders} {ders:cours|cours}",
  "Bu plana geç": "Basculer sur ce plan",
  "Tek plan silinemez": "Le seul plan ne peut pas être supprimé",
  "Bu planı tamamen siler": "Supprime entièrement ce plan",
  "Taslaktan başla": "Partir d’un brouillon",
  "· verisi yok": "· pas de données",
  "Taslağın kurulumu (derslikler, öğretmenler, sınıflar, dersler) kopyalanır; ** dizilmiş program boş gelir**. Taslağın kendisi değişmez.":
    "La configuration du brouillon (salles, enseignants, classes, cours) est copiée ; **l’emploi du temps construit arrive vide**. Le brouillon lui-même ne change pas.",

  // src/ui/settings/Rules.tsx
  Kurallar: "Règles",
  Kural: "Règle",
  "Şu an": "Actuellement",
  "{kural} kuralı": "la règle {kural}",
  Kapalı: "Désactivée",
  "Aşan yok": "Aucun dépassement",
  "Kendi sınırı olan öğretmenler ({n})":
    "Enseignants ayant leurs propres limites ({n})",
  "Art arda": "D’affilée",
  "Günde en az": "Min. par jour",
  "Aşımlar ({n})": "Dépassements ({n})",
  "Hiçbir sınır aşılmıyor.": "Aucune limite n’est dépassée.",
  "Kendi sınırı olan sınıflar ({n})": "Classes ayant leur propre limite ({n})",

  // src/ui/settings/School.tsx
  "Zil ve günler": "Sonnerie et jours",
  "Okul adı (kâğıtların başında)": "Nom de l’école (en haut des feuilles)",
  "örn. Semiz Kurs": "p. ex. Cours Semiz",
  "ders yok": "pas de cours",
  "{gun} öğle arası": "pause déjeuner du {gun}",
  "Uzun ara yok": "Pas de longue pause",
  "{n}. saatten sonra": "après l’heure {n}",
  "En az bir gün seçmelisiniz.": "Vous devez choisir au moins un jour.",
  "Günün saatleri": "Heures de la journée",
  "Günlük saat sayısı": "Heures par jour",
  "İlk saatin başlangıcı": "Début de la première heure",
  "Başlangıç saati": "Heure de début",
  "Başlangıç dakikası": "Minute de début",
  "Teneffüs (dk)": "Récréation (min)",
  "Öğle arası (dk)": "Pause déjeuner (min)",
  "Saat adları (virgülle ayırın)": "Noms des heures (séparés par des virgules)",
  "{n} ad saat sayısından fazlaydı ve kullanılmadı.":
    "{n} {n:nom dépassait|noms dépassaient} le nombre d’heures et n’{n:a|ont} pas été {n:utilisé|utilisés}.",
  "Bunların {n} saati sabitli, sabitlemeleri de kalkacak.":
    "{n} {n:est épinglée|sont épinglées}, et l’épingle disparaîtra aussi.",
  "Bu dersler havuza dönecek. Geri al ile geri getirebilirsiniz.":
    "Ces cours retourneront dans le bac. Annuler les ramène.",
  "Günlük saat sayısı {n} olacak":
    "La journée aura {n} {n:heure|heures}",
  "{saat}. saatten sonra yerleşmiş {n} saat var.":
    "{n} {n:heure est placée|heures sont placées} après l’heure {saat}.",
  "Saat sayısını düşür":
    "Réduire le nombre",
  "{gun} ders günlerinden çıkacak":
    "{gun} ne sera plus un jour de cours",
  "{gun} günü yerleşmiş {n} saat var.":
    "{n} {n:heure est placée|heures sont placées} le {gun}.",
  "{gun} gününü çıkar":
    "Retirer le {gun}",
  "Zil saatleri": "Horaires de sonnerie",
  Ara: "Pause",
  "Öğle arası, {dk} dk": "Pause déjeuner, {dk} min",
  Bitiş: "Fin",

  // src/ui/setup/Classes.tsx
  Derslik: "Salle",
  "Ada göre": "Par nom",
  "Dersliğe göre": "Par salle",
  "Ders yüküne göre": "Par charge de cours",
  "Yeni sınıf": "Nouvelle classe",
  "Sınıf adı, örn. 510": "Nom de la classe, p. ex. 510",
  "Derslik yok": "Pas de salle",
  "Sınıfları yapıştır": "Coller des classes",
  "Sınıf adı · Derslik adı": "Nom de la classe · Nom de la salle",
  "{ad} → {derslik} dersliği": "{ad} → salle {derslik}",
  "Bu aramaya uyan sınıf yok.":
    "Aucune classe ne correspond à cette recherche.",
  "Ders saati": "Heures de cours",
  "Günde aynı ders ↑": "Même matière/jour ↑",
  "{ad} bir günde aynı dersten en fazla kaç saat":
    "combien d’heures d’une matière {ad} peut avoir en une journée",
  yok: "aucune",
  "Bilgileri ve haftalık programı":
    "Informations et emploi du temps hebdomadaire",

  // src/ui/setup/Paste.tsx
  "Buraya yapıştırın...": "Collez ici...",
  Önizle: "Aperçu",
  "Okunabilir satır bulunamadı.": "Aucune ligne lisible n’a été trouvée.",
  "Excel’de sütunları seçip kopyalayın, aşağıya yapıştırın. Beklenen sıra: **{ornek}**":
    "Sélectionnez et copiez les colonnes dans Excel, puis collez ci-dessous. Ordre attendu : **{ornek}**",
  "**{n} satır okundu.** Aşağıdakiler eklenecek:":
    "**{n} {n:ligne lue|lignes lues}.** Ce qui suit sera ajouté :",

  // src/ui/setup/Rooms.tsx
  "Sınıf sayısına göre": "Par nombre de classes",
  "Yeni derslik": "Nouvelle salle",
  "Derslik adı, örn. A": "Nom de la salle, p. ex. A",
  "Derslikleri yapıştır": "Coller des salles",
  "Derslik adı (her satırda bir tane)": "Nom de la salle (un par ligne)",
  "Bu aramaya uyan derslik yok.":
    "Aucune salle ne correspond à cette recherche.",
  "Sınıf sayısı": "Nombre de classes",

  // src/ui/setup/Subjects.tsx
  "Bir öğretmende var ama listede yok": "Un enseignant l’a, la liste non",
  "· listede değil": "· absent de la liste",
  "{ad} kısaltması": "abréviation de {ad}",
  Varsayılan: "Par défaut",
  "Hazır kısaltma": "Abréviation prête à l’emploi",
  "Listeden çıkar": "Retirer de la liste",
  "Bu branş zaten listede değil":
    "Cette matière n’est de toute façon pas dans la liste",
  "“{ad}” branşı kullanılıyor": "La matière « {ad} » est utilisée",
  "{n} öğretmen bu branşta ({kimler}). Önce onların branşını değiştirin, sonra bu branşı silin.":
    "{n} {n:enseignant a|enseignants ont} cette matière ({kimler}). Changez d’abord leur matière, puis supprimez celle-ci.",
  "Yeni branş (örn. Robotik)": "Nouvelle matière (p. ex. Robotique)",
  "Yeni branş": "Nouvelle matière",
  "Bu branş listede zaten var.": "Cette matière est déjà dans la liste.",
  Kısaltma: "Abréviation",
  "Kısa ad": "Nom court",

  // src/ui/setup/Summary.tsx
  Renkler: "Couleurs",
  "Öğretmen renklerini yeniden dağıt ({n})":
    "Redistribuer les couleurs des enseignants ({n})",
  "Sınıf renklerini yeniden dağıt ({n})":
    "Redistribuer les couleurs des classes ({n})",
  Özet: "Récapitulatif",
  "Hazır branşlar ({n})": "Matières prêtes ({n})",
  "Hazır branşların hepsi listede.": "Toutes les matières prêtes à l’emploi sont déjà dans la liste.",
  "Hazır branşların hepsini listeye ekler": "Ajoute à la liste toutes les matières prêtes à l’emploi",
  "Hepsini ekle": "Toutes les ajouter",
  "{ad} branşını listeye ekler": "Ajoute la matière {ad} à la liste",
  "Listeye ekle": "Ajouter à la liste",
  "Kullanılmayan {n} branş: {hangileri}.": "{n} {n:matière inutilisée|matières inutilisées} : {hangileri}.",
  "Derslik yükü": "Charge des salles",
  "Henüz derslik yok.": "Pas encore de salles.",
  "Hangi sınıflar": "Quelles classes",
  "sınıf yok": "pas de classes",
  "{n} sınıf: {hangileri}": "{n} {n:classe|classes} : {hangileri}",
  "Öğretmen yükü": "Charge des enseignants",
  "Henüz öğretmen yok.": "Pas encore d’enseignants.",
  "Sınıf yükü": "Charge des classes",
  "Henüz sınıf yok.": "Pas encore de classes.",
  "Ders yükü": "Charge de cours",
  "Hiç dersi olmayan öğretmen: {kimler}.":
    "Enseignants sans aucun cours : {kimler}.",
  "**{n} {ne} başkasıyla aynı renkte.** Renk burada bir kimlik: ızgarada, havuzda ve kâğıtta okunuyor.":
    "**{n} {ne} ont la même couleur qu’un autre.** La couleur est ici une identité : elle se lit dans la grille, dans le bac et sur le papier.",
  "Sınıfa yüklenen toplam ders saati, sınıfın **açık** olduğu saatlere sığmalı.":
    "Le total des heures attribuées à une classe doit tenir dans les heures où elle est **ouverte**.",
  "**{n} sınıfın hiç dersi yok** ({hangileri}).":
    "**{n} {n:classe n’a|classes n’ont} aucun cours** ({hangileri}).",

  // src/ui/setup/Teachers.tsx
  Cinsiyet: "Genre",
  "Branşa göre": "Par matière",
  "Açık saate göre": "Par heures ouvertes",
  "Cinsiyete göre": "Par genre",
  "Yeni öğretmen": "Nouvel enseignant",
  "Ad Soyad": "Nom et prénom",
  "Boş bırakırsanız addan üretilir": "Laissé vide, il est déduit du nom",
  "Branş seçin": "Choisissez une matière",
  "+ Yeni branş…": "+ Nouvelle matière…",
  "Yeni branşın adı": "Nom de la nouvelle matière",
  "İkinci branş": "Deuxième matière",
  "Öğretmenleri yapıştır": "Coller des enseignants",
  "Ad Soyad · Kısa ad · Branş · Cinsiyet · İkinci branş · E-posta":
    "Nom et prénom · Nom court · Matière · Genre · Deuxième matière · E-mail",
  "Bu aramaya uyan öğretmen yok.":
    "Aucun enseignant ne correspond à cette recherche.",
  "2. branş": "2e matière",
  Yok: "Aucune",
  "{kim} art arda en fazla kaç saat":
    "au plus combien d’heures d’affilée pour {kim}",
  "{kim} günde en fazla kaç saat":
    "au plus combien d’heures par jour pour {kim}",
  "{kim} geldiği gün en az kaç saat":
    "au moins combien d’heures un jour de présence de {kim}",
  "Branş listesi boş. **Branşlar** adımından ekleyebilirsiniz.":
    "La liste des matières est vide. Vous pouvez les ajouter à l’étape **Matières**.",
  "**Aynı kısa ad birden çok öğretmende:** ızgarada iki satır ayırt edilemez.":
    "**Le même nom court sur plusieurs enseignants :** deux lignes de la grille sont indiscernables.",

  // src/ui/setup/index.tsx
  Başlarken: "Pour commencer",
  "Mozaik’in ne yaptığını görmek isterseniz hazır bir okul yükleyebilirsiniz.":
    "Si vous voulez voir ce que fait Mozaik, vous pouvez charger une école toute prête.",
  "Bir daha gösterme": "Ne plus afficher",
  "{ad} ile başla": "Commencer avec {ad}",
  "Daha önce **taslak** olarak işaretlediğiniz planların kurulumu hazır duruyor. Seçtiğinizden **yeni bir plan** açılır: derslikler, öğretmenler, sınıflar ve dersler kopyalanır, dizilmiş program boş gelir. Taslağın kendisi değişmez.":
    "La configuration des plans marqués comme **brouillons** est prête. En choisir un ouvre **un nouveau plan** : salles, enseignants, classes et cours sont copiés, l’emploi du temps construit arrive vide. Le brouillon lui-même ne change pas.",

  // src/ui/useRowOrder.tsx
  Sıra: "Ordre",
  "{ad}, {n}. sıra, taşımak için yukarı ve aşağı ok":
    "{ad}, position {n}, flèches haut et bas pour déplacer",
  "Elle sıralama için süzmeyi ve sıralamayı kaldırın":
    "Pour réordonner à la main, retirez le filtre et le tri",

  // src/ui/plans/useSample.ts
  "{ogretmen} öğretmen, {sinif} sınıf ve {ders} ders silinecek.":
    "{ogretmen} {ogretmen:enseignant|enseignants}, {sinif} {sinif:classe|classes} et {ders} {ders:cours|cours} seront supprimés.",
  "Bu plandaki her şeyin yerine örnek okul geçecek":
    "L’école d’exemple remplacera tout ce plan",
  "Örnek okul verisi yüklenecek":
    "Les données de l’école d’exemple seront chargées",
  "Yerine koy": "Remplacer",
  Yükle: "Charger",
  "Örnek okul yüklendi.": "École d’exemple chargée.",

  // src/constraints.ts
  "Ders bulunamadı": "Cours introuvable",
  "Ders eksik tanımlı": "Le cours est défini de façon incomplète",
  "Geçersiz hücre": "Case non valide",
  "Bu saat günün dışında": "Cette heure est hors de la journée",
  "{boy} saatlik ders güne sığmıyor":
    "Une leçon de {boy} heures ne tient pas dans la journée",
  "{n}. gün": "jour {n}",
  "{sinif} sınıfının {gun} {saat}. saatte {ders} var": "la classe {sinif} a déjà {ders} le {gun} à l’heure {saat}",
  "başka ders": "un autre cours",
  "{sinif} sınıfı {gun} {saat}. saatte kapalı": "la classe {sinif} est fermée le {gun} à l’heure {saat}",
  "{kim}, {gun} {saat}. saatte kapalı": "L’heure {saat} du {gun} est fermée pour {kim}",
  başka: "une autre",
  "{derslik} dersliğinde {gun} {saat}. saatte {sinif} var": "la salle {derslik} accueille {sinif} le {gun} à l’heure {saat}",
  "başka sınıf": "une autre classe",
  "{derslik} dersliği {gun} {saat}. saatte kapalı": "la salle {derslik} est fermée le {gun} à l’heure {saat}",
  "{kim} art arda {sinir} saatten fazla girmemeli, burada {olan} saat olur":
    "{kim} peut faire au plus {sinir} heures d’affilée ; ici cela ferait {olan}",
  "{ders} {gun} günü var, bu dersle aynı güne konmamalı":
    "{ders} a lieu le {gun} ; ce cours ne doit pas tomber le même jour",
  "{bir} ile {iki} {gun} günü ikisi de var, aynı gün olmamalı.":
    "{bir} et {iki} ont tous deux lieu le {gun} ; ils ne doivent pas tomber le même jour.",
  "Aynı gün olmaması istenen iki ders aynı gündeyse, dersin sayfasındaki **Aynı gün olmasın** satırı onları gösterir.":
    "Quand deux cours qui ne doivent pas tomber le même jour sont le même jour, la ligne **Pas le même jour** de la fiche du cours les montre.",
  "{bir} ile {iki} {gun} günü sabitlenmiş; aynı gün olmamaları istendiği için biri yerinden oynamadan bir yol bulunamaz.":
    "{bir} et {iki} sont épinglés le {gun} ; ils ne doivent pas tomber le même jour, donc aucune solution n’existe tant que l’un ne bouge pas.",
  "İkisi de **sabitlenmişse** **Kalanı diz** öneri arayamaz; birinin sabitlemesini kaldırın ya da başka güne taşıyın.":
    "Si les deux sont **épinglés**, **Placer le reste** ne peut pas chercher de suggestions ; détachez-en un ou déplacez-le à un autre jour.",
  "{kim} {gun} günü en fazla {sinir} saat girmeli, burada {olan} saat olur":
    "{kim} peut faire au plus {sinir} heures le {gun} ; ici cela ferait {olan}",
  "{sinif} sınıfı {gun} günü {ders} dersinden en fazla {sinir} saat görmeli, burada {olan} saat olur":
    "la classe {sinif} peut avoir au plus {sinir} heures de {ders} le {gun} ; ici cela ferait {olan}",
  "{ders} dersi havuza dönecek": "le cours {ders} retournera dans le bac",
  "{dersler} dersleri havuza dönecek":
    "les cours {dersler} retourneront dans le bac",
  "{ders} dersi havuza döndü": "le cours {ders} est retourné dans le bac",
  "{dersler} dersleri havuza döndü":
    "les cours {dersler} sont retournés dans le bac",
  "{gun} {saat}. saatte": "le {gun} à l’heure {saat}",
  "{kim}, {ne_zaman} kapalı": "{ne_zaman} est fermé pour {kim}",
  "{sinif} sınıfı {ne_zaman} kapalı": "{ne_zaman} est fermé pour la classe {sinif}",
  "{derslik} dersliği {ne_zaman} kapalı": "{ne_zaman} est fermé pour la salle {derslik}",

  // src/drag.ts
  "Bu hücreye bırakılamaz": "Impossible de déposer dans cette case",

  // src/entities.ts
  "{sinif} sınıfının {kim} dersi": "le cours de {kim} de la classe {sinif}",
  "Bu sınıf": "Cette classe",
  "{n} saat": "{n} {n:heure|heures}",
  "Açık saat": "Heures ouvertes",
  "Branşı: {brans}": "Matière : {brans}",
  "Henüz dersi yok": "Pas encore de cours",
  "{n} dersi var: {hangileri}": "{n} {n:cours|cours} : {hangileri}",
  "Dersliği: {derslik}": "Salle : {derslik}",
  "Hiçbir sınıf bu dersliği kullanmıyor": "Aucune classe n’utilise cette salle",
  "{n} sınıf paylaşıyor: {hangileri}":
    "partagée par {n} {n:classe|classes} : {hangileri}",

  // src/feasibility.ts
  "Boş yer kalmamış": "Il ne reste plus de place",
  "{kim} {acik} saat açık, {yuk} saat ders yüklenmiş. {fazla} saat fazla.": "{kim} a {acik} heures ouvertes et se voit attribuer {yuk} heures. Cela fait {fazla} de trop.",
  "{kim} {acik} saat açık, {yuk} saat ders yüklenmiş. Zor olacak.": "{kim} a {acik} heures ouvertes et se voit attribuer {yuk} heures. Ce sera serré.",
  "{kim} {acik} saat açık, {yuk} saat ders yüklenmiş.": "{kim} a {acik} heures ouvertes et se voit attribuer {yuk} heures.",
  "{sinif} sınıfına {yuk} saat ders yüklenmiş ama haftada {acik} saati açık. {fazla} saat fazla.":
    "La classe {sinif} a {yuk} heures attribuées mais n’est ouverte que {acik} heures par semaine. Cela fait {fazla} de trop.",
  "{sinif} sınıfı: açık olan {acik} saatin {yuk} saati dolu.":
    "Classe {sinif} : {yuk} de ses {acik} heures ouvertes sont occupées.",
  "{derslik} dersliğini {n} sınıf paylaşıyor ({hangileri}) ve toplam {yuk} saat ders var. Haftada {acik} saati açık, {fazla} saat fazla.":
    "La salle {derslik} est partagée par {n} classes ({hangileri}) pour {yuk} heures au total. Elle est ouverte {acik} heures par semaine, soit {fazla} de trop.",
  "{derslik} dersliği ({hangileri}): açık olan {acik} saatin {yuk} saati dolu.":
    "Salle {derslik} ({hangileri}) : {yuk} de ses {acik} heures ouvertes sont occupées.",
  "{n} kural aşımı": "{n} {n:dépassement de règles|dépassements de règles}",
  "{n} ders kapalı saatte": "{n} {n:cours|cours} à une heure fermée",
  "{n} ders sığmıyor": "{n} {n:cours ne tient|cours ne tiennent} pas",
  "Henüz ders girilmedi": "Aucun cours saisi pour l’instant",
  "{ders} haftada {n} kez konacak ama yalnızca {gun} gün var; en az bir günde iki kez görülecek.":
    "{ders} doit être placé {n} fois par semaine mais il n’y a que {gun} jours ; il apparaîtra deux fois au moins un jour.",
  "{kim} yalnızca {acik} günde açık ama bir dersi haftada {n} kez konacak; bir güne iki kez düşebilir.": "{kim} n’a que {acik} jours ouverts mais un cours doit être placé {n} fois par semaine ; il peut tomber deux fois le même jour.",
  "{ders} {n} ayrı bloğa bölünmüş ve hiç tekli saat bırakmıyor; Mozaik’in deneyebileceği tek şekil bu.":
    "{ders} est divisé en {n} blocs distincts sans laisser aucune heure seule ; c’est la seule forme que Mozaik peut essayer.",
  "{n} ders haftada günden çok kez konacak; en az bir günde iki kez görülecek:":
    "{n} cours doivent être placés plus de fois par semaine qu’il n’y a de jours ; chacun apparaîtra deux fois au moins un jour :",
  "{n} öğretmenin açık günü bir dersinin istediğinden az; bir güne iki kez düşebilir:": "{n} enseignants ont moins de jours ouverts qu’un de leurs cours n’en demande ; il peut tomber deux fois le même jour :",
  "{n} ders bloklara bölünmüş ve hiç tekli saat bırakmıyor; Mozaik’in deneyebileceği tek şekil bu:":
    "{n} cours sont divisés en blocs sans laisser aucune heure seule ; c’est la seule forme que Mozaik peut essayer :",

  // src/import.ts
  "{n}. satır: “{ad}” iki kez geçiyor, biri alındı.":
    "Ligne {n} : « {ad} » apparaît deux fois ; l’une a été retenue.",
  "{n}. satır: “{ad}” için branş boş.":
    "Ligne {n} : la matière de « {ad} » est vide.",
  "{n}. satır: “{ad}” sınıfı iki kez geçiyor, biri alındı.":
    "Ligne {n} : la classe « {ad} » apparaît deux fois ; l’une a été retenue.",
  "{n}. satır: sınıf veya öğretmen boş, atlandı.":
    "Ligne {n} : la classe ou l’enseignant est vide ; ignorée.",
  "{n}. satır: “{sinif} / {kim}” için saat okunamadı, atlandı.":
    "Ligne {n} : les heures de « {sinif} / {kim} » n’ont pas pu être lues ; ignorée.",

  // src/library.ts
  "Adsız plan": "Plan sans nom",
  "Geri gelen plan {n}": "Plan retrouvé {n}",
  "Uygulama (.exe)": "Application (.exe)",
  "Dosya (çift tıklanan .html)": "Fichier (.html ouvert par double-clic)",
  "Windows kurulumu": "Installation Windows",
  Site: "Site",
  "plan listesi": "la liste des plans",
  "otomatik yedek · bir önceki açılış": "sauvegarde automatique · ouverture précédente",
  "otomatik yedek · {n} açılış önce": "sauvegarde automatique · il y a {n} {n:ouverture|ouvertures}",
  "tema tercihi": "préférence de thème",
  "dil tercihi": "préférence de langue",
  "kenar çubuğu tercihi": "préférence de barre latérale",
  "yazı büyüklüğü tercihi": "préférence de taille de texte",
  "ızgara yoğunluğu tercihi": "préférence de densité de grille",
  "arayüz yoğunluğu tercihi": "préférence de densité d’interface",
  "havuz çekmecesi tercihi": "préférence du tiroir du bac",
  "havuz çekmecesinin boyu": "hauteur du tiroir du bac",
  "düğme satırı tercihi": "préférence de barre de boutons",
  "düğme satırı kaydırınca gizlensin mi": "si la barre de boutons se masque au défilement",
  "kişi sayfasında saat gösterimi (artık kullanılmıyor)": "horaires sur la page de la personne (n’est plus utilisé)",
  "ekran hareketleri tercihi": "préférence de mouvements à l’écran",
  "örnek okul satırı görüldü mü": "si la ligne de l’école d’exemple a été vue",
  "kâğıt seçenekleri": "options du papier",
  "görülen sürüm notu": "la version des notes de version vue en dernier",

  // src/rules.ts
  "{kim} {gun} günü": "{kim} le {gun}",
  "{kim_gun} {olan} saat ders veriyor, en fazla {sinir} saat isteniyor.":
    "{kim_gun} fait {olan} heures ; au plus {sinir} étaient demandées.",
  "{kim_gun} sadece {olan} saat ders veriyor, en az {sinir} saat isteniyor.":
    "{kim_gun} ne fait que {olan} heures ; au moins {sinir} étaient demandées.",
  "{kim_gun} art arda {olan} saat ders veriyor, en fazla {sinir} saat isteniyor.":
    "{kim_gun} fait {olan} heures d’affilée ; au plus {sinir} étaient demandées.",
  "{sinif} sınıfı {gun} günü {ders} dersinden {olan} saat görüyor, en fazla {sinir} saat isteniyor.":
    "La classe {sinif} a {olan} heures de {ders} le {gun} ; au plus {sinir} étaient demandées.",
  "{kim} {gun} günü dersleri arasında {olan} saat boşlukta, en fazla {sinir} saat isteniyor.":
    "{kim} a {olan} heure(s) de trou entre les cours le {gun} ; au maximum {sinir} étaient demandées.",
  "{sinif} sınıfı {gun} günü dersleri arasında {olan} saat boşlukta, en fazla {sinir} saat isteniyor.":
    "La classe {sinif} a {olan} heure(s) de trou entre les cours le {gun} ; au maximum {sinir} étaient demandées.",

  // src/solver.ts
  "Haftada {istenen} saat isteniyor, açık saatler ve kurallar en fazla {olabilen} saat veriyor":
    "{istenen} heures par semaine sont demandées ; les heures ouvertes et les règles en autorisent au plus {olabilen}",
  "Program yeniden yapılınca değişiklik gerekmeden kuruluyor":
    "Refait, l’emploi du temps peut être construit sans aucun changement",
  "Uygula ve yeniden yap":
    "Appliquer et refaire",
  "Dizili dersler yerinde kalırken bir yol yok; bu yollar dersleri yeniden diziyor, sabitlenenler yerinde kalır.":
    "Aucune voie ne garde les cours placés où ils sont ; ces voies les replacent, et les cours épinglés restent en place.",
  "Nasıl kurulacağı aranıyor… {sure} sn":
    "Recherche de la façon de construire la semaine… {sure} s",
  "Sınıfların saatlerine dokunmadan bir yol bulunamadı.":
    "Aucune voie n’a été trouvée qui laisse les heures des classes telles quelles.",
  "{liste} ve {son}":
    "{liste} et {son}",
  "{kim} {gun} {saatler}. saat":
    "{kim} le {gun}, heure {saatler}",
  "{ders}: aynı gün en fazla {eski} yerine {yeni} saat":
    "{ders} : au plus {yeni} heures dans une journée au lieu de {eski}",
  "{kim}: günde en fazla {eski} yerine {yeni} saat":
    "{kim} : au plus {yeni} heures par jour au lieu de {eski}",
  "{kim}: art arda en fazla {eski} yerine {yeni} saat":
    "{kim} : au plus {yeni} heures d’affilée au lieu de {eski}",
  "{ders}: {eski} yerine {yeni}":
    "{ders} : {yeni} au lieu de {eski}",
  "{ders}: haftada {eski} yerine {yeni} saat":
    "{ders} : {yeni} heures par semaine au lieu de {eski}",
  "Program o arada değişti. Öneriyi yeniden görmek için Kalanı diz düğmesine basın.":
    "L’emploi du temps a changé entre-temps. Appuyez sur Placer le reste pour revoir une suggestion.",
  "Program değişiklik gerekmeden kuruluyor":
    "L’emploi du temps peut être construit sans aucun changement",
  "İlk arama bu programı bulamadı; ikinci arama buldu ve denetledi.":
    "La première recherche n’a pas trouvé cet emploi du temps ; la seconde l’a trouvé et vérifié.",
  "Uygula ve diz":
    "Appliquer et construire",
  "{ders}: {yeni} versin":
    "{ders} : enseigné par {yeni}",
  "{kim} {gun} {saatler}. saate":
    "{kim} le {gun} à l’heure {saatler}",
  "{kim} {gun} {saatler}. saatlere":
    "{kim} le {gun} aux heures {saatler}",
  "{saatler} de gelebilirse":
    "{saatler} peut aussi venir",
  "{ders} aynı gün {yeni} saat olabilirse":
    "{ders} peut avoir {yeni} heures le même jour",
  "{kim} {gun} {yeni} saat girebilirse":
    "{kim} peut enseigner {yeni} heures le {gun}",
  "{kim} bir günde {yeni} saat girebilirse":
    "{kim} peut enseigner {yeni} heures dans une journée",
  "{kim} art arda {yeni} saat girebilirse":
    "{kim} peut enseigner {yeni} heures d’affilée",
  "{ders} dersini {yeni} verebilirse":
    "{yeni} peut enseigner {ders}",
  "{ders} {yeni} olabilirse":
    "{ders} peut être {yeni}",
  "{ders} haftada {yeni} saat olabilirse":
    "{ders} peut avoir {yeni} heures par semaine",
  "{kosullar} program kuruluyor.":
    "L’emploi du temps peut être construit si {kosullar}.",
  "{kim} {gun}":
    "{kim} le {gun}",
  "{kim}: günlük sınır":
    "{kim} : limite journalière",
  "{kim}: art arda sınırı":
    "{kim} : limite d’heures d’affilée",
  "{ders}: aynı gün sınırı":
    "{ders} : limite le même jour",
  "{ders}: blok şekli":
    "{ders} : forme des blocs",
  "{ders}: haftalık saat":
    "{ders} : heures hebdomadaires",
  "Öğretmenin zaten geldiği güne saat":
    "Des heures un jour où l’enseignant vient déjà",
  "En az saat, yan yana":
    "Le moins d’heures, côte à côte",
  "En az öğretmen":
    "Le moins d’enseignants",
  "Saat ve sınır birlikte":
    "Heures et limites ensemble",
  "Yalnız sınırlar":
    "Limites seulement",
  "Dersi başka öğretmene vermek":
    "Confier le cours à un autre enseignant",
  "Blok şekli":
    "Forme des blocs",
  "Bir yol seçin; her biri tek başına yetiyor, sınıfların saatlerine dokunulmaz.":
    "Choisissez une voie ; chacune suffit seule, et les heures des classes ne sont jamais touchées.",
  "Uygula":
    "Appliquer",
  "Uygula, yeniden yap":
    "Appliquer, refaire",
  "Olmaz":
    "Impossible",
  "Geri al: {ne}":
    "Annuler : {ne}",
  "(daha iyisi aranıyor)":
    "(recherche d’une meilleure)",
  "Başka yollar da aranıyor… {sure} sn":
    "D’autres voies sont aussi recherchées… {sure} s",
  "Yol {n} / {m} deneniyor: {ad}":
    "Essai de la voie {n} sur {m} : {ad}",
  "Aramanın ilerlemesi":
    "Progression de la recherche",
  "Başka yollar ({n})":
    "Autres voies ({n})",
  "(inceltilmedi)":
    "(non affinée)",
  "Arama durduruldu; o ana kadar bir yol bulunmamıştı.":
    "La recherche a été arrêtée ; aucune solution n’avait encore été trouvée.",
  "Arama durduruldu. Bulunan yollar geçerli, ama daha küçükleri olabilir.":
    "La recherche a été arrêtée. Les solutions trouvées fonctionnent, mais il en existe peut-être de plus petites.",
  "Aramayı sürdür":
    "Reprendre la recherche",
  "Arama durdurulduğu için daha küçük bir değişiklik de olabilir.":
    "La recherche a été arrêtée, un changement plus petit est donc possible.",
  "Bir dersi başka öğretmene verip daha az saat":
    "Confier un cours à un autre enseignant, moins d’heures",
  "Birkaç dersi başka öğretmene verip en az saat":
    "Confier quelques cours à d’autres enseignants, le moins d’heures",
  "Cevaplarınız:":
    "Vos réponses :",
  "Olur":
    "Oui",
  "Olur: {ne}":
    "Oui : {ne}",
  "Olmaz: {ne}":
    "Impossible : {ne}",
  "Olur dedi":
    "A dit oui",
  "Olur dedikleriniz yetiyor: program kuruluyor":
    "Vos oui suffisent : l’emploi du temps peut être construit",
  "Olur dediklerinize ek olarak {kosullar} program kuruluyor.":
    "En plus de vos oui, l’emploi du temps peut être construit si {kosullar}.",
  "Uygulayınca cevaplarınız veriye yazılır ve program dizilir.":
    "Appliquer inscrit vos réponses dans les données et construit l’emploi du temps.",
  "Izgarada göster":
    "Afficher sur la grille",
  "Sorular":
    "Questions",
  "Soruları gizle":
    "Masquer les questions",
  "Soruları kopyala":
    "Copier les questions",
  "Soruları yazdır":
    "Imprimer les questions",
  "Sorular panoya kopyalandı.":
    "Questions copiées dans le presse-papiers.",
  "Kopyalamak için Ctrl+C’ye basın":
    "Appuyez sur Ctrl+C pour copier",
  "Siz":
    "Vous",
  "Sizin kararınız":
    "Votre décision",
  "Öğretmenlere sorulacaklar":
    "Questions pour les enseignants",
  "{gun} {saatler}. saate gelebilir misiniz?":
    "Pouvez-vous venir le {gun} à l’heure {saatler} ?",
  "{gun} {saatler}. saatlere gelebilir misiniz?":
    "Pouvez-vous venir le {gun} aux heures {saatler} ?",
  "Bir günde {eski} yerine {yeni} saat girebilir misiniz?":
    "Pouvez-vous enseigner {yeni} heures par jour au lieu de {eski} ?",
  "Art arda {eski} yerine {yeni} saat girebilir misiniz?":
    "Pouvez-vous enseigner {yeni} heures d’affilée au lieu de {eski} ?",
  "{ders} dersini verebilir misiniz?":
    "Pouvez-vous enseigner {ders} ?",
  "Yalnız bu saatler olmaz ({gun} {saatler}. saat)":
    "Seules ces heures sont impossibles ({gun}, heure {saatler})",
  "{gun} günü kapalı": "Fermé le {gun}",
  "{gun} en fazla {n} saat gelebilir":
    "Peut venir le {gun} au plus {n} {n:heure|heures}",
  "{kim} için hiçbir değişiklik olmasın":
    "Aucun changement pour {kim}",
  "{kim} {gun} en fazla {n} saat":
    "{kim} le {gun} : au plus {n} {n:heure|heures}",
  "{kim}: hiçbir değişiklik":
    "{kim} : aucun changement",
  "Önizleme":
    "Aperçu",
  "Önizleme: {yol}":
    "Aperçu : {yol}",
  "Önizlemeyi kapat":
    "Fermer l’aperçu",
  "Hangi program":
    "Quel emploi du temps",
  "Şu anki":
    "Actuelle",
  "Önerilen":
    "Proposée",
  "{n} öğretmen saati açılıyor":
    "{n} {n:heure|heures} d’enseignant {n:s’ouvre|s’ouvrent}",
  "{n} ders yer değiştiriyor":
    "{n} {n:cours change|cours changent} de place",
  "Öneri araması":
    "Recherche de propositions",
  "Bu bilgisayarda henüz aranmadı":
    "Pas encore lancée sur cet ordinateur",
  "{n} iş parçacığında · ilk öneri {ilk} sn · arama {sure} sn":
    "Sur {n} {n:fil|fils} · première proposition {ilk} s · recherche {sure} s",
  "Tek iş parçacığında (yavaş yol) · ilk öneri {ilk} sn · arama {sure} sn":
    "Sur un seul fil (la voie lente) · première proposition {ilk} s · recherche {sure} s",
  "öneri aramasının ölçümleri":
    "mesures de la recherche de propositions",
  "Kurulması için":
    "Pour construire la semaine",
  "Ayrıntı":
    "Détail",
  "Bu değişiklikle bütün dersler yerleşiyor; program bulundu ve denetlendi.":
    "Avec ce changement toutes les leçons trouvent leur place ; l’emploi du temps a été trouvé et vérifié.",
  "Bundan küçük bir değişiklik yetmiyor.":
    "Aucun changement plus petit ne suffit.",
  "Bulduğumuz en küçük değişiklik bu.":
    "C’est le plus petit changement que nous avons trouvé.",
  "Öneri uygulandı ve program dizildi.": "La suggestion a été appliquée et l’emploi du temps construit.",
  "{sinif} sınıfında boş açık saat kalmadı":
    "la classe {sinif} n’a plus aucune heure ouverte libre",
  "Boş kalan saatler bu dersin {boy} saatlik bloğuna uymuyor":
    "les heures restées libres ne conviennent pas au bloc de {boy} heures de ce cours",
  "Tek başına {gun} {saat}. saate sığıyor, sınıfın öbür eksik dersleriyle birlikte sığmıyor": "seul, il tient le {gun} à l’heure {saat}, mais pas avec les autres cours manquants de la classe",
  "{gun} {saat}. saate sığıyor, arama oraya varmadan durdu": "il tient le {gun} à l’heure {saat} ; la recherche s’est arrêtée avant d’y arriver",

  // src/update.ts
  "Güncelleme denetlenemedi.": "La mise à jour n’a pas pu être vérifiée.",

  // src/useFolder.ts
  "Klasöre yazma izni geri alınmış.":
    "L’autorisation d’écrire dans le dossier a été retirée.",
  "Klasöre yazılamadı. Klasör silinmiş ya da taşınmış olabilir.":
    "Impossible d’écrire dans le dossier. Il a peut-être été supprimé ou déplacé.",

  // src/version.ts
  "{gun} {ay} {yil}": "{gun} {ay} {yil}",

  // ---------------------------------------------- the module-level tables
  //
  // VIEWS, KINDS, SECTIONS, DENSITIES, LESSON_MODES, STEPS, RULE_ROWS, the tab
  // labels and their like. A constant cannot hold a hook, so these are
  // translated where they are DRAWN - which means no literal `t('...')` call
  // carries them and they have to be listed by hand.
  Branşlar: "Matières",
  öğretmen: "enseignant",
  sınıf: "classe",
  derslik: "salle",
  branş: "matière",
  ders: "cours",
  "Yük durumu": "État de charge",
  Boş: "Vide",
  Uygun: "Convient",
  Sıkışık: "Serré",
  "Öğretmen görünümü": "Vue enseignant",
  "Sınıf görünümü": "Vue classe",
  Görünüm: "Vue",
  Hakkında: "À propos",
  Künye: "Mentions légales",
  Gizlilik: "Confidentialité",
  "Planlar ve yedek": "Plans et sauvegarde",
  "Bir öğretmen seçin, girdiği bütün sınıfları arka arkaya girin":
    "Choisissez un enseignant et saisissez à la suite toutes les classes qu’il assure",
  Sınıftan: "Depuis une classe",
  "Bir sınıf seçin, o sınıfın derslerini arka arkaya girin":
    "Choisissez une classe et saisissez à la suite ses cours",
  Genel: "Général",
  "Bütün dersler tek listede": "Tous les cours dans une seule liste",
  Liste: "Liste",
  "Açık olan": "Ouvert",
  Toplam: "Total",
  Diz: "Construire",
  Bölüm: "Section",
  "Koyu renk": "Sombre",
  Az: "Réduit",
  Belirtilmemiş: "Non précisé",
  Kadın: "Femme",
  Erkek: "Homme",
  "–": "–",
  "1": "1",
  "2": "2",
  "4": "4",
  Normal: "Normal",
  Küçük: "Petit",
  Büyük: "Grand",
  "Bir A4’e bir program, duvara asılan boy":
    "Un emploi du temps sur A4, la taille qu’on affiche au mur",
  "Alt alta iki program": "Deux emplois du temps l’un sous l’autre",
  "İki sütun, iki satır, dağıtmak için":
    "Deux colonnes, deux lignes, pour distribuer",
  "Okul adı": "Nom de l’école",
  "Başlığın altındaki satırda okulun adı":
    "Le nom de l’école sur la ligne sous le titre",
  "Derslik ve branş": "Salle et matière",
  "Aynı satırda dersliğin harfi ya da öğretmenin branşı":
    "Sur la même ligne, la lettre de la salle ou la matière de l’enseignant",
  "Sütun başlığında 08:30–09:10": "08:30–09:10 dans l’en-tête de colonne",
  "Hücrenin alt satırı": "La ligne du bas de la case",
  "Öğretmenin kısa adı ya da derslik":
    "Le nom court de l’enseignant ou la salle",
  "Çıktı tarihi": "Date d’impression",
  "Sayfanın üstünde yazdırılma tarihi ve saati": "La date et l’heure d’impression en haut de page",
  "Öğretmen art arda en fazla": "Enseignant, au plus d’affilée",
  "Bir öğretmen arka arkaya kaç saat derse girebilir.":
    "Combien d’heures d’affilée un enseignant peut faire cours.",
  "Öğretmen günde en fazla": "Enseignant, au plus par jour",
  "Bir öğretmenin bir gündeki toplam ders saati.":
    "Le total d’heures d’un enseignant en une journée.",
  "Öğretmen günde en az": "Enseignant, au moins par jour",
  "Bir sınıf aynı dersten günde en fazla":
    "Une classe, au plus du même cours par jour",
  "Öğretmenin dersleri arasında en fazla boşluk":
    "Enseignant, écart maximal entre les cours",
  "Bir günde ilk ve son ders arasında kaç saat boş kalabilir. 0 hiç boşluk olmasın demektir.":
    "Combien d’heures peuvent rester vides entre le premier et le dernier cours d’une journée. 0 signifie aucun écart.",
  "Sınıfın dersleri arasında en fazla boşluk":
    "Classe, écart maximal entre les cours",
  Ocak: "janvier",
  Şubat: "février",
  Mart: "mars",
  Nisan: "avril",
  Mayıs: "mai",
  Haziran: "juin",
  Temmuz: "juillet",
  Ağustos: "août",
  Eylül: "septembre",
  Ekim: "octobre",
  Kasım: "novembre",
  Aralık: "décembre",
  Okul: "École",
  Kontrol: "Contrôle",
  Ayarlar: "Réglages",
  "{n} öğretmen": "{n} {n:enseignant|enseignants}",
  "{n} derslik": "{n} {n:salle|salles}",
  "{n} ders": "{n} {n:cours|cours}",
  Dersler: "Cours",
  "{ad} branşının adı": "Nom de la matière {ad}",
  "“{ad}” adı zaten kullanılıyor": "Le nom « {ad} » est déjà utilisé",
  "İki branş aynı adı taşıyamaz. Başka bir ad seçin.":
    "Deux matières ne peuvent porter le même nom. Choisissez-en un autre.",
  "“{eski}” branşı “{yeni}” olacak":
    "La matière « {eski} » deviendra « {yeni} »",
  "{n} öğretmenin branşı da bu adla değişecek ({kimler}).":
    "La matière de {n} enseignants changera avec elle ({kimler}).",
  Değiştir: "Renommer",
  "Verdiği dersler": "Cours assurés",
  "Aldığı dersler": "Cours suivis",
  "Başka öğretmene aktar…": "Confier à un autre enseignant…",
  "{ne} dersi {kim} öğretmenine geçecek": "Le cours de {ne} passera à {kim}",
  Aktar: "Confier",
  "{ne} dersi {kim} öğretmenine geçti.": "Le cours de {ne} est passé à {kim}.",
  "Azalan sıralı. Artana çevirmek için tıklayın":
    "Tri décroissant. Cliquez pour croissant",
  "Artan sıralı. Azalana çevirmek için tıklayın":
    "Tri croissant. Cliquez pour décroissant",
  "Sürükleyerek ya da ok tuşlarıyla sırala":
    "Glissez ou utilisez les flèches pour réordonner",
  "Öğretmen yükleri": "Charges des enseignants",
  "Sınıf yükleri": "Charges des classes",
  "Derslik yükleri": "Charges des salles",

  // ------------------------------------------------------- 2026-08-30
  //
  // The tray's order and filter, the pin ON a card, the timetable library
  // behind one button, and an entity sheet that edits. Written by hand, the
  // way every entry here is: `i18n.test.ts` tells us a key is DEAD, and that
  // one is missing when the sentence is written into t() or <T k> as it is;
  // a key that arrives in a variable still falls back to correct Turkish and
  // says nothing (pitfall 87).
  "Seçenek {n}": "Variante {n}",
  Kaydet: "Enregistrer",
  "Öğretmeni düzenle": "Modifier l’enseignant",
  "Sınıfı düzenle": "Modifier la classe",
  gizli: "masqué",
  İşlemler: "Actions",
  "Bütün dersleri sabitle": "Épingler tous les cours",
  "Bütün sabitlemeleri kaldır": "Tout détacher",
  "{n} sabit ders": "{n} {n:cours épinglé|cours épinglés}",
  "{n} sabit ders vurgulandı.": "{n} {n:cours épinglé mis en évidence|cours épinglés mis en évidence}.",
  "{sinif} sınıfının {gun} {saat}. saatindeki ders sabitlenmiş": "Le cours de {sinif} le {gun}, heure {saat}, est épinglé",
  "{ust} {alt}: buraya sabitle": "{ust} {alt} : épingler ici",
  "{ust} {alt}: sabitlemeyi kaldır": "{ust} {alt} : détacher",
  "Sabitlenmiş. Kaldırmak için tıklayın": "Épinglé. Cliquez pour détacher",
  "Ders {ad} sınıfına taşınsın mı?": "Déplacer le cours vers {ad} ?",
  Taşı: "Déplacer",
  "Yerleşmiş saatler olduğu gibi taşınır.": "Les heures placées suivent.",
  "{n} saat havuza döner, {s} sabitleme kalkar.": "{n} {n:heure retourne|heures retournent} au bac et {s} {s:épinglage est levé|épinglages sont levés}.",
  "Ders {ad} sınıfına taşındı.": "Le cours a été déplacé vers {ad}.",
  "Ders {kim} öğretmenine geçsin mi?": "Confier le cours à {kim} ?",
  "Yerleşmiş saatler olduğu gibi kalır.": "Les heures placées restent en place.",
  "Ders {kim} öğretmenine geçti.": "Le cours est passé à {kim}.",
  "Art arda en fazla": "Consécutives au maximum",
  "Geldiği gün en az": "Au moins, un jour travaillé",
  "Günde aynı dersten en fazla": "Même cours par jour au maximum",
  "Havuz sıralaması": "Ordre du bac",
  "Havuz süzgeci": "Filtre du bac",
  "Izgara sırası": "Ordre de la grille",
  "Uzun dersler önce": "Leçons longues d’abord",
  "En çok kalan": "Le plus grand reste",
  "{n} saatlik dersler": "Leçons de {n} heures",
  "{n} saat kaldı": "il reste {n} {n:heure|heures}",
  "{n} saat süzgeç dışında · sürükleyip bırakın": "{n} {n:heure|heures} derrière le filtre · glissez-déposez",
  Göster: "Afficher",
  Saatler: "Horaires",
  Satır: "Ligne",

  // ------------------------------------ 2026-08-30 · AB2: infolar kısaldı
  //
  // "Çok fazla info var ve çok uzunlar her yerde." One sentence per `.hint`,
  // and what did not fit went to the element’s `title` — the five long
  // entries at the end of this block are those. Grouped by round rather than
  // by source file: the pass touched fifteen screens, and a key here is found
  // by its Turkish sentence anyway.
  "**Az.** Süreler yarıya iner ve **yer değiştiren** hareketler kapanır.":
    "**Réduit.** Les durées sont divisées par deux et tout ce qui SE DÉPLACE est désactivé.",
  "**Mozaik burada kendini güncellemez** ve hiçbir yere bağlanmaz. En son sürüm şuradadır:":
    "**Ici, Mozaik ne se met jamais à jour** et ne se connecte nulle part. Dernière version :",
  "**Bütün planlar** kendiliğinden Belgelerim’e yazılıyor; son {gun} günün yedeği durur.":
    "**Tous les plans** sont écrits seuls dans Documents ; les {gun} derniers jours sont gardés.",
  "**Tarayıcınız klasöre yazmayı desteklemiyor.** Chrome ve Edge destekliyor.":
    "**Votre navigateur ne sait pas écrire dans un dossier.** Chrome et Edge le savent.",
  "**Tercih** yalnız sayar, **Kesin** dersi o hücreye hiç bıraktırmaz.":
    "**Préférence** ne fait que compter ; **Strict** n’autorise jamais la leçon dans cette case.",
  "**Yük**, **Açık**’ı geçerse o sınıfın programı tutmaz.":
    "Si **Charge** dépasse **Ouvert**, l’emploi du temps de cette classe ne tient pas.",
  "Arayüzün dili. Bu bilgisayara aittir, plan dosyasına girmez.":
    "La langue de l’interface. Elle appartient à cet ordinateur, pas au fichier de plan.",
  "Aynı dersliği paylaşan sınıfların **toplam** ders saati de haftaya sığmalı.":
    "Le **total** des heures des classes partageant une salle doit aussi tenir dans la semaine.",
  "Aşağıdakiler **kendi öğretmenleriniz**: bir ad sığmıyorsa yazıyı bir basamak küçültün.": "Ce sont **vos propres enseignants** : si un nom ne tient pas, réduisez le texte d’un cran.",
  "Başka bir tarayıcı bunu **görmez**, “tarama verilerini temizle” onu **siler**.":
    "Un autre navigateur ne le **voit pas**, et « effacer les données » le **supprime**.",
  "Bilgisayarınız “azaltılmış hareket” istiyorsa hareket, ne seçerseniz seçin, **kapalı** kalır.":
    "Si votre ordinateur demande « animations réduites », le mouvement reste **désactivé**.",
  "Bir A4 kâğıda kaç program bassın, ve kâğıttaki yazı ne kadar büyük olsun.":
    "Combien d’emplois du temps par feuille A4, et quelle taille de texte sur le papier.",
  "Bir ders = bir sınıfın bir öğretmenden aldığı haftalık saat.":
    "Un cours = les heures hebdomadaires qu’une classe suit avec un enseignant.",
  "Bir klasör seçin; **bütün planlar** oraya yazılır ve son {gun} günün yedeği durur.":
    "Choisissez un dossier ; **tous les plans** y sont écrits, {gun} jours conservés.",
  "Bir şey belirirken görülen kısa hareketler; kapatmak Mozaik’in işini değiştirmez.":
    "Les courts mouvements à l’apparition ; les couper ne change rien d’autre.",
  "Bu depo yalnız {adres} adresine ait; başka adreste açılan Mozaik’in deposu **ayrıdır**.":
    "Ce stockage appartient au seul {adres} ; Mozaik ouvert à une autre adresse a le sien, **à part**.",
  "Mozaik burada kendini güncelleyebilir ama **düğmeye basmadıkça** hiçbir yere bağlanmaz.":
    "Ici, Mozaik peut se mettre à jour, mais ne se connecte **qu’au clic sur le bouton**.",
  "Bu, Mozaik’in geliştirme ve test sürümü; kendini güncellemez. Denetlemek yalnız yeni sürümün olup olmadığını söyler.":
    "Ceci est la version de développement et de test de Mozaik ; elle ne se met pas à jour elle-même. La vérification indique seulement s’il existe une nouvelle version.",
  "Bu sayılar **bütün okul** için. Bir kuralı kapatmak için **Seviye**’yi **Yok** yapın.": "Ces nombres valent pour **toute l’école**. Pour désactiver une règle, mettez le **Niveau** sur **Aucune**.",
  "Bu tarayıcının bu bilgisayardaki deposunda duruyor.":
    "Il se trouve dans le stockage de ce navigateur, sur cet ordinateur.",
  "Burada ne seçerseniz o kalır; bilgisayarınızın tercihini **izlemez**.":
    "Ce que vous choisissez ici reste ; la préférence du système **n’est pas suivie**.",
  "Böylece aynı branş iki farklı yazımla iki branşa dönüşmez. Kısaltma ızgarada ve yazdırılan sayfada görünür; yalnızca değiştirdikleriniz saklanır. Satırları tutamağından sürükleyerek sıralayabilirsiniz; öğretmen eklerken açılan liste bu sırada gelir.":
    "Ainsi une même matière écrite de deux façons ne devient pas deux matières. L’abréviation apparaît dans la grille et sur la feuille imprimée ; seules vos modifications sont enregistrées. Les lignes se réordonnent par leur poignée, et la liste à l’ajout d’un enseignant suit cet ordre.",
  "Bütün ekranı birlikte büyütür: yazıyı, boşlukları, düğmeleri ve ızgara hücrelerini.":
    "Agrandit tout l’écran d’un coup : texte, espaces, boutons et cellules.",
  "Bütün planlar Belgelerim’deki **{klasor}** klasörüne de yazılıyor; taşınacak şey o.":
    "Tous les plans vont aussi dans **{klasor}** (Documents) ; c’est ce dossier qu’on emporte.",
  "Ders yapılan günleri işaretleyin; yanındaki kutu **öğle arasının** yerini söyler.":
    "Cochez les jours de cours ; la case à côté indique la **pause déjeuner**.",
  "Dersliği olmayan sınıflar için bu kontrol yapılmaz.":
    "Les classes sans salle ne sont pas contrôlées ainsi.",
  "Gün kaçta başlıyor, bir saat ve teneffüs kaç dakika. Zil saatleri bunlardan hesaplanır.":
    "À quelle heure commence la journée, et combien de minutes durent une heure et une récréation. Les horaires de sonnerie en sont déduits.",
  "Hazır bir okul: 25 öğretmen, 20 sınıf, 99 ders. **Açık olan planın yerine geçer.**":
    "Une école toute faite : 25 enseignants, 20 classes, 99 cours. **Remplace le plan ouvert.**",
  "Her planın **verisi ayrıdır**; üst çubuktaki listeden aralarında geçilir.":
    "Chaque plan **a ses propres données** ; la liste du haut passe de l’un à l’autre.",
  "Her sınıfın sabit dersliği; aynı dersliği paylaşan iki sınıf aynı saate konamaz.":
    "La salle fixe de chaque classe ; deux classes qui la partagent ne peuvent coïncider.",
  "Okulun listesinde **bulunmayan** hazır branşlar; eklemek için tıklayın.":
    "Matières intégrées **absentes** de la liste de l’école ; cliquez pour ajouter.",
  "Renk kimliktir: ızgaradaki satırı havuzdaki dersiyle eşleştiren şey budur.":
    "La couleur est une identité : elle relie la ligne de la grille à sa leçon.",
  "Sekmelerin altındaki düğme satırı, sayfayı **aşağı kaydırırken kendiliğinden gizlenir**.": "La barre de boutons sous les onglets **se masque d’elle-même** quand vous défilez.",
  "Silmelerden sonra renkler delik bıraktı; yeniden dağıtmak yalnızca onları sıraya dizer.":
    "Les suppressions ont laissé des trous ; redistribuer ne fait que les remettre en ordre.",
  "Son üç açılıştaki durum otomatik yedek olarak ayrı tutulur; **bu bilgisayara** ve açılıştaki plana aittir.":
    "L’état des trois dernières ouvertures est gardé à part comme sauvegarde automatique ; il appartient à **cet ordinateur** et au plan ouvert au démarrage.",
  "Sınıf başına **{yer}** saat var ({gun} gün × {ders} saat); girilen yük **{yuk}** saat.":
    "**{yer}** heures par classe ({gun} jours × {ders} cours) ; charge saisie : **{yuk}**.",
  "Tarayıcının bu site için ayırdığı depoda duruyor.":
    "Il se trouve dans le stockage que le navigateur réserve à ce site.",
  "Toplam **{yer}**; tarayıcının Mozaik’e ayırdığı yer yaklaşık **5 MB**.":
    "**{yer}** au total ; le navigateur accorde environ **5 Mo** à Mozaik.",
  "{dosya} **bütün planlarınızdır**; yanındakiler onun gün gün duran hâlleri.":
    "{dosya}, c’est **tous vos plans** ; les fichiers voisins en sont les copies du jour.",
  "Öğretmen eklerken branş **bu listeden** seçilir, elle yazılmaz.":
    "À l’ajout d’un enseignant, la matière se prend **dans cette liste**, jamais saisie.",
  "Öğretmenin açık saati, ona yüklenen ders saatinden az olamaz.": "Les heures ouvertes d’un enseignant ne peuvent être inférieures à sa charge.",
  "Üst çubuktaki **Kaydet** açık planı yazar; buradaki dosya **bütün planları**.":
    "**Enregistrer** en haut écrit le plan ouvert ; ce fichier contient **tous les plans**.",
  "İşareti kaldırılan şey kâğıda basılmaz.":
    "Ce qui est décoché ne va pas sur le papier.",
  "E-posta":
    "E-mail",
  "Tek bir e-posta adresi yazılır: ad@ornek.com":
    "Une seule adresse e-mail ici : nom@exemple.fr",
  "Program e-posta uygulamanızda açılır; siz gönderirsiniz.": "L’emploi du temps s’ouvre dans votre application de messagerie ; c’est vous qui l’envoyez.",
  "adres hatalı":
    "adresse erronée",
  "programı boş":
    "emploi du temps vide",
  "e-postaya sığmıyor":
    "trop long pour un e-mail",
  "{kim} için e-postayı aç":
    "Ouvrir l’e-mail pour {kim}",
  "Bu bilgisayarda seçili bir e-posta uygulaması yok.":
    "Aucune messagerie n’est choisie sur cet ordinateur.",
  "E-posta uygulaması açılmadıysa bu bilgisayarda seçili bir e-posta uygulaması yok.":
    "Si aucune messagerie ne s’est ouverte, aucune n’est choisie sur cet ordinateur.",
  "E-posta uygulaması açılamadı.":
    "La messagerie n’a pas pu s’ouvrir.",
  "{ad} · Haftalık ders programı":
    "{ad} · Emploi du temps de la semaine",
  "{n}. saat":
    "Heure {n}",
  "Ders silindi.": "Cours supprimé.",
  "{ne} silindi.": "{ne} : supprimé.",
  "{ne} silindi, yerleşmiş {n} saati de kalktı.": "{ne} : supprimé, avec {n} {n:heure placée|heures placées}.",
  "Yerleşmiş {n} saat havuza döndü.": "{n} {n:heure placée est revenue|heures placées sont revenues} dans le bac.",
  "Yerleşmiş saatler havuza döndü, sabitlenen {n} saat yerinde.": "Les heures placées sont revenues dans le bac ; {n} {n:heure épinglée reste|heures épinglées restent} en place.",
  "{ilk}–{son}, günde {saat} saat": "{ilk}–{son}, {saat} {saat:heure|heures} par jour",
  "Okulu tanıt":
    "Présenter l’école",
  "Okul adını ve zili gir":
    "Saisir le nom et la sonnerie",
  "{n} branş":
    "{n} {n:matière|matières}",
  "Branş ekle":
    "Ajouter des matières",
  "Öğretmen ekle":
    "Ajouter des enseignants",
  "Sınıf ekle":
    "Ajouter des classes",
  "Ders gir":
    "Saisir les cours",
  "{n} kapalı saat":
    "{n} {n:heure fermée|heures fermées}",
  "Kapalı saat yoksa geçin.": "S’il n’y a pas d’heure fermée, passez.",
  "{yer} / {toplam} saat yerleşmiş":
    "{yer} / {toplam} heures placées",
  "Bu bilgisayarda bir kez yazdırıldı":
    "Imprimé une fois sur cet ordinateur",
  "Sınıflara ve öğretmenlere birer sayfa":
    "Une page par classe et par enseignant",
  "Liste tek satıra iner; ? menüsündeki Başlarken onu geri getirir.":
    "La liste se replie sur une ligne ; Pour commencer, dans le menu ?, la ramène.",
  "Listeyi kapat":
    "Fermer la liste",
  "{n} / {toplam} adım":
    "{n} / {toplam} étapes",
  "Sıradaki: {adim}":
    "Ensuite : {adim}",
  "Listeyi göster":
    "Afficher la liste",
  "Listeyi daralt":
    "Replier la liste",
  "yapıldı":
    "fait",
  "yapılmadı":
    "à faire",
  "Başlarken listesi açık mı":
    "si la liste « Pour commencer » est ouverte",
  "Bu Mozaik onu açamıyor. Önce Mozaik’i güncelleyin, sonra dosyayı yeniden açın.":
    "Ce Mozaik ne peut pas l’ouvrir. Mettez d’abord Mozaik à jour, puis rouvrez le fichier.",
  "Dosyada öğretmen, sınıf, ders ya da derslik listesi yok; kesilmiş ya da elle düzenlenmiş olabilir. “Kaydet” ile kaydettiğiniz dosyayı seçin.":
    "Il manque au fichier la liste des enseignants, classes, cours ou salles ; il a peut-être été tronqué ou modifié à la main. Choisissez le fichier enregistré avec « Enregistrer ».",
  "Bu, Mozaik’in kaydettiği bir dosya değil. “Kaydet” ile kaydettiğiniz dosyayı seçin.":
    "Ce n’est pas un fichier enregistré par Mozaik. Choisissez le fichier enregistré avec « Enregistrer ».",
  "**Mozaik başka bir pencerede de açık ve plan orada değiştirildi.** Bu penceredeki son değişiklikler kaydedilmedi. **Yenile**’ye basın.":
    "**Mozaik est aussi ouvert dans une autre fenêtre, et le plan y a été modifié.** Les dernières modifications de cette fenêtre n’ont pas été enregistrées. Appuyez sur **Recharger**.",
  "**Kayıtlı plan açılışta okunamadı.** Üzerine yazılmadı. **Yenile**’ye basın; plan yine gelmezse kaydettiğiniz plan dosyasını **Dosyadan aç** ile açın.":
    "**Le plan enregistré n’a pas pu être lu au démarrage.** Il n’a pas été écrasé. Appuyez sur **Recharger** ; si le plan ne revient pas, ouvrez votre fichier de plan avec **Ouvrir depuis un fichier**.",
  "**Kayıtlı plan daha yeni bir sürümle yazılmış.** Bu sürüm onu açamıyor ve üzerine yazmıyor; burada yapılanlar kaydedilmez. Mozaik’i güncelleyin.":
    "**Le plan enregistré a été écrit par une version plus récente.** Cette version ne peut pas l’ouvrir et ne l’écrase pas ; ce que vous faites ici n’est pas enregistré. Mettez Mozaik à jour.",
  "Bu taslağın içi boş. Silip yeniden oluşturabilirsiniz.":
    "Ce brouillon est vide. Vous pouvez le supprimer et le recréer.",
  "{ad}: {yuk} saat ders, {acik} açık saat. {fazla} saat haftaya sığmaz.": "{ad} : {yuk} heures de cours, {acik} heures ouvertes. {fazla} {fazla:heure ne tient|heures ne tiennent} pas dans la semaine.",
  "{yuk} saat ders, {acik} açık saat. {fazla} saat haftaya sığmaz.": "{yuk} heures de cours, {acik} heures ouvertes. {fazla} {fazla:heure ne tient|heures ne tiennent} pas dans la semaine.",
  "Önce bir branş seçin.":
    "Choisissez d’abord une matière.",
  "Şu an **{gun} gün × {saat} saat** = haftada {yer} saat.":
    "Actuellement **{gun} jours × {saat} heures** = {yer} heures par semaine.",
  "Bütün haftayı aç":
    "Ouvrir toute la semaine",
  "Bütün haftayı kapat":
    "Fermer toute la semaine",
  "Bir öğretmenin PDF’i: öğretmenin sayfasında PDF kaydet.": "Le PDF d’un enseignant : sur la page de l’enseignant, Enregistrer en PDF.",

  // Keyboard on the Program and Müsaitlik grids (erisim/klavye-izgara, 2026-11-15)
  "Haftalık dersler": "Cours de la semaine",
  "{gun} {n}. saat": "{gun}, {n}e heure",
  "açılan öğretmen saatinde": "dans une heure d’enseignant libérée",
  "yeri değişiyor": "change de place",
  "kapalı": "fermé",
  "açık": "ouvert",
  "boş": "vide",
  "Bu dersin satırı ekranda değil.": "La ligne de ce cours n’est pas affichée.",
  "{ders} havuza kaldırıldı.": "{ders} est retourné dans le bac.",
  "{ders} alındı. Hedef hücreyi oklarla seçin, Enter bırakır, Esc vazgeçer.": "{ders} pris. Choisissez la cellule cible avec les flèches ; Entrée dépose, Échap annule.",
  "Taşımadan vazgeçildi.": "Déplacement annulé.",
  "{acik} saat açık, {yuk} saat ders yüklenmiş": "{acik} {acik:heure ouverte|heures ouvertes}, {yuk} {yuk:heure|heures} de cours prévues",
  "Izgaraya gir, bir daha basınca çık": "Entrer dans la grille ; appuyer encore pour en sortir",
  "Hücreden hücreye git": "Aller de cellule en cellule",
  "Satırın başına veya sonuna git, Ctrl ile ilk veya son satıra": "Aller au début ou à la fin de la ligne ; avec Ctrl, à la première ou dernière ligne",
  "Odaklı dersi taşımak için al (sabitse önce P)": "Prendre le cours sélectionné pour le déplacer (s’il est épinglé, d’abord P)",
  "Odaklı dersi sabitle veya sabitlemeyi kaldır": "Épingler ou désépingler le cours sélectionné",
  "Dersler arasında git": "Passer d’une leçon à l’autre",
  "Odaklı dersi ızgaraya koymak için al": "Prendre la leçon sélectionnée pour la poser sur la grille",
  "Tutamakta: havuzun boyunu değiştir, Shift ile daha çok": "Sur la poignée : redimensionner le bac ; avec Maj, par grands pas",
  "Ders eldeyken": "Cours en main",
  "Hedefi bir saat kaydır": "Décaler la cible d’une heure",
  "Bırakılabilecek bir sonraki saate git": "Aller à la prochaine heure possible",
  "Önceki veya sonraki güne git": "Aller au jour précédent ou suivant",
  "Buraya bırak": "Déposer ici",
  "Vazgeç, sürüklerken de": "Annuler, aussi pendant un glisser",
  "Saati aç veya kapat, başlıkta bütün günü veya saati": "Ouvrir ou fermer l’heure ; sur un en-tête, toute la journée ou l’heure",
  "Ders ızgarada görünmüyor; satırı gizli olabilir.":
    "La leçon n’est pas dans la grille ; sa ligne est peut-être masquée.",
  "Ders havuzda görünmüyor; havuz kapalı olabilir.":
    "La leçon n’est pas visible dans le bac ; il est peut-être fermé.",
  "**{ders} dersin {saat} saati kapalı saatte kaldı.** Aşağıdaki **Göster** onu ızgarada bulur.":
    "**{ders} {ders:cours a|cours ont} {saat} {saat:heure|heures} sur une heure fermée.** **Afficher** ci-dessous le trouve dans la grille.",
  "Sebep ve dersler":
    "Raison et cours",
  "{sinif} sınıfının açık saatlerinin hepsi başka derslerle dolu.":
    "Toutes les heures ouvertes de la classe {sinif} sont prises par d’autres cours.",
  "{kim} {n} saatinde kapalı": "{n} d’entre elles sont fermées pour {kim}",
  "{n} saatinde {kim} başka sınıfta":
    "pour {n}, {kim} est avec une autre classe",
  "{n} saatinde {derslik} dersliği dolu":
    "pour {n}, la salle {derslik} est prise",
  "{n} saatinde bir kural izin vermiyor":
    "pour {n}, une règle l’interdit",
  "{sinif} sınıfının {n} boş saati var ama bu dersin blokları onlara sığmıyor.":
    "La classe {sinif} a {n} {n:heure libre|heures libres}, mais les blocs de ce cours n’y tiennent pas.",
  "{sinif} sınıfının {n} boş saati var: {neden}.":
    "La classe {sinif} a {n} {n:heure libre|heures libres} : {neden}.",
  "{zaman}. saatlerde": "aux heures {zaman}",
  "{n} saatine {boy} saatlik ders sığmıyor":
    "{n} {n:ne peut|ne peuvent} pas recevoir sa leçon de {boy} heures",
  "{n} sorun":
    "{n} {n:problème|problèmes}",
  "{brans} dersi de gitti.": "Son cours de {brans} est parti avec elle.",
  "{brans} dersleri de gitti.": "Ses cours de {brans} sont partis avec elle.",
  "{sinif} sınıfının {brans} dersi de gitti.":
    "La classe {sinif} a perdu son cours de {brans}.",
  "{n} sınıfın {brans} dersi de gitti: {siniflar}.":
    "{n} {n:classe a|classes ont} perdu le cours de {brans} : {siniflar}.",
  "Programdan {n} saat kalktı.":
    "{n} {n:heure placée a été retirée|heures placées ont été retirées} de l’emploi du temps.",
  "İçeriğe geç": "Aller au contenu",
  "Ders günü": "Jour de cours",
  "Geri alındı.": "Annulé.",
  "Geri alındı: {ne}": "Annulé : {ne}",
  "Geri almak için Ctrl+Z.": "Ctrl+Z pour annuler.",
  "Arada başka bir değişiklik oldu. Ctrl+Z ile adım adım geri alın.": "Autre chose a changé entre-temps. Annulez pas à pas avec Ctrl+Z.",
  "Öğretmenler, sınıflar, dersler ve dizilmiş program. Bu plan bomboş kalacak. Hemen ardından “Geri al” ile geri gelir.": "Enseignants, classes, cours et l’emploi du temps construit. Ce plan restera entièrement vide. « Annuler » juste après remet tout en place.",
  "Bu plandaki her şey silindi.": "Tout le contenu de ce plan a été supprimé.",
  "**Açık olan plan** tamamen silinir; hemen ardından **Geri al** ile geri gelir.": "**Le plan ouvert** est effacé ; **Annuler** juste après le remet en place.",
  "{kayip} Yerine 25 öğretmen, 20 sınıf, 8 derslik ve 99 ders olan örnek bir okul gelir. Diğer planlara dokunulmaz. Hemen ardından “Geri al” ile geri gelir.": "{kayip} À leur place vient une école d’exemple de 25 enseignants, 20 classes, 8 salles et 99 cours. Les autres plans ne sont pas touchés. « Annuler » juste après remet vos données en place.",
  "Derslik silindi.": "Salle supprimée.",
  "{ad} dersliği silindi.": "Salle {ad} supprimée.",
  "{ad} dersliği silindi, {sinif} sınıfının dersliği boşaldı.": "Salle {ad} supprimée ; la classe {sinif} n’a plus de salle.",
  "{ad} dersliği silindi, {n} sınıfın dersliği boşaldı ({hangileri}). Bu sınıflar artık aynı saate konabilir.": "Salle {ad} supprimée ; {n} {n:classe n’a|classes n’ont} plus de salle ({hangileri}). Ces classes peuvent maintenant être placées à la même heure.",
  "Öğretmen silindi.": "Enseignant supprimé.",
  "Sınıf silindi.": "Classe supprimée.",
  "“{ad}” branşı listeden çıkarıldı.": "« {ad} » a été retirée de la liste des matières.",
  "Program yeniden yapıldı.": "L’emploi du temps a été refait.",
  "Program yeniden yapıldı, sabitlenen {n} saat yerinde kaldı.": "L’emploi du temps a été refait ; {n} {n:heure épinglée est restée|heures épinglées sont restées} en place.",
  "Açıklama: {konu}": "Explication : {konu}",
  "Daha fazla": "Plus",
  "Dosya": "Fichier",
  "Tercih": "Préférence",
  "Yeni dönem için kopyala": "Copier pour un nouveau semestre",
  "Ara ve yap": "Chercher et faire",
  "Planlar arasında geçiş yapar": "Passe d’un plan à l’autre",
  "Yeni dönem için bir kopya açıldı: dersler duruyor, program boş. Eski plan Dosya → Planlar ve yedek’te.": "Une copie pour le nouveau semestre est ouverte : les cours sont là, l’emploi du temps est vide. L’ancien plan est dans Fichier → Plans et sauvegarde.",
  "Gizlensin": "Masqué",
  "Yerleşmiş dersi sürükleyerek taşıyın · Klavye: T ile alın": "Faites glisser un cours placé pour le déplacer · Clavier : prenez-le avec T",
  "Dersleri gir": "Saisir les cours",
  "Kapalı saatleri işaretle": "Marquer les heures fermées",
  "{d} derslik · {b} branş · {o} öğretmen · {s} sınıf": "{d} {d:salle|salles} · {b} {b:matière|matières} · {o} {o:enseignant|enseignants} · {s} {s:classe|classes}",
  "Başlarken listesini göster": "Afficher la liste Pour commencer",
  "Teknik bilgiler": "Informations techniques",
  "**Program tamam.** Bütün dersler yerleşti ve kurallara uyuyor.": "**L’emploi du temps est complet.** Toutes les leçons sont placées et respectent les règles.",
  "Yazdır": "Imprimer",
  "Açık plan": "Plan ouvert",
  "Seviye": "Niveau",
  "{toplam} öğretmenin ilk {kac} tanesi.": "Les {kac} premiers des {toplam} {toplam:enseignant|enseignants}.",
  "Bu dosya bütün planları içeren bir dosya değil. Tek bir planı üst çubuktaki Dosya menüsünden “Dosyadan aç” ile açabilirsiniz.": "Ce fichier ne contient pas tous les plans. Ouvrez un seul plan avec « Ouvrir un fichier » dans le menu Fichier de la barre du haut.",
  "“{plan}” planı okunamıyor, bu yüzden hiçbir plan klasöre yazılmıyor.": "Le plan « {plan} » est illisible, donc aucun plan n’est écrit dans le dossier.",
  "**Plan bu bilgisayarda boş açıldı, ama {klasor} klasöründe daha dolu bir plan dosyası var:** {dosya}, {ogretmen} öğretmen ve {ders} ders. Siz seçene kadar klasöre hiçbir şey yazılmıyor.": "**Le plan s’est ouvert vide sur cet ordinateur, mais le dossier {klasor} contient un fichier de plan plus complet :** {dosya}, {ogretmen} {ogretmen:enseignant|enseignants} et {ders} {ders:cours|cours}. Rien n’est écrit dans le dossier tant que vous n’avez pas choisi.",
  "Belgelerim’deki son kaydı aç": "Ouvrir la dernière sauvegarde dans Documents",
  "Boş başla": "Commencer vide",
  "**Plan çok küçüldü:** {ogretmen} öğretmen ve {ders} ders kaldı, klasördeki son plan dosyasında {eskiOgretmen} öğretmen ve {eskiDers} ders var. O dosya korundu, yeni hâli **{dosya}** adıyla ayrıca yazıldı.": "**Le plan a beaucoup diminué :** il reste {ogretmen} {ogretmen:enseignant|enseignants} et {ders} {ders:cours|cours}, et le dernier fichier de plan du dossier en a {eskiOgretmen} {eskiOgretmen:enseignant|enseignants} et {eskiDers} {eskiDers:cours|cours}. Ce fichier a été gardé ; le nouvel état a été écrit à part sous **{dosya}**.",
  "Yeni hâlini asıl dosya yap": "Faire du nouvel état le fichier principal",
  "{ne} Son silmeyi geri almak için:": "{ne} Pour annuler la dernière suppression :",
  "Geri getir": "Récupérer",
  "Son silme geri alındı.": "La dernière suppression a été annulée.",
  "son silmeden önceki hâl": "état avant la dernière suppression",
  "Kimliği eksik ya da tekrarlanan plan: {adlar}.": "Plan à l’identifiant manquant ou répété : {adlar}.",
  "Siz seçene kadar klasöre hiçbir şey yazılmıyor.": "Rien n’est écrit dans le dossier tant que vous n’avez pas choisi.",
  "Klasördeki son plan dosyasının yerine bu küçük plan yazılır. Eski hâli günlük yedeklerde kalır.": "Ce plan plus petit remplace le dernier fichier de plan du dossier. L’ancien état reste dans les sauvegardes quotidiennes.",

  // src/pure/solver (2026-11-16)
  "{kim}: {yuk} saat ders, {acik} açık saat; {fazla} saat açılmalı": "{kim} : {yuk} heures de cours, {acik} ouvertes ; il faut en ouvrir {fazla}",
  "{sinif}: {yuk} saat ders, {acik} açık saat; {fazla} saat açılmalı": "{sinif} : {yuk} heures de cours, {acik} ouvertes ; il faut en ouvrir {fazla}",
  "{derslik} dersliği: {yuk} saat ders, {acik} açık saat; {fazla} saat açılmalı ya da bir sınıf başka dersliğe geçmeli": "Salle {derslik} : {yuk} heures de cours, {acik} ouvertes ; en ouvrir {fazla} ou passer une classe dans une autre salle",
  "{bir} ile {iki} aynı güne konmamalı: {n1} + {n2} gün gerekiyor, {g} gün var": "{bir} et {iki} pas le même jour : il faut {n1} + {n2} jours, il y en a {g}",
  // The plan-file reminder and the move to the new address (2026-11-16).
  "son plan dosyasının tarihi":
    "date du dernier fichier de plan",
  "**Bu planın bir plan dosyası yok.** Yaptıklarınız yalnız bu tarayıcıda duruyor.":
    "**Ce plan n’a pas de fichier de plan.** Ce que vous avez fait n’est que dans ce navigateur.",
  "**Son plan dosyası {tarih} tarihli.** Ondan sonra yaptıklarınız yalnız bu tarayıcıda duruyor.":
    "**Le dernier fichier de plan date du {tarih}.** Ce que vous avez fait depuis n’est que dans ce navigateur.",
  "Son plan dosyası: {tarih}.":
    "Dernier fichier de plan : {tarih}.",
  "Eski adresteki planlar buraya gelsin mi?":
    "Ramener ici les plans de l’ancienne adresse ?",
  "**Planlar bir plan dosyasına yazıldı** (İndirilenler). Yeni adreste **Bütün planları dosyadan aç** ile açın.": "**Les plans ont été écrits dans un fichier de plan** (Téléchargements). À la nouvelle adresse, ouvrez-le avec **Tout ouvrir depuis un fichier**.",
  "**Planlar yeni adrese taşındı.** Bundan sonra orayı kullanın:":
    "**Les plans sont passés à la nouvelle adresse.** Désormais, utilisez-la :",
  "Yeni adres açıldı. Oradaki soruyu cevaplayın.":
    "La nouvelle adresse est ouverte. Répondez à la question là-bas.",
  "**Mozaik yeni adresine taşındı.** Planlarınız burada da kalır.":
    "**Mozaik a déménagé à une nouvelle adresse.** Vos plans restent aussi ici.",
  "Hiçbir plan taşınmadı.":
    "Aucun plan n’a été déplacé.",
  "Planları taşı":
    "Déplacer les plans",
  // ------------------------------------------- the person page (K5)
  "Sayfasını aç":
    "Ouvrir la page",
  "Gönder":
    "Envoyer",
  "Göndermek için Bilgiler’de e-posta adresini yazın.":
    "Pour envoyer, saisissez l’adresse e-mail dans Informations.",
  "Bilgiler":
    "Informations",
  "Kapalı saatler":
    "Heures fermées",
  "{kim} · kapalı saatler":
    "{kim} · heures fermées",
  "{ne} · Haftalık saat":
    "{ne} · Heures par semaine",
  "saat":
    "h",
  "Sınırları":
    "Limites",
  "Boş kutu okul ayarını kullanır; yazılan sayı onun yerine geçer.":
    "Une case vide prend le réglage de l’école ; un nombre saisi le remplace.",
  "Okul ayarı geçerli: {n}":
    "Réglage de l’école appliqué : {n}",
  "Kendi sayısı; okul ayarı: {n}":
    "Nombre propre ; réglage de l’école : {n}",
  "Öğretmeni sil":
    "Supprimer l’enseignant",
  "Sınıfı sil":
    "Supprimer la classe",
  "+ Yeni öğretmen":
    "+ Nouvel enseignant",
  "+ Yeni sınıf":
    "+ Nouvelle classe",
  "{n} saat kapalı":
    "{n} {n:heure fermée|heures fermées}",
  "{n} saat fazla":
    "{n} {n:heure|heures} de trop",
  // ------------------------------------------- the person page (K5)
  "Kapattığınız saatlerde {n} ders kaldı; silinmedi, haftalık programda kırmızı.":
    "{n} {n:cours reste|cours restent} sur des heures fermées ; rien n’a été supprimé, en rouge dans l’emploi du temps.",
  // ------------------------------------------- the person page (K5)
  "Branş **listeden seçilir**; kısa ad ızgarada satır başlığı olur.":
    "La matière se **choisit dans la liste** ; le nom court ouvre la ligne.",
  "Aynı programı paylaşan öğrenci grubu; **derslik** sınıfın sabit dersliğidir.":
    "Un groupe d’élèves au même emploi du temps ; la **salle** est sa salle fixe.",
  // -------------------------------------------- Sadeleşme, K1–K3 (2026-11-16)
  "Okul bilgileri":
    "Infos de l’école",
  "Yazdır ve gönder":
    "Imprimer et envoyer",
  "Kopya açıldı. Eski plana üst çubuktaki plan seçiciyle dönülür.":
    "Copie ouverte. Le sélecteur de plans de la barre du haut ramène à l’ancien plan.",
  "Önce **Öğretmenler** ve **Sınıflar** sekmelerinde öğretmenleri ve sınıfları, sonra her sınıfın derslerini girin.":
    "Saisissez d’abord les enseignants et les classes dans les onglets **Enseignants** et **Classes**, puis les cours de chaque classe.",
  "Yazdırmaya geç":
    "Aller à l’impression",
  "Saatler ders konduktan **sonra** kapatıldı, hiçbir ders silinmedi. Dersi açık bir saate sürükleyin ya da saati kişinin sayfasında açın.":
    "Les heures ont été fermées **après** le placement ; rien n’a été supprimé. Faites glisser la leçon vers une heure ouverte, ou ouvrez l’heure sur la page de la personne.",
  "Bu derslere konacak hücre kalmamış. Dersin adı onu havuzda gösterir; yer açmak için kişinin sayfasında saat açın ya da bir dersi taşıyın.":
    "Il ne reste aucune case pour ces cours. Le nom d’un cours le montre dans le bac ; pour faire de la place, ouvrez des heures sur la page de la personne ou déplacez une leçon.",
  "Program, **Okul bilgileri → Kurallar**’da girdiğiniz sınırları aşıyor.":
    "L’emploi du temps dépasse les limites de **Infos de l’école → Règles**.",
  "Tek bir planı değil, bu bilgisayardaki bütün planların yerine geçer. Okul bilgileri → Planlar ve yedek bölümündeki “Bütün planları dosyadan aç” düğmesini kullanın.": "Il remplace tous les plans de cet ordinateur, pas un seul. Utilisez « Tout ouvrir depuis un fichier » dans Infos de l’école → Plans et sauvegarde.",
  "**Kurulum tamamlanamadı** (kod {kod}). Mozaik eski hâliyle açıldı, planlarınız yerinde. Bilgisayarı yeniden başlatıp Okul bilgileri → Hakkında’dan tekrar deneyebilirsiniz.":
    "**L’installation n’a pas abouti** (code {kod}). Mozaik s’est ouvert tel qu’il était, vos plans sont en place. Redémarrez l’ordinateur et réessayez depuis Infos de l’école → À propos.",
  "Aynısı sınıf için. Yalnız Programın durumu’nda sayılır.": "Pareil pour une classe. Ne compte que dans l’État de l’emploi du temps.",
  "Bu bilgisayara aittir ve **yazdırmayı etkilemez**; kâğıdın yazısı **Yazdır ve gönder** sekmesinde.":
    "Propre à cet ordinateur et **sans effet sur l’impression** ; le papier est sous **Imprimer et envoyer**.",
  "Bir dersin saatini azaltın ya da kişinin sayfasında kapalı saat açın.":
    "Réduisez les heures d’un cours ou ouvrez des heures fermées sur la page de la personne.",
  "Ders eklemek için önce en az bir öğretmen ve bir sınıf girin.":
    "Pour ajouter un cours, saisissez d’abord au moins un enseignant et une classe.",
  "**Sınıflar → Dersler**’de ders silinebilir, yeni ders eklenebilir.":
    "Dans **Classes → Cours**, un cours peut être supprimé ou ajouté.",
  "Önce dersleri girip **Program** sekmesinde programı yapın.":
    "Saisissez d’abord les cours, puis faites l’emploi du temps dans l’onglet **Emploi du temps**.",
  "Bu plandaki öteki programlarda da {n} saat kalkacak.":
    "{n} {n:heure disparaîtra|heures disparaîtront} aussi des autres emplois du temps de ce plan.",
  "Dersliğin kapalı olduğu saatlere tıklayın. O dersliği kullanan sınıflar o saatte ders yapamaz.":
    "Cliquez sur les heures où la salle est fermée. Les classes qui utilisent cette salle ne peuvent alors pas avoir cours.",
  "Bir öğretmene özel sayı: **Öğretmenler** listesinde kişinin sayfası.":
    "Pour un enseignant : sa page, depuis la liste **Enseignants**.",
  "Bir sınıfa özel sayı: **Sınıflar** listesinde sınıfın sayfası.":
    "Pour une seule classe : sa page, depuis la liste **Classes**.",
  "Henüz öğretmen yok. **Öğretmenler** sekmesinden ekleyin; burası o listeyi gösterir.":
    "Pas encore d’enseignants. Ajoutez-les dans l’onglet **Enseignants** ; c’est cette liste qui s’affiche ici.",
  "Excel’deki bir listeyi almak için listelerin başındaki Excel’den yapıştır düğmesini kullanın.":
    "Pour reprendre une liste d’Excel, utilisez le bouton « Coller depuis Excel » en tête des listes.",
  // ------------------------------------------- Eski hâline dön (K8)
  "Eski hâline dön": "Revenir à un jour précédent",
  "Dünkü hâline dön": "Revenir à hier",
  "Bu hâline dön": "Revenir à ce jour",
  "Mozaik her gün bu planın bir kopyasını kendiliğinden saklar, **son 7 gün** burada. Döndüğünüzde şimdiki hâli de saklanır ve **Geri al** ile geri gelir.": "Chaque jour, Mozaik garde de lui-même une copie de ce plan ; les **7 derniers jours** sont ici. En revenant en arrière, le plan tel qu’il est maintenant est gardé lui aussi, et **Annuler** le ramène.",
  "Henüz eski bir kopya yok. İlki, yarın bir şey değiştirdiğinizde burada olur.": "Pas encore de copie précédente. La première sera ici demain, dès que vous changerez quelque chose.",
  "Plan eski hâline döndü: {gun}.": "Le plan est revenu à son état du {gun}.",
  "günlük kopya": "copie quotidienne",
  "{hafta} {gun} {ay}": "{hafta} {gun} {ay}",
  "Sayfa {n} / {m}": "Page {n} sur {m}",
  "Telefon": "Téléphone",
  "Göndermek için Bilgiler’de telefon numarasını yazın.": "Pour l’envoyer, saisissez le numéro de téléphone dans Informations.",
  "PDF kaydet": "Enregistrer en PDF",
  "{ad} İndirilenler klasörüne kaydedildi. İletiye ya da sohbete ataşla ekleyin.": "{ad} a été enregistré dans le dossier Téléchargements. Joignez-le au message ou à la discussion avec le trombone.",
  // ------------------------------------------- the dated layer (DayDialog.tsx)
  "Boş geçsin": "Classe libre",
  "Bu gün değişen ders yok.": "Aucun cours ne change ce jour.",
  "bu hafta {n}": "{n} cette semaine",
  "Bu hafta: {gunler}, {n} değişiklik": "Cette semaine : {gunler}, {n} {n:changement|changements}",
  "Bu haftanın değişikliklerini sil": "Supprimer les changements de la semaine",
  "Bugün kim yok?": "Qui est absent aujourd’hui ?",
  "Yok olan ekle…": "Ajouter un absent…",
  "Yok olanlar": "Absent",
  "Bugün yok…": "Absent aujourd’hui…",
  "İkame listesi": "Liste des remplacements",
  "İkame: bu hafta {m}, toplam {n} saat": "Remplacements : {m} cette semaine, {n} {n:heure|heures} au total",
  "Seçilmedi": "Non choisi",
  "Son gün": "Dernier jour",
  "Yerine": "Remplacé par",
  "İkame gerekmez": "Pas de remplacement",
  "Değişen": "Modifié",
  "Temel haftaya dön": "Revenir à la semaine habituelle",
  "{n}. saate": "À l’heure {n}",
  "Bir dersi değiştir…": "Modifier un cours…",
  "Programda göster": "Afficher dans l’emploi du temps",
  "Ayrı plan yap":
    "En faire un plan à part",
  "Önceki programa dön": "Revenir à l’emploi du temps précédent",
  "Yok say": "Ignorer",
  "{n}. sütun": "Colonne {n}",
  "Daha büyük": "Plus grand",
  "Çok büyük": "Très grand",
  "Yazıyı büyüt": "Agrandir le texte",
  "Branşa göre süz": "Filtrer par matière",
  "4 saat: 2+2 = iki gün ikişer saat": "4 heures : 2+2 = deux jours, deux heures chacun",
  "son 7 gün": "7 derniers jours",
  "bütün planlar": "tous les plans",
  "Ders süresi (dk)": "Durée du cours (min)",
  "Ekrandaki plan dosyadakiyle değiştirilecek. Bundan sonra “Geri al” bu açılıştan öncesine dönemez. Vazgeçme ihtimaliniz varsa önce “Kaydet” deyin.": "Le plan à l’écran sera remplacé par celui du fichier. Ensuite, « Annuler » ne pourra pas revenir avant cette ouverture. Si vous pouvez changer d’avis, cliquez d’abord sur « Enregistrer ».",
  "**Mozaik burada kendini günceller.** Yeni sürüm çıkınca üstte bir satır belirir; **Yenile** demedikçe hiçbir şey değişmez.": "**Ici, Mozaik se met à jour tout seul.** Une ligne apparaît en haut à chaque nouvelle version ; rien ne change sans **Recharger**.",
  "Mozaik kendiliğinden saklıyor; dosya taşımak ve saklamak için.": "Mozaik enregistre tout seul ; le fichier sert à le déplacer et à le conserver.",
  "WhatsApp açılamadı.": "Impossible d’ouvrir WhatsApp.",
  "İpuçları": "Conseils",
  "Kapalı gün": "Jours fermés",
  "{n} aşım": "{n} {n:dépassement|dépassements}",
  "Hepsini seç": "Tout sélectionner",
  "Hiçbirini seçme": "Ne rien sélectionner",
  "E-postayla gönder": "Envoyer par e-mail",
  "WhatsApp’la gönder": "Envoyer par WhatsApp",
  "{n} öğretmenin e-posta adresi yok.": "{n} {n:enseignant n’a|enseignants n’ont} pas d’adresse e-mail.",
  "Hep görünsün": "Toujours visible",
  "Kaydırınca gizlensin": "Masquer au défilement",
  "Kural aşımları": "Dépassements de règles",
  "Yeni sürüm notu var": "Il y a une nouvelle note de version",
  // ------------------------------------------- denetim/kisi: kişi sayfası, Özet, Hepsi
  "{ad} bugün yok olarak işaretle": "Marquer {ad} comme absent aujourd’hui",
  "Bütün öğretmenler saatlerine sığıyor.": "Tous les enseignants tiennent dans leurs heures.",
  "Bütün sınıflar saatlerine sığıyor.": "Toutes les classes tiennent dans leurs heures.",
  "Hepsi": "Tous",
  "Diğer bilgiler": "Autres informations",
  "{ne} · {brans} dersi için işlemler": "Actions pour le cours {ne} · {brans}",
  "Kalanı diz": "Placer le reste",
  "Sabitle": "Épingler",
  "{ders} yerleşti ve sabitlendi.": "{ders} placé et épinglé.",
  "{ders} yerleşti ve sabitlendi: {yer}.": "{ders} placé et épinglé : {yer}.",
  "{olay}, yerlerinde sabitlendi.": "{olay} ; épinglés à leur place.",
  "{ders} yerleşti ve sabitlendi; {olay}.": "{ders} placé et épinglé ; {olay}.",
  "Kalan dizildi, {adlar} yer değiştirdi.": "Le reste est placé ; {adlar} ont été déplacés.",
  "Kalan dizildi, {adlar} ve {n} ders daha yer değiştirdi.": "Le reste est placé ; {adlar} et {n} {n:autre cours|autres cours} déplacés.",
  "Bekleyen dersleri kurallara uyarak yerleştirir; sabitlenenlere dokunmaz (elle koyduklarınız sabitlenir)": "Place les cours non placés en respectant les règles ; les cours épinglés restent (ce que vous posez à la main est épinglé)",
  "Dersi yerinden oynatılabilir yapar: Kalanı diz ya da Yeniden yap taşıyabilir.": "Rend le cours de nouveau déplaçable : Placer le reste ou Placer à nouveau peut le déplacer.",
  "Dersi bulunduğu yerde tutar: Kalanı diz ve Yeniden yap ona dokunmaz.": "Garde le cours en place : Placer le reste et Placer à nouveau n’y touchent pas.",
  "Bu ders sabitlenmiş. Taşımak için önce P ile sabitlemeyi kaldırın.": "Ce cours est épinglé. Pour le déplacer, retirez d’abord l’épingle avec P.",
  "Dersleri yerleştirmek için Kalanı diz düğmesine basın.": "Pour placer les cours, appuyez sur le bouton Placer le reste.",
  "Renkler neye göre": "Couleurs selon",
  "{ad} bugün yok olarak işaretlendi.": "{ad} a été marqué absent aujourd’hui.",
  "{ad} için son gün {gun}; {n} ikame kalktı.": "{ad} est absent jusqu’au {gun} ; {n} {n:remplacement supprimé|remplacements supprimés}.",
  "{ad} için yokluk silindi; {n} ikame kalktı.": "{ad} n’est plus absent ; {n} {n:remplacement supprimé|remplacements supprimés}.",
  "{ad} artık {gun} günü yok; {n} ikame kalktı.": "{ad} est maintenant absent le {gun} ; {n} {n:remplacement supprimé|remplacements supprimés}.",
  "{ad} İndirilenler klasörüne kaydedildi.": "{ad} a été enregistré dans le dossier Téléchargements.",
  "Dikkat: ders {eski} idi, {kim} {yeni} öğretmeni; ders {yeni} olarak görünecek.": "Attention : le cours était {eski}, {kim} enseigne {yeni} ; le cours apparaîtra comme {yeni}.",
  "Okulun adı, zili, öğretmenleri ve sınıfları.": "Le nom, la sonnerie, les enseignants et les classes de l’école.",
  "Kendi okulum": "Mon propre établissement",
  "Boş bir plan açıldı. Örnek okul, plan seçicide duruyor.": "Un plan vide a été ouvert. L’école d’exemple reste dans le sélecteur de plans.",
  "Bu örnek okul.": "Voici l’école d’exemple.",
  "Kendi okulumla başla": "Commencer avec mon établissement",
  "? Yardım": "? Aide",
  "Bu ders sabitlenmiş. Taşımak için sağ tıklayıp Sabitlemeyi kaldır’ı seçin.": "Ce cours est épinglé. Pour le déplacer, faites un clic droit et choisissez Détacher.",
  "Sabitlenmiş. Sağ tıklayarak sabitlemeyi kaldırabilirsiniz": "Épinglé. Clic droit pour le détacher",
  "{ad} için bu gün ders yok, değişecek ders yok.": "{ad} n’a aucun cours ce jour, rien à changer.",
  "{kim} {gun} {saat}. saatte {sinif} sınıfında": "{kim} est avec la classe {sinif} le {gun} à l’heure {saat}",
  "Açık renk": "Clair",
  "Tam": "Complet",
  "Okula geldiği gün boşuna gelmesin. Yalnız Programın durumu’nda sayılır.": "Qu’on ne vienne pas à l’école pour rien. Ne compte que dans l’État de l’emploi du temps.",
  "Kapatmak ya da açmak istediğiniz saate tıklayın.": "Cliquez sur l’heure que vous voulez fermer ou rouvrir.",
  "Soru çözümü": "Exercices",
  "Soru çözüm saati": "Heure d’exercices",
  "SÇ": "EX",
  "Kaldır": "Retirer",
  "{kim} o saatte soru çözümünde": "{kim} est en séance d’exercices à cette heure",
  "{kim} {n} saatinde soru çözümünde": "{kim} est en séance d’exercices pour {n} d’entre elles",
  "{n} soru çözüm saati de kalkacak.": "{n} {n:heure d’exercices|heures d’exercices} seront aussi retirées.",
  "Geri al ile geri getirebilirsiniz.": "Vous pouvez les rétablir avec Annuler.",
  "{kim}, {gun} {saat}. saat": "{kim}, {gun}, heure {saat}",
  "Soru çözüm saati eklendi: {yer}.": "Heure d’exercices ajoutée : {yer}.",
  "Soru çözüm saati kaldırıldı: {yer}.": "Heure d’exercices retirée : {yer}.",
  "Her gün bu saat": "Chaque jour à cette heure",
  "Soru çözüm saati {n} güne eklendi.": "Heure d’exercices ajoutée sur {n} {n:jour|jours}.",
  "Atlanan: {gunler}.": "Sautés : {gunler}.",
  "{sinif} sınıfındaki {ders} dersi {gun} {saat}. saate kaydırılsın mı?": "Déplacer le cours de {ders} de la classe {sinif} au {gun}, {saat}e heure ?",
  "{konan} yerleşti ve sabitlendi; {sinif} {ders} {gun} {saat}. saate kaydı.": "{konan} placé et épinglé ; {sinif} {ders} déplacé au {gun}, {saat}e heure.",
  "Kaydır ve koy": "Déplacer et placer",
  "{n} saat havuza döner.": "{n} {n:heure retourne|heures retournent} au bac.",
  "Bu plandaki öteki programlarda da {n} saat havuza döndü.": "{n} {n:heure est aussi retournée|heures sont aussi retournées} au bac dans les autres emplois du temps de ce plan.",
  "Bu plandaki öteki programlarda {n} saat havuza döndü.": "{n} {n:heure est retournée|heures sont retournées} au bac dans les autres emplois du temps de ce plan.",
  "Bu plandaki öteki programlarda da {n} saat havuza dönecek.": "{n} {n:heure retournera|heures retourneront} aussi au bac dans les autres emplois du temps de ce plan.",
  "Bu programda bir şey değişmez; bu plandaki öteki programlarda {n} saat havuza dönecek.": "Rien ne change dans cet emploi du temps ; {n} {n:heure retournera|heures retourneront} au bac dans les autres emplois du temps de ce plan.",
  "{n} saat havuza döndü.": "{n} {n:heure est retournée|heures sont retournées} au bac.",
  "{s} sabitleme kalktı.": "{s} {s:épinglage a été levé|épinglages ont été levés}.",
  "{n} saat havuza döndü, {s} sabitleme kalktı.": "{n} {n:heure est retournée|heures sont retournées} au bac et {s} {s:épinglage a été levé|épinglages ont été levés}.",
  "Bu programda bir şey değişmez; bu plandaki öteki programlarda {s} sabitleme kalkacak.": "Rien ne change dans cet emploi du temps ; {s} {s:épinglage sera levé|épinglages seront levés} dans les autres emplois du temps de ce plan.",
  "Bu programda bir şey değişmez; bu plandaki öteki programlarda {n} saat havuza dönecek, {s} sabitleme kalkacak.": "Rien ne change dans cet emploi du temps ; {n} {n:heure retournera|heures retourneront} au bac et {s} {s:épinglage sera levé|épinglages seront levés} dans les autres emplois du temps de ce plan.",
  "Bu plandaki öteki programlarda {n} saat havuza dönecek.": "{n} {n:heure retournera|heures retourneront} au bac dans les autres emplois du temps de ce plan.",
  "Bu plandaki öteki programlarda da {s} sabitleme kalktı.": "{s} {s:épinglage a aussi été levé|épinglages ont aussi été levés} dans les autres emplois du temps de ce plan.",
  "Bu plandaki öteki programlarda {s} sabitleme kalktı.": "{s} {s:épinglage a été levé|épinglages ont été levés} dans les autres emplois du temps de ce plan.",
  "Bu plandaki öteki programlarda da {s} sabitleme kalkacak.": "{s} {s:épinglage sera aussi levé|épinglages seront aussi levés} dans les autres emplois du temps de ce plan.",
  "Bu plandaki öteki programlarda {s} sabitleme kalkacak.": "{s} {s:épinglage sera levé|épinglages seront levés} dans les autres emplois du temps de ce plan.",
  "Bu plandaki öteki programlarda da {n} saat havuza döndü, {s} sabitleme kalktı.": "Dans les autres emplois du temps de ce plan aussi, {n} {n:heure est retournée|heures sont retournées} au bac et {s} {s:épinglage a été levé|épinglages ont été levés}.",
  "Bu plandaki öteki programlarda {n} saat havuza döndü, {s} sabitleme kalktı.": "{n} {n:heure est retournée|heures sont retournées} au bac et {s} {s:épinglage a été levé|épinglages ont été levés} dans les autres emplois du temps de ce plan.",
  "Bu plandaki öteki programlarda da {n} saat havuza dönecek, {s} sabitleme kalkacak.": "Dans les autres emplois du temps de ce plan aussi, {n} {n:heure retournera|heures retourneront} au bac et {s} {s:épinglage sera levé|épinglages seront levés}.",
  "Bu plandaki öteki programlarda {n} saat havuza dönecek, {s} sabitleme kalkacak.": "{n} {n:heure retournera|heures retourneront} au bac et {s} {s:épinglage sera levé|épinglages seront levés} dans les autres emplois du temps de ce plan.",
  "{s} sabitleme kalkar.": "{s} {s:épinglage est levé|épinglages sont levés}.",
  "{ad} sınıfı bu gün yok; o günün dersleri yapılmayacak.": "La classe {ad} est absente ce jour ; les cours de ce jour n’auront pas lieu.",
  "Aynı sınıfın aynı dersten bir günde göreceği saat.": "Les heures qu’une même classe a du même cours dans une journée.",
  "Altında kalan yok": "Aucun en dessous",
  "{n} altında": "{n} en dessous",
  "Örnek okul": "École d’exemple",
  "Neden bekliyor?": "Pourquoi attend-il ?",
  "Oklarla gezin. T taşır, P sabitler, Enter menüyü açar, Delete havuza kaldırır. Bütün kısayollar: ?": "Déplacez-vous avec les flèches. T déplace, P épingle, Entrée ouvre le menu, Suppr renvoie au bac. Tous les raccourcis : ?",
  "Bu bilgisayar": "Cet ordinateur",
  "{ad} (taslak)": "{ad} (brouillon)",
  "{ad} taslağı": "Brouillon de {ad}",
  "{ad} → yeni plan": "{ad} → nouveau plan",
  "{ad} (yeni dönem)": "{ad} (nouveau semestre)",
  "{ad} rengi: {n}": "Couleur de {ad} : {n}",
  "Renk {n}": "Couleur {n}",
  "{ad} rengi": "Couleur de {ad}",
  "{n} satırı ekle": "Ajouter {n} {n:ligne|lignes}",
  "…ve {n} tane daha. Aramak için yazın.": "…et {n} de plus. Tapez pour chercher.",
  "{ad} ({kisa}) · Haftalık ders programı": "{ad} ({kisa}) · Emploi du temps hebdomadaire",
  "**{n} sınıfın dersliği yok** ({adlar}). Derslik çakışması onlar için hiç kontrol edilmez.": "**{n} {n:classe n’a|classes n’ont} pas de salle** ({adlar}). Les conflits de salle ne sont jamais vérifiés pour {n:elle|elles}.",
  "Bu öğretmen için henüz ders girilmemiş. Yukarıdaki satırdan ekleyin.": "Aucun cours saisi pour cet enseignant. Ajoutez-les dans la ligne ci-dessus.",
  "Bu sınıf için henüz ders girilmemiş. Yukarıdaki satırdan ekleyin.": "Aucun cours saisi pour cette classe. Ajoutez-les dans la ligne ci-dessus.",
  "**{klasor}** klasörüne yazıldı, saat {saat}.": "Écrit dans le dossier **{klasor}** à {saat}.",
  "Klasörü yeniden seçin. O zamana kadar işiniz yalnız tarayıcıda duruyor.": "Choisissez de nouveau le dossier. D’ici là, votre travail n’est que dans le navigateur.",
  "Renkli": "En couleur",
  "Siyah-beyaz": "Noir et blanc",
  "{ad} sınıfı {oda} dersliğine geçecek": "La classe {ad} passera en salle {oda}",
  "{ad} sınıfı {oda} dersliğine geçti.": "La classe {ad} est passée en salle {oda}.",
  "Dersliği değiştir": "Changer de salle",
};

registerSozluk("fr", FR);
