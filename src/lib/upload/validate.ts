const ALLOWED_TYPES = {
  "application/pdf": { ext: "pdf", magic: [0x25, 0x50, 0x44, 0x46] }, // %PDF
  "image/jpeg": { ext: "jpg", magic: [0xFF, 0xD8, 0xFF] },
  "image/png": { ext: "png", magic: [0x89, 0x50, 0x4E, 0x47] },
  "image/vnd.dwg": { ext: "dwg", magic: [0x41, 0x43, 0x31, 0x30] }, // AC10
} as const;

export const MAX_FILE_SIZE = 25 * 1024 * 1024; // 25MB

export function validateFile(buffer: Buffer, declaredMime: string): {
  valid: boolean;
  error?: string;
  detectedMime?: string;
} {
  if (buffer.length > MAX_FILE_SIZE) {
    return { valid: false, error: "File size exceeds 25MB limit" };
  }

  const allowed = ALLOWED_TYPES[declaredMime as keyof typeof ALLOWED_TYPES];
  if (!allowed) {
    return { valid: false, error: `Unsupported file type: ${declaredMime}` };
  }

  const matches = allowed.magic.every((byte, i) => buffer[i] === byte);
  if (!matches) {
    return { valid: false, error: "File content does not match declared type" };
  }

  return { valid: true, detectedMime: declaredMime };
}