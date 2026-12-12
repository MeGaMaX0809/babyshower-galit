import { afterEach, describe, expect, it, vi } from 'vitest';
import { AppsScriptClient } from './apps-script-client';
import { AppsScriptGiftRepository } from './apps-script-gift-repository';

const repository = new AppsScriptGiftRepository(new AppsScriptClient('https://api.test/exec', 50));
const request = { giftId: 'cuna', quantity: 1, firstName: 'Ana', lastName: 'Soto', email: null };
const respond = (body: unknown) => vi.fn(async () => new Response(JSON.stringify(body)));

afterEach(() => vi.unstubAllGlobals());

describe('reserva contra Apps Script', () => {
  it('si se corta la respuesta, avisa que la reserva pudo quedar registrada', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('fetch', vi.fn(async () => { throw new TypeError('Failed to fetch'); }));
    await expect(repository.reserve(request)).rejects.toMatchObject({ code: 'UNCONFIRMED' });
  });

  it('sin internet no envía nada y lo informa como error de conexión', async () => {
    const fetchMock = respond({ ok: true });
    vi.stubGlobal('navigator', { onLine: false });
    vi.stubGlobal('fetch', fetchMock);
    await expect(repository.reserve(request)).rejects.toMatchObject({ code: 'NETWORK' });
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('conserva los errores de negocio del servidor', async () => {
    vi.stubGlobal('navigator', { onLine: true });
    vi.stubGlobal('fetch', respond({ ok: false, error: { code: 'NOT_AVAILABLE', message: '' } }));
    await expect(repository.reserve(request)).rejects.toMatchObject({ code: 'NOT_AVAILABLE' });
  });
});
