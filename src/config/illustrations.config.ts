/**
 * Reglas para elegir la ilustración de cada regalo.
 * Se busca cada palabra clave en el nombre y descripción del regalo
 * (sin tildes ni mayúsculas). La primera regla que coincide gana, así que el
 * orden importa: las más específicas van primero.
 *
 * Para cambiar la ilustración de un regalo sin tocar código, basta con
 * agregarle una imagen propia en la columna `imagen_url` de la hoja.
 */
export type IllustrationKind =
  | 'stroller'
  | 'carSeat'
  | 'bag'
  | 'diaper'
  | 'wipes'
  | 'bath'
  | 'onesie'
  | 'bottle'
  | 'pacifier'
  | 'blanket'
  | 'sleep'
  | 'monitor'
  | 'teddy'
  | 'health'
  | 'rocker'
  | 'towel'
  | 'bib'
  | 'cloth'
  | 'gift';

export interface IllustrationRule {
  readonly kind: IllustrationKind;
  readonly keywords: readonly string[];
}

export const illustrationRules: readonly IllustrationRule[] = [
  { kind: 'monitor', keywords: ['monitor', 'camara'] },
  { kind: 'carSeat', keywords: ['silla auto', 'silla de auto', 'silla para auto', 'huevito', 'butaca'] },
  { kind: 'stroller', keywords: ['coche', 'carrito', 'travel system'] },
  { kind: 'bag', keywords: ['bolso', 'panalera', 'mochila', 'canguro', 'fular', 'portabebe'] },
  { kind: 'wipes', keywords: ['toallita'] },
  { kind: 'cloth', keywords: ['panito', 'muselina', 'tuto'] },
  { kind: 'bib', keywords: ['babero'] },
  { kind: 'towel', keywords: ['pano', 'toalla', 'bata de bano', 'capa de bano'] },
  { kind: 'rocker', keywords: ['mecedora', 'silla nido', 'hamaca', 'columpio', 'saltarin'] },
  { kind: 'diaper', keywords: ['panal'] },
  { kind: 'pacifier', keywords: ['chupete', 'mordedor'] },
  { kind: 'bottle', keywords: ['mamadera', 'biberon', 'esterilizador', 'extractor', 'leche', 'tetero'] },
  { kind: 'blanket', keywords: ['manta', 'frazada', 'cobertor', 'sabana', 'arrullo', 'saco de dormir', 'cobija', 'colchon'] },
  { kind: 'sleep', keywords: ['cuna', 'colecho', 'moises', 'dormir', 'almohada', 'movil', 'lampara', 'velador'] },
  { kind: 'bath', keywords: ['tina', 'bano', 'banera', 'esponja', 'shampoo', 'jabon', 'cambiador', 'mudador'] },
  { kind: 'onesie', keywords: ['body', 'ropa', 'pijama', 'enterito', 'pilucho', 'calcet', 'gorro', 'polera', 'osito', 'vestido', 'conjunto'] },
  { kind: 'teddy', keywords: ['peluche', 'juguete', 'sonajero', 'gimnasio', 'libro', 'muneco', 'alfombra'] },
  { kind: 'health', keywords: ['termometro', 'botiquin', 'aspirador', 'crema', 'cortaunas', 'lima', 'salud', 'aseo'] },
];

/** Si ninguna palabra clave coincide, se usa la categoría. */
export const illustrationByCategory: Readonly<Record<string, IllustrationKind>> = {
  paseo: 'stroller',
  higiene: 'bath',
  bano: 'bath',
  ropa: 'onesie',
  alimentacion: 'bottle',
  dormir: 'sleep',
  juguetes: 'teddy',
  salud: 'health',
};

export const defaultIllustration: IllustrationKind = 'gift';
