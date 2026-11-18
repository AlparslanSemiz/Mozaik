// Types for scripts/ikon-anahtar.mjs: both vite configs import it, and the
// script stays plain .mjs (see surum.d.mts).

import type { Plugin } from 'vite';

export function anahtarSil(kod: string): string;
export function ikonAnahtarEklentisi(): Plugin;
