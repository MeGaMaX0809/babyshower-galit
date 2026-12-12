import { describe, expect, it } from 'vitest';
import { sideOffset, sizeFactor, visibleArea, wrap } from './layout';

describe('layout de la escena 3D', () => {
  it('el área visible se angosta con la pantalla', () => {
    expect(visibleArea(14, 45, 16 / 9).halfWidth).toBeGreaterThan(10);
    expect(visibleArea(14, 45, 375 / 812).halfWidth).toBeLessThan(3);
  });

  it('reduce los objetos en celular y los deja completos en computador', () => {
    expect(sizeFactor(375 / 812)).toBeLessThan(0.6);
    expect(sizeFactor(16 / 9)).toBe(1);
  });

  it('en celular acerca los objetos a los bordes para no tapar el texto', () => {
    expect(sideOffset(0, 375 / 812)).toBeGreaterThan(sideOffset(0, 16 / 9));
    expect(sideOffset(1, 375 / 812)).toBeCloseTo(1.04);
  });

  it('lo que sale por un borde vuelve por el otro', () => {
    expect(wrap(1.3, 1.2)).toBeCloseTo(-1.1);
    expect(wrap(-1.3, 1.2)).toBeCloseTo(1.1);
    expect(wrap(0.5, 1.2)).toBeCloseTo(0.5);
  });
});
