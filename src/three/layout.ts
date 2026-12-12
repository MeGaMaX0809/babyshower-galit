/**
 * Cálculos de la escena 3D sin depender de Three.js (funciones puras, con pruebas).
 * Las posiciones se guardan en proporción a la pantalla, de -1 a 1, para que los
 * objetos se vean igual de bien en un celular angosto que en un monitor.
 */
export interface Viewport {
  readonly halfWidth: number;
  readonly halfHeight: number;
}

/** Mitad del área visible a cierta distancia de la cámara. */
export const visibleArea = (distance: number, fovDegrees: number, aspect: number): Viewport => {
  const halfHeight = distance * Math.tan((fovDegrees * Math.PI) / 360);
  return { halfHeight, halfWidth: halfHeight * aspect };
};

/** Tamaño de los objetos: completo en computador y menor en pantallas angostas. */
export const sizeFactor = (aspect: number): number => Math.min(1, Math.max(0.5, 0.35 + aspect * 0.4));

/**
 * Distancia horizontal al centro (1 = borde) para un azar entre 0 y 1. En celular
 * el texto ocupa casi todo el ancho, así que los objetos van pegados a los bordes.
 */
export const sideOffset = (random: number, aspect: number): number => {
  const inner = aspect < 1 ? 0.85 : 0.6;
  return inner + random * (1.04 - inner);
};

/** Mantiene un valor dentro de [-limit, limit]; lo que sale por un borde vuelve por el otro. */
export const wrap = (value: number, limit: number): number => {
  const span = limit * 2;
  return ((((value + limit) % span) + span) % span) - limit;
};
