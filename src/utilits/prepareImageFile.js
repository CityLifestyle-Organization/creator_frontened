// Makes a picked photo safe to upload (mainly for iPhone / Safari).
//
// Why: on iOS the File from the photo library is read lazily. If the input is
// reset, or the picker's temporary copy is released before submit, the file is
// uploaded with 0 bytes and the server (sharp) answers "Input Buffer is empty".
// So the photo is read into memory RIGHT AWAY, shrunk to a normal size and
// turned into a fresh File that no longer depends on the phone's picker.
const MAX_SIDE = 1920;

const loadBitmap = async (blob) => {
  if (typeof createImageBitmap === "function") {
    try {
      return await createImageBitmap(blob, { imageOrientation: "from-image" });
    } catch (e) {
      /* fall back to <img> below */
    }
  }
  const url = URL.createObjectURL(blob);
  try {
    return await new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => reject(new Error("decode failed"));
      img.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
};

export default async function prepareImageFile(file) {
  // 1) copy the bytes into memory now
  const buffer = await file.arrayBuffer();
  if (!buffer || buffer.byteLength === 0) {
    throw new Error("EMPTY_FILE");
  }
  const copy = new Blob([buffer], { type: file.type });

  // 2) shrink + re-encode as JPEG (also gives every phone the same format)
  try {
    const bitmap = await loadBitmap(copy);
    const w = bitmap.width || bitmap.naturalWidth;
    const h = bitmap.height || bitmap.naturalHeight;
    const scale = Math.min(1, MAX_SIDE / Math.max(w, h));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(w * scale);
    canvas.height = Math.round(h * scale);
    canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    if (bitmap.close) bitmap.close();

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", 0.85)
    );
    if (blob && blob.size > 0) {
      const name = (file.name || "photo").replace(/\.[^.]+$/, "") + ".jpg";
      return new File([blob], name, { type: "image/jpeg" });
    }
  } catch (e) {
    /* could not re-encode: use the safe in-memory copy of the original */
  }

  return new File([copy], file.name || "photo.jpg", { type: file.type });
}
