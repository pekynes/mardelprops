// Reduce las fotos del celular (5-10 MB) a ~300-500 KB antes de subirlas.
export async function comprimirImagen(file, maxLado = 1600, calidad = 0.8) {
  try {
    const bmp = await createImageBitmap(file);
    const escala = Math.min(1, maxLado / Math.max(bmp.width, bmp.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bmp.width * escala);
    canvas.height = Math.round(bmp.height * escala);
    canvas.getContext("2d").drawImage(bmp, 0, 0, canvas.width, canvas.height);
    const blob = await new Promise((res) => canvas.toBlob(res, "image/jpeg", calidad));
    return blob || file;
  } catch {
    return file; // si el navegador no puede procesarla, se sube tal cual
  }
}
