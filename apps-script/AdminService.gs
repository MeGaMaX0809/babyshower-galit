/**
 * Panel de organización: entrega quién reservó qué, sólo con la clave correcta.
 *
 * La clave NO está en el código: se guarda en
 * ⚙️ Configuración del proyecto → Propiedades del script → ADMIN_KEY.
 */
var AdminService = {
  PROPERTY_KEY: 'ADMIN_KEY',
  FAILS_CACHE_KEY: 'admin:fails',
  MAX_FAILS: 8,
  LOCK_SECONDS: 15 * 60,
  MIN_KEY_LENGTH: 6,

  report: function (key) {
    this.authorize_(String(key || ''));
    return {
      gifts: GiftService.listFresh(), // sin caché: quien organiza ve el estado exacto
      reservations: SheetRepository.getActiveReservations(),
      generatedAt: new Date().toISOString(),
    };
  },

  authorize_: function (key) {
    var expected = PropertiesService.getScriptProperties().getProperty(this.PROPERTY_KEY) || '';
    if (expected.length < this.MIN_KEY_LENGTH) {
      throw new ApiError('SERVER', 'Falta configurar ADMIN_KEY (mínimo ' + this.MIN_KEY_LENGTH + ' caracteres)');
    }

    var cache = CacheService.getScriptCache();
    var fails = parseInt(cache.get(this.FAILS_CACHE_KEY) || '0', 10);
    if (fails >= this.MAX_FAILS) throw new ApiError('LOCKED', 'Demasiados intentos, espera unos minutos');

    if (!this.safeEquals_(key, expected)) {
      // Pequeña espera para frenar intentos automatizados.
      Utilities.sleep(800);
      cache.put(this.FAILS_CACHE_KEY, String(fails + 1), this.LOCK_SECONDS);
      throw new ApiError('UNAUTHORIZED', 'Clave incorrecta');
    }
    cache.remove(this.FAILS_CACHE_KEY);
  },

  /** Comparación en tiempo constante (no revela cuántos caracteres coinciden). */
  safeEquals_: function (a, b) {
    var ha = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, a, Utilities.Charset.UTF_8);
    var hb = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, b, Utilities.Charset.UTF_8);
    var diff = 0;
    for (var i = 0; i < ha.length; i++) diff |= ha[i] ^ hb[i];
    return diff === 0;
  },
};
