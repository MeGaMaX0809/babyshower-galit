import { describe, expect, it } from 'vitest';
import { resolveIllustration } from './resolve';

const gift = (name: string, category = 'Otros', description = '') => ({ name, category, description });

describe('resolveIllustration', () => {
  it('reconoce palabras clave sin importar tildes ni mayúsculas', () => {
    expect(resolveIllustration(gift('Pañales Recién Nacido'))).toBe('diaper');
    expect(resolveIllustration(gift('BAÑERA plegable'))).toBe('bath');
    expect(resolveIllustration(gift('Biberón anticólicos'))).toBe('bottle');
  });

  it('prioriza las reglas más específicas', () => {
    expect(resolveIllustration(gift('Toallitas húmedas'))).toBe('wipes');
    expect(resolveIllustration(gift('Bolso pañalera'))).toBe('bag');
    expect(resolveIllustration(gift('Monitor con cámara'))).toBe('monitor');
    expect(resolveIllustration(gift('Silla para auto'))).toBe('carSeat');
  });

  it('usa la categoría si el nombre no coincide', () => {
    expect(resolveIllustration(gift('Set sorpresa', 'Juguetes'))).toBe('teddy');
    expect(resolveIllustration(gift('Algo especial', 'Alimentación'))).toBe('bottle');
  });

  it('usa la ilustración de regalo por defecto', () => {
    expect(resolveIllustration(gift('Gift card', 'Varios'))).toBe('gift');
  });
});
