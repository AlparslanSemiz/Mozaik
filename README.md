<!-- ad: ASDers Çizelge -->
# ASDers Çizelge · Ders Programı

A tool for laying out a school's weekly timetable. Works offline, no account.
Okulun haftalık ders programını dizmek için araç. İnternetsiz çalışır, hesap istemez.

**[Try it in the browser / Tarayıcıda deneyin](https://cizelge.asders.net/)**

This repository holds the released programs only; the source code is not here.
Bu depoda yalnız yayınlanan programlar durur; kaynak kod burada değildir.

## Download / İndir

| File / Dosya | What to do with it / Ne yapılır |
|---|---|
| **[ASDers-Cizelge.html](https://github.com/AlparslanSemiz/Mozaik/releases/latest/download/ASDers-Cizelge.html)** | Double-click it. / Çift tıklayın, tarayıcıda açılır. |
| **[ASDers-Cizelge-Kurulum.exe](https://github.com/AlparslanSemiz/Mozaik/releases/latest/download/ASDers-Cizelge-Kurulum.exe)** | Windows installer. / Windows kurulum sihirbazı. |
| **[ASDers-Cizelge-Windows-kurulum.zip](https://github.com/AlparslanSemiz/Mozaik/releases/latest/download/ASDers-Cizelge-Windows-kurulum.zip)** | Unzip, double-click `Kur.cmd`. / Zip'i açın, `Kur.cmd`'ye çift tıklayın. |
| **[ASDers-Cizelge.exe](https://github.com/AlparslanSemiz/Mozaik/releases/latest/download/ASDers-Cizelge.exe)** | Its own window, no installation. / Kendi penceresi, kurulumsuz. |
| Mac | The next version brings the Mac package; until then use it in the browser. / Mac paketi sonraki sürümle gelecek; şimdilik tarayıcıda açın. |
| **[ASDers-Cizelge-linux-x86_64.AppImage](https://github.com/AlparslanSemiz/Mozaik/releases/latest/download/ASDers-Cizelge-linux-x86_64.AppImage)** | Linux. |

The links always point at the newest release; `SHA256SUMS.txt` next to the files lets a
download be checked (`Get-FileHash ASDers-Cizelge.exe`). Bağlantılar her zaman en yeni sürümü
gösterir; indirilen dosya `SHA256SUMS.txt` ile denetlenebilir.

The programs are not signed by a certificate. Windows may say *"unknown publisher"*: **More
info**, then **Run anyway**. On a Mac, after the first refusal: **System Settings → Privacy
and Security → Open Anyway**.

Programların sertifika imzası yoktur. Windows *"bilinmeyen yayıncı"* derse **Daha fazla
bilgi**, sonra **Yine de çalıştır**. Mac'te ilk reddin ardından **Sistem Ayarları → Gizlilik
ve Güvenlik → Yine de Aç**.

## License / Lisans

ASDers Çizelge is a paid product: anyone can try it for 7 days, and after that a licence is
needed to go on using it: <https://asders.net/tr/cizelge/lisans/>. The licence text is in
[LICENSE](LICENSE).

ASDers Çizelge lisanslı bir üründür: herkes 7 gün dener, sonrasında kullanmayı sürdürmek
için lisans gerekir. Lisans metni [LICENSE](LICENSE) dosyasındadır.

The embedded IBM Plex Sans is under the SIL Open Font License 1.1. Third-party notices are
below and in [NOTICE](NOTICE); the full texts for the libraries shipped with the desktop
programs are in [UCUNCU-TARAF.txt](UCUNCU-TARAF.txt). Üçüncü taraf bildirimleri aşağıda,
[NOTICE](NOTICE)'te ve [UCUNCU-TARAF.txt](UCUNCU-TARAF.txt)'dedir.

### Third-party software

ASDers Çizelge includes the open-source software below. Each part stays under its own licence.

| Part | Copyright | Licence |
|---|---|---|
| [React, React DOM, Scheduler](https://github.com/facebook/react) | © Meta Platforms, Inc. and affiliates | MIT |
| [Radix UI](https://github.com/radix-ui/primitives) | © 2022 WorkOS | MIT |
| [Floating UI](https://github.com/floating-ui/floating-ui) | © 2021-present Floating UI contributors | MIT |
| [Lucide](https://github.com/lucide-icons/lucide) | © 2026 Lucide Icons and Contributors | ISC |
| aria-hidden, get-nonce, react-remove-scroll, react-remove-scroll-bar, react-style-singleton, use-callback-ref, use-sidecar | © Anton Korzunov | MIT |
| detect-node-es | © 2017 Ilya Kantor | MIT |
| [tslib](https://github.com/microsoft/tslib) | © Microsoft Corporation | 0BSD |
| [Tauri](https://github.com/tauri-apps/tauri) and the Rust crates listed below (desktop programs) | their authors | see list |
| [OR-Tools](https://github.com/google/or-tools) and its dependencies (desktop programs) | © Google LLC and others | Apache-2.0 and others, [full texts](UCUNCU-TARAF.txt) |

<details>
<summary>MIT License</summary>

```text
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

</details>

<details>
<summary>Lucide: ISC License, with parts from Feather under MIT</summary>

```text
ISC License

Copyright (c) 2026 Lucide Icons and Contributors

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.

---

The following Lucide icons are derived from the Feather project:

airplay, alert-circle, alert-octagon, alert-triangle, aperture, arrow-down-circle, arrow-down-left, arrow-down-right, arrow-down, arrow-left-circle, arrow-left, arrow-right-circle, arrow-right, arrow-up-circle, arrow-up-left, arrow-up-right, arrow-up, at-sign, calendar, cast, check, chevron-down, chevron-left, chevron-right, chevron-up, chevrons-down, chevrons-left, chevrons-right, chevrons-up, circle, clipboard, clock, code, columns, command, compass, corner-down-left, corner-down-right, corner-left-down, corner-left-up, corner-right-down, corner-right-up, corner-up-left, corner-up-right, crosshair, database, divide-circle, divide-square, dollar-sign, download, external-link, feather, frown, hash, headphones, help-circle, info, italic, key, layout, life-buoy, link-2, link, loader, lock, log-in, log-out, maximize, meh, minimize, minimize-2, minus-circle, minus-square, minus, monitor, moon, more-horizontal, more-vertical, move, music, navigation-2, navigation, octagon, pause-circle, percent, plus-circle, plus-square, plus, power, radio, rss, search, server, share, shopping-bag, sidebar, smartphone, smile, square, table-2, tablet, target, terminal, trash-2, trash, triangle, tv, type, upload, x-circle, x-octagon, x-square, x, zoom-in, zoom-out

The MIT License (MIT) (for the icons listed above)

Copyright (c) 2013-present Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

</details>

<details>
<summary>Rust crates (478, all platforms, build tools included)</summary>

The source and licence text of each crate are at `https://crates.io/crates/<name>/<version>`.

**Apache-2.0 OR MIT:** android_system_properties 0.1.6, anyhow 1.0.104, async-broadcast 0.7.2, async-channel 2.5.0, async-executor 1.14.1, async-io 2.6.0, async-lock 3.4.2, async-process 2.5.0, async-recursion 1.2.0, async-signal 0.2.14, async-task 4.7.1, async-trait 0.1.92, atomic-waker 1.1.2, autocfg 1.5.1, base64 0.21.7, base64 0.22.1, base64 0.23.1, bit-set 0.8.0, bit-vec 0.8.0, bitflags 1.3.2, bitflags 2.13.1, block-buffer 0.10.4, block-buffer 0.12.1, blocking 1.7.0, bs58 0.5.1, bumpalo 3.20.3, camino 1.2.5, cargo-platform 0.1.9, cargo_toml 1.0.1, cc 1.4.4, cesu8 1.1.0, cfg-expr 0.15.8, cfg-if 1.0.4, chrono 0.4.45, concurrent-queue 2.5.0, const-oid 0.10.3, cookie 0.18.4, core-foundation 0.10.1, core-foundation-sys 0.8.7, core-graphics 0.25.0, core-graphics-types 0.2.0, cpufeatures 0.2.17, cpufeatures 0.3.1, crc32fast 1.5.1, crossbeam-channel 0.5.16, crossbeam-utils 0.8.22, crypto-common 0.1.7, crypto-common 0.2.2, ctor 1.0.13, dbus 0.9.12, defmt 1.1.1, defmt-macros 1.1.1, defmt-parser 1.0.0, deranged 0.5.8, digest 0.10.7, digest 0.11.3, dirs 7.0.0, dirs-sys 0.5.0, displaydoc 0.2.7, dtoa 1.0.11, dyn-clone 1.0.20, embed_plist 1.2.2, enumflags2 0.7.12, enumflags2_derive 0.7.12, equivalent 1.0.2, erased-serde 0.4.10, errno 0.3.14, event-listener 5.4.2, event-listener-strategy 0.5.4, fastrand 2.5.0, fdeflate 0.3.7, field-offset 0.3.8, find-msvc-tools 0.1.11, flate2 1.1.9, fnv 1.0.7, foreign-types 0.3.2, foreign-types 0.5.0, foreign-types-macros 0.2.4, foreign-types-shared 0.1.1, foreign-types-shared 0.3.1, form_urlencoded 1.2.3, futures-channel 0.3.34, futures-core 0.3.34, futures-executor 0.3.34, futures-io 0.3.34, futures-lite 2.6.1, futures-macro 0.3.34, futures-sink 0.3.34, futures-task 0.3.34, futures-util 0.3.34, getrandom 0.2.17, getrandom 0.3.4, getrandom 0.4.3, glob 0.3.4, hashbrown 0.12.3, hashbrown 0.17.1, heck 0.4.1, heck 0.5.0, hermit-abi 0.5.3, hex 0.4.3, html5ever 0.39.0, http 1.5.0, httparse 1.10.1, hybrid-array 0.4.15, hyper-tls 0.6.0, iana-time-zone 0.1.65, iana-time-zone-haiku 0.1.2, ident_case 1.0.1, idna 1.1.0, idna_adapter 1.2.2, indexmap 1.9.3, indexmap 2.14.0, ipnet 2.12.1, itoa 1.0.18, jni 0.21.1, jni-sys 0.3.1, jni-sys 0.4.1, jni-sys-macros 0.4.1, js-sys 0.3.104, json-patch 4.2.0, jsonptr 0.7.1, keyboard-types 0.8.3, libappindicator 0.9.0, libappindicator-sys 0.9.0, libc 0.2.189, libdbus-sys 0.2.7, lock_api 0.4.14, log 0.4.34, markup5ever 0.39.0, mime 0.3.17, muda 0.20.0, native-tls 0.2.18, ndk 0.9.0, ndk-context 0.1.1, ndk-sys 0.6.0+11769913, num-conv 0.2.2, num-traits 0.2.19, once_cell 1.21.4, openssl-macros 0.1.1, openssl-probe 0.2.1, ordered-stream 0.2.0, parking 2.2.1, parking_lot 0.12.5, parking_lot_core 0.9.12, percent-encoding 2.3.2, pin-project-lite 0.2.19, piper 0.2.5, pkg-config 0.3.34, png 0.18.1, polling 3.11.0, portable-atomic 1.15.0, portable-atomic-util 0.2.7, powerfmt 0.2.0, proc-macro-crate 1.3.1, proc-macro-crate 2.0.2, proc-macro-crate 3.5.0, proc-macro-error 1.0.4, proc-macro-error-attr 1.0.4, proc-macro2 1.0.107, quote 1.0.47, ref-cast 1.0.27, ref-cast-impl 1.0.27, regex 1.13.1, regex-automata 0.4.18, regex-syntax 0.8.11, reqwest 0.13.5, rustc-hash 2.1.3, rustc_version 0.4.1, rustls-pki-types 1.15.1, rustversion 1.0.23, scopeguard 1.2.0, security-framework 3.7.0, security-framework-sys 2.17.0, semver 1.0.28, serde 1.0.230, serde-untagged 0.1.9, serde_core 1.0.230, serde_derive 1.0.230, serde_derive_internals 0.29.1, serde_json 1.0.157, serde_repr 0.1.21, serde_spanned 0.6.9, serde_spanned 1.1.1, serde_with 3.22.0, serde_with_macros 3.22.0, serialize-to-javascript 0.1.2, serialize-to-javascript-impl 0.1.2, servo_arc 0.4.3, sha2 0.10.9, sha2 0.11.1, shlex 2.0.1, signal-hook-registry 1.4.8, siphasher 1.0.3, smallvec 1.15.2, socket2 0.6.5, softbuffer 0.4.8, stable_deref_trait 1.2.1, string_cache 0.9.0, string_cache_codegen 0.6.1, swift-rs 1.0.9, syn 1.0.109, syn 2.0.119, syn 3.0.4, system-deps 6.2.2, tao-macros 0.1.4, tauri 2.12.5, tauri-build 2.7.4, tauri-codegen 2.7.4, tauri-macros 2.7.4, tauri-plugin-single-instance 2.5.5, tauri-runtime 2.12.2, tauri-runtime-wry 2.12.3, tauri-utils 2.10.2, tempfile 3.27.0, tendril 0.5.1, thiserror 1.0.69, thiserror 2.0.20, thiserror-impl 1.0.69, thiserror-impl 2.0.20, time 0.3.55, time-core 0.1.9, time-macros 0.2.32, toml 0.8.2, toml 1.1.4+spec-1.1.0, toml_datetime 0.6.3, toml_datetime 1.1.1+spec-1.1.0, toml_edit 0.19.15, toml_edit 0.20.2, toml_edit 0.25.13+spec-1.1.0, toml_parser 1.1.3+spec-1.1.0, toml_writer 1.1.2+spec-1.1.0, tray-icon 0.25.1, typeid 1.0.3, typenum 1.20.1, unicode-segmentation 1.13.3, url 2.5.9, utf8_iter 1.0.4, uuid 1.26.0, vcpkg 0.2.15, version_check 0.9.5, wasm-bindgen 0.2.127, wasm-bindgen-futures 0.4.77, wasm-bindgen-macro 0.2.127, wasm-bindgen-macro-support 0.2.127, wasm-bindgen-shared 0.2.127, wasm-streams 0.5.0, web-sys 0.3.104, web-time 1.1.0, web_atoms 0.2.6, winapi 0.3.9, winapi-i686-pc-windows-gnu 0.4.0, winapi-x86_64-pc-windows-gnu 0.4.0, window-vibrancy 0.8.1, windows 0.62.2, windows-collections 0.3.2, windows-core 0.62.2, windows-future 0.3.2, windows-implement 0.60.2, windows-interface 0.59.3, windows-link 0.2.1, windows-numerics 0.3.1, windows-result 0.4.1, windows-strings 0.5.1, windows-sys 0.45.0, windows-sys 0.59.0, windows-sys 0.61.2, windows-targets 0.42.2, windows-targets 0.52.6, windows-threading 0.2.1, windows-version 0.1.7, windows_aarch64_gnullvm 0.42.2, windows_aarch64_gnullvm 0.52.6, windows_aarch64_msvc 0.42.2, windows_aarch64_msvc 0.52.6, windows_i686_gnu 0.42.2, windows_i686_gnu 0.52.6, windows_i686_gnullvm 0.52.6, windows_i686_msvc 0.42.2, windows_i686_msvc 0.52.6, windows_x86_64_gnu 0.42.2, windows_x86_64_gnu 0.52.6, windows_x86_64_gnullvm 0.42.2, windows_x86_64_gnullvm 0.52.6, windows_x86_64_msvc 0.42.2, windows_x86_64_msvc 0.52.6, wry 0.57.0, zeroize 1.9.0.

**MIT:** atk 0.18.2, atk-sys 0.18.2, block2 0.6.2, bytes 1.12.1, cairo-rs 0.18.5, cairo-sys-rs 0.18.2, cargo_metadata 0.19.2, cfb 0.14.0, combine 4.6.8, darling 0.23.0, darling_core 0.23.0, darling_macro 0.23.0, derive_more 2.1.1, derive_more-impl 2.1.1, dlopen2 0.8.2, dlopen2_derive 0.4.3, dom_query 0.28.0, embed-resource 3.0.11, endi 1.1.1, gdk 0.18.2, gdk-pixbuf 0.18.5, gdk-pixbuf-sys 0.18.0, gdk-sys 0.18.2, gdkwayland-sys 0.18.2, gdkx11 0.18.2, gdkx11-sys 0.18.2, generic-array 0.14.7, gio 0.18.4, gio-sys 0.18.1, glib 0.18.5, glib-macros 0.18.5, glib-sys 0.18.1, gobject-sys 0.18.0, gtk 0.18.2, gtk-sys 0.18.2, gtk3-macros 0.18.2, http-body 1.1.0, http-body-util 0.1.5, hyper 1.11.0, hyper-util 0.1.20, ico 0.6.0, infer 0.22.0, javascriptcore-rs 1.1.2, javascriptcore-rs-sys 1.1.1, libredox 0.1.20, memoffset 0.9.1, minisign-verify 0.3.0, mio 1.2.2, new_debug_unreachable 1.0.6, objc2 0.6.4, objc2-encode 4.1.0, objc2-foundation 0.3.2, openssl-sys 0.9.117, pango 0.18.3, pango-sys 0.18.0, phf 0.13.1, phf_codegen 0.13.1, phf_generator 0.13.1, phf_macros 0.13.1, phf_shared 0.13.1, plist 1.10.0, precomputed-hash 0.1.1, quick-xml 0.41.0, redox_syscall 0.5.18, redox_users 0.5.2, schannel 0.1.29, schemars 0.8.22, schemars 0.9.0, schemars 1.2.2, schemars_derive 0.8.22, simd-adler32 0.3.10, slab 0.4.12, soup3 0.5.0, soup3-sys 0.5.0, strsim 0.11.1, synstructure 0.13.2, tauri-winres 0.3.6, tokio 1.53.3, tokio-native-tls 0.3.1, tokio-util 0.7.19, tower 0.5.3, tower-http 0.6.11, tower-layer 0.3.3, tower-service 0.3.3, tracing 0.1.44, tracing-attributes 0.1.31, tracing-core 0.1.36, try-lock 0.2.5, uds_windows 1.2.1, urlpattern 0.6.0, version-compare 0.2.1, vswhom 0.1.0, vswhom-sys 0.1.3, want 0.3.1, webkit2gtk 2.0.2, webkit2gtk-sys 2.0.2, webview2-com 0.39.1, webview2-com-macros 0.8.1, webview2-com-sys 0.39.1, winnow 0.5.40, winnow 1.0.4, winreg 0.55.0, x11 2.21.0, x11-dl 2.21.0, zbus 5.19.1, zbus_macros 5.19.1, zbus_names 4.3.4, zcheapstr 1.1.0, zmij 1.0.23, zvariant 5.15.0, zvariant_derive 5.15.0, zvariant_utils 4.2.0.

**Apache-2.0 OR MIT OR Zlib:** bytemuck 1.25.2, dispatch2 0.3.1, miniz_oxide 0.8.9, objc2-app-kit 0.3.2, objc2-cloud-kit 0.3.2, objc2-core-data 0.3.2, objc2-core-foundation 0.3.2, objc2-core-graphics 0.3.2, objc2-core-image 0.3.2, objc2-core-location 0.3.2, objc2-core-text 0.3.2, objc2-exception-helper 0.1.1, objc2-io-surface 0.3.2, objc2-quartz-core 0.3.2, objc2-ui-kit 0.3.2, objc2-user-notifications 0.3.2, objc2-web-kit 0.3.2, raw-window-handle 0.6.2, static_vcruntime 3.0.0, tinyvec 1.12.0, tinyvec_macros 0.1.1.

**Unicode-3.0:** icu_collections 2.3.0, icu_locale_core 2.3.0, icu_normalizer 2.3.0, icu_normalizer_data 2.3.0, icu_properties 2.3.0, icu_properties_data 2.3.0, icu_provider 2.3.1, litemap 0.8.3, potential_utf 0.1.6, tinystr 0.8.4, writeable 0.6.4, yoke 0.8.3, yoke-derive 0.8.2, zerofrom 0.1.8, zerofrom-derive 0.1.7, zerotrie 0.2.5, zerovec 0.11.8, zerovec-derive 0.11.6.

**MIT OR Unlicense:** aho-corasick 1.1.5, byteorder 1.5.0, jiff 0.2.35, jiff-core 0.1.0, jiff-static 0.2.35, jiff-tzdb 0.1.8, jiff-tzdb-platform 0.1.3, memchr 2.8.3, same-file 1.0.6, walkdir 2.5.0, winapi-util 0.1.11.

**MPL-2.0:** cssparser 0.37.0, cssparser-macros 0.7.1, dtoa-short 0.3.5, option-ext 0.2.0, selectors 0.38.0.

**Apache-2.0 OR MIT OR Apache-2.0 WITH LLVM-exception:** linux-raw-sys 0.12.1, rustix 1.1.6, wasi 0.11.1+wasi-snapshot-preview1, wasip2 1.0.4+wasi-0.2.12, wit-bindgen 0.57.1.

**Apache-2.0:** openssl 0.10.81, sync_wrapper 1.0.2, tao 0.37.1.

**BSD-3-Clause:** alloc-no-stdlib 3.0.0, alloc-stdlib 0.3.0.

**ISC:** libloading 0.7.4, libloading 0.9.1.

**Apache-2.0 OR BSD-3-Clause OR MIT:** num_enum 0.7.6, num_enum_derive 0.7.6.

**Apache-2.0 OR LGPL-2.1-or-later OR MIT:** r-efi 5.3.0, r-efi 6.0.0.

**0BSD OR Apache-2.0 OR MIT:** adler2 2.0.1.

**BSD-3-Clause AND MIT:** brotli 9.0.0.

**BSD-3-Clause OR MIT:** brotli-decompressor 6.0.1.

**Apache-2.0 AND MIT:** dpi 0.1.2.

**Apache-2.0 OR CC0-1.0 OR MIT-0:** dunce 1.0.5.

**Zlib:** foldhash 0.2.0.

**Apache-2.0 WITH LLVM-exception:** target-lexicon 0.12.16.

**Unicode-3.0 AND (Apache-2.0 OR MIT):** unicode-ident 1.0.24.

</details>
