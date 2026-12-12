import { describe, expect, it } from 'vitest';
import { safeUrl } from './dom';

describe('safeUrl', () => {
  it('acepta enlaces http(s) y conserva sus parámetros', () => {
    expect(safeUrl(' https://tienda.cl/p/123?color=rosa ')).toBe('https://tienda.cl/p/123?color=rosa');
  });

  it('completa https:// cuando falta', () => {
    expect(safeUrl('www.tienda.cl/cuna')).toBe('https://www.tienda.cl/cuna');
  });

  it('acepta rutas del propio sitio', () => {
    expect(safeUrl('/regalos/cuna.jpg')).toBe('/regalos/cuna.jpg');
  });

  it('descarta esquemas peligrosos, texto suelto y vacíos', () => {
    for (const bad of ['javascript:alert(1)', 'data:text/html,hola', 'pendiente', '']) {
      expect(safeUrl(bad)).toBe('');
    }
  });
});
