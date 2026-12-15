export async function readTicket(file: File) {
  const bitmap = await createImageBitmap(file);
  try {
    const ratio = Math.min(1, 1500 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width * ratio;
    canvas.height = bitmap.height * ratio;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error();
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    const { default: jsQR } = await import("jsqr");
    const code = jsQR(
      ctx.getImageData(0, 0, canvas.width, canvas.height).data,
      canvas.width,
      canvas.height,
    );
    if (!code) throw Error();
    return code.data;
  } finally {
    bitmap.close();
  }
}
