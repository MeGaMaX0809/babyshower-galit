/**
 * Ejecutar UNA vez desde el editor de Apps Script (botón ▶ con "setup" seleccionado).
 * Crea las hojas con encabezados, formato y regalos de ejemplo. No borra datos existentes.
 */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();

  var gifts = ensureSheet_(ss, CONFIG.SHEETS.GIFTS, CONFIG.GIFT_COLUMNS);
  if (gifts.getLastRow() === 1) {
    var sample = [
      ['coche', 'Coche de paseo', 'Liviano, plegable y con capota.', 'Paseo', 189990, 1, '', '', 'si', 1],
      ['panales-rn', 'Pañales recién nacido', 'Paquete talla RN / P.', 'Higiene', 12990, 6, '', '', 'si', 2],
      ['tina', 'Tina de baño', 'Con reductor para recién nacido.', 'Higiene', 24990, 1, '', '', 'si', 3],
      ['bodys', 'Set de bodys 0-3 meses', 'Algodón, tonos pastel.', 'Ropa', 14990, 4, '', '', 'si', 4],
      ['mamaderas', 'Set de mamaderas', 'Anticólicos, 3 tamaños.', 'Alimentación', 19990, 1, '', '', 'si', 5],
    ];
    gifts.getRange(2, 1, sample.length, sample[0].length).setValues(sample);
  }

  var reservations = ensureSheet_(ss, CONFIG.SHEETS.RESERVATIONS, CONFIG.RESERVATION_COLUMNS);
  reservations.getRange('A:A').setNumberFormat('dd/mm/yyyy hh:mm');

  // Lista desplegable para poder cancelar reservas manualmente.
  var statusColumn = CONFIG.RESERVATION_COLUMNS.indexOf('estado') + 1;
  reservations
    .getRange(2, statusColumn, reservations.getMaxRows() - 1, 1)
    .setDataValidation(SpreadsheetApp.newDataValidation().requireValueInList(['activa', 'cancelada'], true).build());

  GiftService.invalidateCache();
  console.log('Listo. Hojas "' + CONFIG.SHEETS.GIFTS + '" y "' + CONFIG.SHEETS.RESERVATIONS + '" preparadas.');
}

/** Pruebas rápidas desde el editor: muestra el catálogo y la cuota de correo. */
function diagnostico() {
  console.log(JSON.stringify(GiftService.listPublic(), null, 2));
  console.log('Correos disponibles hoy: ' + MailApp.getRemainingDailyQuota());
}

function ensureSheet_(ss, name, headers) {
  var sheet = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
  }
  sheet.setFrozenRows(1);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold').setBackground('#ffe0ea');
  return sheet;
}
