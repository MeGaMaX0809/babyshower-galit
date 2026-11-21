/** Descarga un texto como archivo (en iPhone abre la hoja de "Guardar en Archivos / Compartir"). */
export const downloadTextFile = (content: string, fileName: string, mimeType: string): void => {
  const url = URL.createObjectURL(new Blob([content], { type: mimeType }));
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.append(link);
  link.click();
  link.remove();
  // Se libera después para que Safari alcance a leer el archivo.
  setTimeout(() => URL.revokeObjectURL(url), 10_000);
};
