/**
 * Acceso a Google Sheets (capa de datos). Ningún otro módulo toca SpreadsheetApp.
 */
var SheetRepository = {
  sheet_: function (name) {
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(name);
    if (!sheet) throw new Error('No existe la hoja "' + name + '". Ejecuta setup().');
    return sheet;
  },

  /** Lee una hoja como arreglo de objetos usando la fila 1 como encabezados. */
  readObjects_: function (name) {
    var values = this.sheet_(name).getDataRange().getValues();
    if (values.length < 2) return [];
    var headers = values[0].map(function (h) { return String(h).trim().toLowerCase(); });
    return values.slice(1).map(function (row) {
      var obj = {};
      headers.forEach(function (h, i) { obj[h] = row[i]; });
      return obj;
    });
  },

  getGifts: function () {
    return this.readObjects_(CONFIG.SHEETS.GIFTS)
      .filter(function (r) { return String(r.id).trim() !== ''; })
      .map(function (r) {
        return {
          id: String(r.id).trim(),
          name: String(r.nombre || '').trim(),
          description: String(r.descripcion || '').trim(),
          category: String(r.categoria || 'Otros').trim(),
          price: r.precio === '' || r.precio === null ? null : Number(r.precio),
          imageUrl: String(r.imagen_url || '').trim(),
          storeUrl: String(r.enlace_tienda || '').trim(),
          quantityTotal: SheetRepository.quantityFor_(r),
          active: !(r.activo === false || String(r.activo).toLowerCase() === 'no' || String(r.activo).toUpperCase() === 'FALSE'),
          order: Number(r.orden) || 0,
        };
      });
  },

  /**
   * Tipo de regalo según la hoja (devuelve el tope de unidades, o null = sin límite):
   *
   * - Con columna "libre" (casilla de verificación):
   *     marcada (1) → sin límite: cada invitado reserva las unidades que quiera (pañales, toallitas).
   *     sin marcar (0) → regalo único: una sola reserva y se bloquea (coche, bañera).
   *   En este modo la columna "cantidad" se ignora (puede borrarse).
   *
   * - Sin columna "libre" (hojas antiguas): se usa "cantidad" como antes
   *   (número o la palabra "libre"), para que nada se rompa durante el cambio.
   */
  quantityFor_: function (row) {
    if (Object.prototype.hasOwnProperty.call(row, 'libre')) {
      return this.isChecked_(row.libre) ? null : 1;
    }
    return this.isFreeText_(row.cantidad) ? null : Math.max(1, parseInt(row.cantidad, 10) || 1);
  },

  /** Casilla marcada o texto equivalente: TRUE, 1, si, sí, x, verdadero, libre. */
  isChecked_: function (value) {
    if (value === true || value === 1) return true;
    var text = this.normalize_(value);
    return ['true', '1', 'si', 'x', 'verdadero', 'libre'].indexOf(text) !== -1;
  },

  isFreeText_: function (value) {
    var text = this.normalize_(value);
    return text === 'libre' || text === 'sin limite' || text === 'ilimitado';
  },

  /** Minúsculas, sin espacios extremos ni tildes. */
  normalize_: function (value) {
    return String(value === null || value === undefined ? '' : value)
      .trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
  },

  /** Suma de unidades reservadas (sólo reservas activas) por id de regalo. */
  getReservedCounts: function () {
    var counts = {};
    this.readObjects_(CONFIG.SHEETS.RESERVATIONS).forEach(function (r) {
      if (String(r.estado || '').trim().toLowerCase() !== CONFIG.RESERVATION_ACTIVE) return;
      var id = String(r.regalo_id).trim();
      counts[id] = (counts[id] || 0) + (parseInt(r.cantidad, 10) || 0);
    });
    return counts;
  },

  /** Reservas activas con datos de los invitados (sólo para el panel de organización). */
  getActiveReservations: function () {
    return this.readObjects_(CONFIG.SHEETS.RESERVATIONS)
      .filter(function (r) { return String(r.estado || '').trim().toLowerCase() === CONFIG.RESERVATION_ACTIVE; })
      .map(function (r) {
        return {
          id: String(r.reserva_id || ''),
          giftId: String(r.regalo_id || '').trim(),
          quantity: parseInt(r.cantidad, 10) || 0,
          firstName: String(r.nombre || ''),
          lastName: String(r.apellido || ''),
          email: String(r.email || ''),
          createdAt: r.fecha instanceof Date ? r.fecha.toISOString() : String(r.fecha || ''),
        };
      });
  },

  appendReservation: function (reservation) {
    var sheet = this.sheet_(CONFIG.SHEETS.RESERVATIONS);
    var headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0]
      .map(function (h) { return String(h).trim().toLowerCase(); });
    var row = headers.map(function (h) {
      var value = reservation[h];
      return value === undefined || value === null ? '' : Sanitizer.cell(value);
    });
    sheet.appendRow(row);
  },
};

var Sanitizer = {
  /** Evita inyección de fórmulas en la hoja (=, +, -, @ al inicio). */
  cell: function (value) {
    if (typeof value !== 'string') return value;
    return /^[=+\-@]/.test(value) ? "'" + value : value;
  },
};
