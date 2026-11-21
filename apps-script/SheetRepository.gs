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
          quantityTotal: SheetRepository.parseQuantity_(r.cantidad),
          active: !(r.activo === false || String(r.activo).toLowerCase() === 'no' || String(r.activo).toUpperCase() === 'FALSE'),
          order: Number(r.orden) || 0,
        };
      });
  },

  /**
   * Columna "cantidad": un número (1 = único, >1 = con tope) o la palabra "libre"
   * (también "sin limite" / "ilimitado") para cantidad sin límite → null.
   */
  parseQuantity_: function (value) {
    var text = String(value === null || value === undefined ? '' : value)
      .trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    if (text === 'libre' || text === 'sin limite' || text === 'ilimitado') return null;
    return Math.max(1, parseInt(text, 10) || 1);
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
