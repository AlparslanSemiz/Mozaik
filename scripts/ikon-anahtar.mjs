// lucide-react'in her simge yolu bir React `key`'i taşıyor: `key: "qrunsl"`
// gibi altı karakterlik rastgele bir dizge. Derlenmiş dosyada 164 tane, ve
// rastgele oldukları için brotli onları sıkıştıramıyor: ~0,8 kB.
//
// Derlemede silinir. Davranış aynı: simgenin yolları sabit bir dizi, hiç
// yeniden sıralanmaz, yani React onları sırayla eşler ve anahtar DOM'a hiç
// yazılmaz. Anahtarsız dizi uyarısı yalnız geliştirme yapısında var, ve
// bu eklenti yalnız derlemede koşar (`apply`); geliştirme sunucusu ve vitest
// simgeleri olduğu gibi yükler. İki vite yapılandırması da kullanır.

const SIMGE = /[\\/]lucide-react[\\/]dist[\\/]esm[\\/]icons[\\/][^\\/]+\.mjs$/;
const ANAHTAR = /,\s*key:\s*"[^"]*"/g;

/** @param {string} kod */
export function anahtarSil(kod) {
  return kod.replace(ANAHTAR, '');
}

/** @returns {import('vite').Plugin} */
export function ikonAnahtarEklentisi() {
  return {
    name: 'mozaik-ikon-anahtar',
    apply: 'build',
    transform(kod, id) {
      if (!SIMGE.test(id)) return null;
      return { code: anahtarSil(kod), map: null };
    },
  };
}
