import { PDFDocument } from "pdf-lib";

export async function extractMetadata(
  buffer: Buffer,
  mimeType: string
): Promise<Record<string, unknown>> {
  const metadata: Record<string, unknown> = {};

  if (mimeType === "application/pdf") {
    try {
      const pdfDoc = await PDFDocument.load(buffer);
      metadata.pages = pdfDoc.getPageCount();
    } catch {
      metadata.pages = null;
    }
  }

  // Image dimensions (agar sharp install hai to)
  // MVP mein skip — baad mein add kar sakte hain

  return metadata;
}