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

  it('asigna ilustraciones distintas a la lista real de regalos', () => {
    expect(resolveIllustration(gift('Cuna / Moisés', 'Dormir'))).toBe('sleep');
    expect(resolveIllustration(gift('Mecedora de bebé', 'Dormir'))).toBe('rocker');
    expect(resolveIllustration(gift('Protector de colchón', 'Dormir'))).toBe('blanket');
    expect(resolveIllustration(gift('Bañera', 'Higiene'))).toBe('bath');
    expect(resolveIllustration(gift('Kit de aseo de bebé', 'Higiene'))).toBe('health');
    expect(resolveIllustration(gift('Paño de baño', 'Higiene'))).toBe('towel');
    expect(resolveIllustration(gift('Pañalera', 'Paseo'))).toBe('bag');
    expect(resolveIllustration(gift('Esterilizador de teteros', 'Alimentación'))).toBe('bottle');
    // Regalos de cantidad libre
    expect(resolveIllustration(gift('Pañales (todas las tallas)', 'Higiene'))).toBe('diaper');
    expect(resolveIllustration(gift('Toallitas húmedas', 'Higiene'))).toBe('wipes');
    expect(resolveIllustration(gift('Baberos', 'Alimentación'))).toBe('bib');
    expect(resolveIllustration(gift('Pañitos de tela', 'Higiene'))).toBe('cloth');
    expect(resolveIllustration(gift('Ropa de bebé', 'Ropa'))).toBe('onesie');
  });

  it('usa la categoría si el nombre no coincide', () => {
    expect(resolveIllustration(gift('Set sorpresa', 'Juguetes'))).toBe('teddy');
    expect(resolveIllustration(gift('Algo especial', 'Alimentación'))).toBe('bottle');
  });

  it('usa la ilustración de regalo por defecto', () => {
    expect(resolveIllustration(gift('Gift card', 'Varios'))).toBe('gift');
  });
});
