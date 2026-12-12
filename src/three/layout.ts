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
 * Distancia horizontal al centro (1 = borde) para un azar entre 0 y 1. Los objetos
 * van junto a los bordes: más adentro quedan detrás del título, que es del mismo color.
 */
export const sideOffset = (random: number): number => 0.85 + random * 0.19;

/** Mantiene un valor dentro de [-limit, limit]; lo que sale por un borde vuelve por el otro. */
export const wrap = (value: number, limit: number): number => {
  const span = limit * 2;
  return ((((value + limit) % span) + span) % span) - limit;
};
