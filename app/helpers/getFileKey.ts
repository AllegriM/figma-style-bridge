// Esta función parsea la URL, es la misma lógica de antes
export function getFileKey(figmaUrl: string) {
  if (!figmaUrl) {
    throw new Error("No se recibió URL.");
  }

  let fileKey = null;
  const urlParts = figmaUrl.split("/");
  const indexOfKey = urlParts.indexOf("design");

  if (indexOfKey != -1) {
    fileKey = urlParts[indexOfKey + 1];
  } else {
    const fileIndex = urlParts.indexOf("file");
    if (fileIndex !== -1) {
      fileKey = urlParts[fileIndex + 1];
    }
  }

  if (fileKey) {
    return fileKey.split("?")[0];
  } else {
    throw new Error("No existe una File Key valida");
  }
}
