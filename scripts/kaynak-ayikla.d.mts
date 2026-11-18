// Types for scripts/kaynak-ayikla.mjs: both vite configs import it, and the
// script stays plain .mjs (see surum.d.mts).

import type { Plugin } from 'vite';

export function kaynakAyikla(html: string): string;
export function kaynakAyiklaEklentisi(): Plugin;
