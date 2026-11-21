import type { IllustrationKind } from '../../config/illustrations.config';
import { raw, type SafeHtml } from '../dom';

/**
 * Ilustraciones propias del "jardín de frutillas": trazo redondeado y colores de
 * los tokens del tema (clases fill-* de Tailwind). Cambiar un color en
 * styles/main.css cambia todas las ilustraciones.
 */
const blush = (x: number, y: number) =>
  `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.5" class="fill-berry-300" stroke="none"/>`;

const tinyBerry = (x: number, y: number) => `
  <g transform="translate(${x} ${y})">
    <path d="M0 -5 C-6 -5 -7 2 0 8 C7 2 6 -5 0 -5Z" class="fill-berry-400"/>
    <path d="M-4 -6 L0 -3 L4 -6" class="fill-leaf-300"/>
  </g>`;

const art: Record<IllustrationKind, string> = {
  stroller: `
    <path d="M28 70 V40 A30 30 0 0 1 58 70 Z" class="fill-berry-400"/>
    <circle cx="38" cy="54" r="2.5" class="fill-white" stroke="none"/><circle cx="47" cy="47" r="2.5" class="fill-white" stroke="none"/><circle cx="48" cy="61" r="2.5" class="fill-white" stroke="none"/>
    <path d="M22 70 H98 Q98 92 76 92 H44 Q22 92 22 70 Z" class="fill-berry-200"/>
    <path d="M98 70 L104 50 H112" fill="none"/>
    <circle cx="42" cy="100" r="9" class="fill-white"/><circle cx="42" cy="100" r="2.5" class="fill-berry-400"/>
    <circle cx="80" cy="100" r="9" class="fill-white"/><circle cx="80" cy="100" r="2.5" class="fill-berry-400"/>
    ${tinyBerry(72, 80)}`,

  carSeat: `
    <path d="M30 62 Q60 6 92 58" fill="none" stroke-width="5"/>
    <path d="M36 32 Q32 72 44 88 H86 Q94 88 92 80 L84 66 Q70 64 64 54 L60 30 Q48 22 36 32 Z" class="fill-berry-300"/>
    <path d="M44 44 Q46 64 54 74" fill="none" class="stroke-white" stroke-width="4"/>
    <rect x="32" y="88" width="64" height="11" rx="5.5" class="fill-leaf-300"/>
    ${tinyBerry(76, 76)}`,

  bag: `
    <path d="M44 38 Q44 20 60 20 Q76 20 76 38" fill="none" stroke-width="5"/>
    <rect x="24" y="38" width="72" height="62" rx="16" class="fill-berry-200"/>
    <path d="M24 58 H96" fill="none"/>
    <rect x="48" y="52" width="24" height="12" rx="4" class="fill-white"/>
    <rect x="34" y="70" width="52" height="20" rx="8" class="fill-berry-300"/>
    ${tinyBerry(60, 80)}`,

  diaper: `
    <path d="M22 40 H98 V54 Q98 94 60 98 Q22 94 22 54 Z" class="fill-white"/>
    <rect x="22" y="38" width="76" height="12" rx="5" class="fill-berry-200"/>
    <rect x="14" y="44" width="14" height="10" rx="4" class="fill-leaf-300"/>
    <rect x="92" y="44" width="14" height="10" rx="4" class="fill-leaf-300"/>
    <path d="M40 60 Q60 72 80 60" fill="none" class="stroke-berry-200"/>
    <path d="M60 86 C50 78 52 70 60 74 C68 70 70 78 60 86Z" class="fill-berry-400"/>`,

  wipes: `
    <path d="M44 32 Q52 18 60 30 Q68 18 76 32 Q70 38 60 36 Q50 38 44 32Z" class="fill-white"/>
    <rect x="20" y="36" width="80" height="58" rx="16" class="fill-leaf-100"/>
    <ellipse cx="60" cy="42" rx="22" ry="8" class="fill-berry-300"/>
    <path d="M36 66 H84 M42 78 H78" fill="none" class="stroke-leaf-500"/>
    ${tinyBerry(84, 82)}`,

  bath: `
    <circle cx="40" cy="44" r="8" class="fill-white"/><circle cx="55" cy="36" r="10" class="fill-white"/><circle cx="70" cy="44" r="7" class="fill-white"/>
    <path d="M82 52 Q82 40 92 40 Q100 40 100 48 Q106 48 104 52 Z" class="fill-honey"/>
    <circle cx="93" cy="45" r="1.5" class="fill-ink" stroke="none"/>
    <rect x="12" y="54" width="96" height="9" rx="4.5" class="fill-white"/>
    <path d="M18 63 H102 V68 Q102 96 72 96 H48 Q18 96 18 68 Z" class="fill-berry-200"/>
    <path d="M34 96 L30 104 M86 96 L90 104" fill="none"/>
    ${tinyBerry(60, 80)}`,

  onesie: `
    <path d="M44 24 Q60 36 76 24 L98 36 L90 54 L80 50 V88 Q80 98 70 98 H50 Q40 98 40 88 V50 L30 54 L22 36 Z" class="fill-berry-200"/>
    <path d="M44 24 Q60 36 76 24" fill="none" class="stroke-berry-400" stroke-width="4"/>
    <circle cx="54" cy="92" r="2" class="fill-white" stroke="none"/><circle cx="66" cy="92" r="2" class="fill-white" stroke="none"/>
    ${tinyBerry(60, 62)}`,

  bottle: `
    <path d="M52 30 V22 Q60 8 68 22 V30 Z" class="fill-honey"/>
    <rect x="44" y="30" width="32" height="11" rx="4" class="fill-berry-400"/>
    <rect x="42" y="41" width="36" height="58" rx="12" class="fill-white"/>
    <path d="M42 66 H78 V87 Q78 99 66 99 H54 Q42 99 42 87 Z" class="fill-berry-50"/>
    <path d="M70 52 H78 M72 62 H78 M70 72 H78" fill="none" class="stroke-berry-300"/>
    ${tinyBerry(56, 82)}`,

  pacifier: `
    <circle cx="60" cy="38" r="16" fill="none" stroke-width="5" class="stroke-leaf-500"/>
    <path d="M22 62 Q22 48 40 50 Q60 54 80 50 Q98 48 98 62 Q98 82 80 76 Q60 70 40 76 Q22 82 22 62 Z" class="fill-berry-300"/>
    <circle cx="44" cy="62" r="3" class="fill-white" stroke="none"/><circle cx="76" cy="62" r="3" class="fill-white" stroke="none"/>
    <path d="M50 74 Q60 104 70 74 Z" class="fill-honey"/>`,

  blanket: `
    <rect x="18" y="34" width="84" height="56" rx="14" class="fill-berry-200"/>
    <path d="M18 52 H102 M18 72 H102 M40 34 V90 M62 34 V90 M84 34 V90" fill="none" class="stroke-white" stroke-width="5"/>
    <path d="M70 90 Q102 90 102 62 L102 76 Q102 98 80 98 Z" class="fill-berry-300"/>
    <rect x="18" y="34" width="84" height="56" rx="14" fill="none"/>
    ${tinyBerry(36, 44)}`,

  sleep: `
    <path d="M70 18 A30 30 0 1 0 98 56 A24 24 0 1 1 70 18 Z" class="fill-honey"/>
    ${blush(66, 58)}
    <path d="M60 50 Q64 54 68 50" fill="none"/>
    <path d="M24 92 Q16 92 16 84 Q16 76 26 76 Q28 66 40 66 Q50 66 54 74 Q64 72 66 82 Q74 82 74 88 Q74 94 66 94 Z" class="fill-white"/>
    <path d="M30 28 L32 34 L38 36 L32 38 L30 44 L28 38 L22 36 L28 34 Z" class="fill-berry-300"/>
    <path d="M92 86 L93.5 90 L98 91.5 L93.5 93 L92 97 L90.5 93 L86 91.5 L90.5 90 Z" class="fill-berry-300"/>`,

  monitor: `
    <path d="M60 22 V30 M52 16 Q60 10 68 16" fill="none"/>
    <rect x="28" y="30" width="64" height="50" rx="14" class="fill-white"/>
    <rect x="38" y="40" width="44" height="30" rx="8" class="fill-leaf-100"/>
    <path d="M60 64 C50 56 52 48 60 52 C68 48 70 56 60 64Z" class="fill-berry-400"/>
    <path d="M52 80 L46 98 H74 L68 80" class="fill-berry-200"/>`,

  teddy: `
    <circle cx="38" cy="32" r="11" class="fill-berry-200"/><circle cx="82" cy="32" r="11" class="fill-berry-200"/>
    <circle cx="38" cy="32" r="5" class="fill-berry-300" stroke="none"/><circle cx="82" cy="32" r="5" class="fill-berry-300" stroke="none"/>
    <ellipse cx="60" cy="90" rx="26" ry="16" class="fill-berry-200"/>
    <circle cx="60" cy="52" r="27" class="fill-berry-200"/>
    <ellipse cx="60" cy="62" rx="11" ry="8" class="fill-white"/>
    <circle cx="50" cy="48" r="2.5" class="fill-ink" stroke="none"/><circle cx="70" cy="48" r="2.5" class="fill-ink" stroke="none"/>
    <path d="M57 60 Q60 63 63 60" fill="none"/>
    ${blush(44, 58)}${blush(76, 58)}
    ${tinyBerry(60, 90)}`,

  health: `
    <path d="M46 34 V26 Q46 22 50 22 H70 Q74 22 74 26 V34" fill="none" stroke-width="4"/>
    <rect x="20" y="34" width="80" height="62" rx="14" class="fill-white"/>
    <path d="M54 50 H66 V60 H76 V72 H66 V82 H54 V72 H44 V60 H54 Z" class="fill-berry-400"/>`,

  rocker: `
    <path d="M34 46 Q62 20 94 44" fill="none"/>
    <path d="M52 37 V44 M74 33 V40" fill="none"/>
    <circle cx="52" cy="48" r="4.5" class="fill-honey"/>
    <circle cx="74" cy="44" r="4.5" class="fill-berry-300"/>
    <path d="M30 88 L40 62 Q44 52 56 54 L86 60 Q95 62 92 72 L88 88 Z" class="fill-berry-200"/>
    <path d="M43 64 Q48 72 60 72 L88 74" fill="none" class="stroke-white" stroke-width="4"/>
    <path d="M16 90 Q60 112 104 90" fill="none" stroke-width="5" class="stroke-leaf-500"/>
    ${tinyBerry(64, 80)}`,

  towel: `
    <rect x="20" y="72" width="80" height="22" rx="9" class="fill-berry-200"/>
    <path d="M20 86 H100" fill="none" class="stroke-white" stroke-width="3"/>
    <rect x="26" y="51" width="68" height="22" rx="9" class="fill-leaf-100"/>
    <path d="M26 65 H94" fill="none" class="stroke-leaf-300" stroke-width="3"/>
    <rect x="32" y="30" width="56" height="22" rx="9" class="fill-white"/>
    <path d="M32 44 H88" fill="none" class="stroke-berry-200" stroke-width="3"/>
    <rect x="20" y="72" width="80" height="22" rx="9" fill="none"/>
    <rect x="26" y="51" width="68" height="22" rx="9" fill="none"/>
    <rect x="32" y="30" width="56" height="22" rx="9" fill="none"/>
    ${tinyBerry(60, 40)}`,

  bib: `
    <path d="M38 24 Q60 40 82 24" fill="none" stroke-width="5" class="stroke-leaf-500"/>
    <path d="M36 26 Q24 34 26 56 Q28 92 60 98 Q92 92 94 56 Q96 34 84 26 Q74 46 60 46 Q46 46 36 26 Z" class="fill-white"/>
    <path d="M34 62 Q60 74 86 62" fill="none" class="stroke-berry-200" stroke-width="3" stroke-dasharray="4 5"/>
    ${tinyBerry(60, 80)}`,

  cloth: `
    <path d="M24 34 H96 V86 Q96 94 88 94 H32 Q24 94 24 86 Z" class="fill-berry-100"/>
    <path d="M32 42 H88 V86 H32 Z" fill="none" class="stroke-white" stroke-width="3" stroke-dasharray="5 5"/>
    <path d="M96 66 L74 94 H88 Q96 94 96 86 Z" class="fill-berry-300"/>
    <circle cx="44" cy="54" r="3" class="fill-white" stroke="none"/><circle cx="60" cy="62" r="3" class="fill-white" stroke="none"/><circle cx="48" cy="74" r="3" class="fill-white" stroke="none"/>
    <path d="M24 34 H96 V86 Q96 94 88 94 H32 Q24 94 24 86 Z" fill="none"/>
    ${tinyBerry(70, 50)}`,

  gift: `
    <rect x="22" y="50" width="76" height="50" rx="8" class="fill-berry-300"/>
    <rect x="16" y="38" width="88" height="16" rx="6" class="fill-berry-200"/>
    <path d="M60 38 V100" fill="none" class="stroke-white" stroke-width="6"/>
    <path d="M60 38 Q44 18 36 30 Q32 40 60 38 Q88 40 84 30 Q76 18 60 38 Z" class="fill-leaf-300"/>
    <rect x="16" y="38" width="88" height="16" rx="6" fill="none"/>`,
};

export const illustration = (kind: IllustrationKind, className = 'h-28 w-28'): SafeHtml =>
  raw(
    `<svg class="${className}" viewBox="0 0 120 120" aria-hidden="true">` +
      `<g class="stroke-ink" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${art[kind]}</g></svg>`,
  );
