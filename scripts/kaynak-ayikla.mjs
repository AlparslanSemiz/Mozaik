// index.html'in yalnız kaynakta iş gören iki parçası, derlemede çıkarılır.
//
// 1. HTML yorumları. Depoyu okuyan için yazıldılar (tema önyüklemesinin ve
//    kaynak şablonu uyarısının gerekçesi), ve derlenmiş dosyaya bir buçuk
//    kilobayt Türkçe düzyazı olarak giriyorlardı: brotli'de ~0,7 kB.
// 2. Kaynak şablonu uyarısı (`<script data-yalniz-kaynak>`, tuzak 72). Kendi
//    koşulu derlenmiş dosyada hiçbir zaman tutmaz (singlefile modülün `src`'sini
//    kaldırıyor, e2e/temel.spec.ts 77), yani orada ölü kod: brotli'de ~0,3 kB.
//
// `order: 'pre'`, yani şablonun kendisine uygulanır, singlefile kodu gömmeden
// önce: gömülen betikte "<!--" geçen bir dizge olsa bile ona dokunulmaz.
// Geliştirme sunucusu ve çift tıklanan kaynak index.html değişmez (`apply`).
// İki vite yapılandırması da kullanır.

const UYARI = /<script data-yalniz-kaynak>[\s\S]*?<\/script>\s*/;

/** @param {string} html */
export function kaynakAyikla(html) {
  if (!UYARI.test(html)) {
    // Uyarı adını değiştirip burada bulunmazsa dosyaya sessizce geri girerdi.
    throw new Error('index.html: <script data-yalniz-kaynak> bulunamadı');
  }
  return html.replace(UYARI, '').replace(/<!--[\s\S]*?-->\s*/g, '');
}

/** @returns {import('vite').Plugin} */
export function kaynakAyiklaEklentisi() {
  return {
    name: 'mozaik-kaynak-ayikla',
    apply: 'build',
    transformIndexHtml: { order: 'pre', handler: kaynakAyikla },
  };
}
