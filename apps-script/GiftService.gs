/**
 * Lista pública de regalos con unidades reservadas.
 * Nunca expone nombres ni correos de los invitados.
 */
var GiftService = {
  listPublic: function () {
    var cache = CacheService.getScriptCache();
    var cached = cache.get(CONFIG.CACHE_KEY);
    if (cached) return JSON.parse(cached);

    var gifts = this.computeCatalog_();
    try {
      cache.put(CONFIG.CACHE_KEY, JSON.stringify(gifts), CONFIG.CACHE_TTL_SECONDS);
    } catch (err) {
      console.warn('No se pudo cachear el catálogo: ' + err);
    }
    return gifts;
  },

  /** Catálogo leído directamente de la hoja, sin caché. */
  listFresh: function () {
    return this.computeCatalog_();
  },

  findById: function (id) {
    var gifts = this.computeCatalog_();
    for (var i = 0; i < gifts.length; i++) if (gifts[i].id === id) return gifts[i];
    return null;
  },

  invalidateCache: function () {
    CacheService.getScriptCache().remove(CONFIG.CACHE_KEY);
  },

  computeCatalog_: function () {
    var counts = SheetRepository.getReservedCounts();
    return SheetRepository.getGifts()
      .filter(function (g) { return g.active; })
      .sort(function (a, b) { return a.order - b.order; })
      .map(function (g) {
        return {
          id: g.id,
          name: g.name,
          description: g.description,
          category: g.category,
          imageUrl: g.imageUrl,
          storeUrl: g.storeUrl,
          // null = cantidad libre (sin límite).
          quantityTotal: g.quantityTotal,
          quantityReserved: g.quantityTotal === null ? counts[g.id] || 0 : Math.min(g.quantityTotal, counts[g.id] || 0),
        };
      });
  },
};
