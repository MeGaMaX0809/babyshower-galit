/**
 * Envío de correos (MailApp). Cuota gratuita de Gmail: ~100 correos/día.
 */
var MailService = {
  sendGuestConfirmation: function (input, gift) {
    try {
      if (MailApp.getRemainingDailyQuota() < 1) return false;
      MailApp.sendEmail({
        to: input.email,
        name: CONFIG.MAIL.SENDER_NAME,
        subject: '🍓 Reservaste un regalo para ' + CONFIG.EVENT.BABY_NAME,
        htmlBody: MailTemplates.guestConfirmation(input, gift),
      });
      return true;
    } catch (err) {
      console.warn('No se pudo enviar la confirmación: ' + err);
      return false;
    }
  },

  notifyOwner: function (input, gift) {
    var to = CONFIG.MAIL.NOTIFY_OWNER_EMAIL;
    if (!to) return;
    try {
      MailApp.sendEmail({
        to: to,
        name: CONFIG.MAIL.SENDER_NAME,
        subject: 'Nueva reserva: ' + gift.name,
        htmlBody: MailTemplates.ownerNotification(input, gift),
      });
    } catch (err) {
      console.warn('No se pudo notificar a la organización: ' + err);
    }
  },
};

var MailTemplates = {
  escape_: function (v) {
    return String(v == null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  },

  layout_: function (content) {
    return (
      '<div style="background:#fff1f5;padding:32px 12px;font-family:Arial,Helvetica,sans-serif;color:#4a2a35">' +
      '<div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:24px;padding:32px;border:2px dashed #ff94b6">' +
      content +
      '</div></div>'
    );
  },

  guestConfirmation: function (input, gift) {
    var e = this.escape_;
    var units = input.quantity > 1 ? ' (' + input.quantity + ' unidades)' : '';
    var store = gift.storeUrl
      ? '<p style="margin:16px 0 0"><a href="' + e(gift.storeUrl) + '" style="color:#c8135a">Ver el regalo en la tienda</a></p>'
      : '';
    var site = CONFIG.EVENT.SITE_URL
      ? '<p style="margin:16px 0 0"><a href="' + e(CONFIG.EVENT.SITE_URL) + '" style="color:#c8135a">Volver a la lista de regalos</a></p>'
      : '';
    return this.layout_(
      '<p style="font-size:40px;margin:0;text-align:center">🍓</p>' +
      '<h1 style="color:#e6266e;text-align:center;margin:8px 0 16px">¡Gracias, ' + e(input.firstName) + '!</h1>' +
      '<p>Confirmamos tu reserva para el <strong>Baby Shower · ' + e(CONFIG.EVENT.TITLE) + '</strong>:</p>' +
      '<p style="background:#fff1f5;border-radius:16px;padding:16px;font-size:18px;text-align:center"><strong>' + e(gift.name) + '</strong>' + e(units) + '</p>' +
      store +
      '<p style="margin-top:24px">📅 ' + e(CONFIG.EVENT.DATE_TEXT) + '<br>📍 ' + e(CONFIG.EVENT.VENUE) + '</p>' +
      site +
      '<p style="margin-top:24px;color:#7d5a66">¡Te esperamos! 💕</p>'
    );
  },

  ownerNotification: function (input, gift) {
    var e = this.escape_;
    return this.layout_(
      '<h2 style="color:#e6266e;margin-top:0">Nueva reserva 🎁</h2>' +
      '<p><strong>' + e(input.firstName + ' ' + input.lastName) + '</strong> reservó <strong>' + e(gift.name) + '</strong> × ' + e(input.quantity) + '.</p>' +
      (input.email ? '<p>Correo: ' + e(input.email) + '</p>' : '')
    );
  },
};
