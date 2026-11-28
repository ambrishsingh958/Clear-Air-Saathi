/**
 * Reads an image File as a Base64 Data URL with a size limit check.
 * Rejects files larger than maxMb to keep local/JSON payloads fast.
 */
export function readImageFileAsDataUrl(file: File, maxMb = 2): Promise<string> {
  return new Promise((resolve, reject) => {
    if (file.size > maxMb * 1024 * 1024) {
      reject(new Error(`Image must be smaller than ${maxMb} MB.`));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.readAsDataURL(file);
  });
}
