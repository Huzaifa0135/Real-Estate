import { promises as fs } from "fs";
import path from "path";
import crypto from "crypto";

// Allowed file types for verification documents
export const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// Upload directory - in production, this should be S3 or similar cloud storage
const UPLOAD_DIR = path.join(process.cwd(), "private", "uploads");

/**
 * Validates a file for upload
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
  if (!ALLOWED_MIME_TYPES.includes(file.type)) {
    return {
      valid: false,
      error: `File type ${file.type} is not allowed. Allowed types: PDF, JPEG, PNG, WebP`,
    };
  }
  
  if (file.size > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: `File size ${(file.size / 1024 / 1024).toFixed(2)}MB exceeds maximum of 10MB`,
    };
  }
  
  return { valid: true };
}

/**
 * Generates a unique filename
 */
export function generateUniqueFilename(originalName: string): string {
  const ext = path.extname(originalName);
  const timestamp = Date.now();
  const random = crypto.randomBytes(8).toString("hex");
  return `${timestamp}-${random}${ext}`;
}

/**
 * Saves a file to the local filesystem (MVP)
 * In production, this should upload to S3 or similar cloud storage
 */
export async function saveFile(file: File, subdirectory: string = ""): Promise<string> {
  const uploadPath = path.join(UPLOAD_DIR, subdirectory);
  
  // Ensure directory exists
  await fs.mkdir(uploadPath, { recursive: true });
  
  const filename = generateUniqueFilename(file.name);
  const filePath = path.join(uploadPath, filename);
  
  // Convert File to Buffer
  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);
  
  // Write file
  await fs.writeFile(filePath, buffer);
  
  // Return relative URL path
  return `/uploads/${subdirectory ? subdirectory + "/" : ""}${filename}`;
}

/**
 * Deletes a file from the local filesystem
 */
export async function deleteFile(relativeUrl: string): Promise<void> {
  try {
    const filename = path.basename(relativeUrl);
    const filePath = path.join(UPLOAD_DIR, filename);
    await fs.unlink(filePath);
  } catch (error) {
    // Ignore errors if file doesn't exist
    console.warn("Failed to delete file:", error);
  }
}

/**
 * Gets file info
 */
export async function getFileInfo(relativeUrl: string): Promise<{ size: number; exists: boolean }> {
  try {
    const filename = path.basename(relativeUrl);
    const filePath = path.join(UPLOAD_DIR, filename);
    const stats = await fs.stat(filePath);
    return { size: stats.size, exists: true };
  } catch {
    return { size: 0, exists: false };
  }
}

/**
 * NOTE: This implementation saves files to the local filesystem in `private/uploads/`.
 * For production deployment, this should be replaced with:
 * - AWS S3 / Google Cloud Storage / Azure Blob Storage
 * - A CDN for faster delivery
 * - Proper signed URL generation for secure access
 * - Virus scanning integration
 * 
 * Example S3 implementation:
 * 
 * import { S3Client, PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
 * import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
 * 
 * const s3 = new S3Client({ region: process.env.AWS_REGION });
 * 
 * export async function saveFileToS3(file: File, key: string): Promise<string> {
 *   const arrayBuffer = await file.arrayBuffer();
 *   await s3.send(new PutObjectCommand({
 *     Bucket: process.env.S3_BUCKET,
 *     Key: key,
 *     Body: Buffer.from(arrayBuffer),
 *     ContentType: file.type,
 *   }));
 *   return `https://${process.env.S3_BUCKET}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
 * }
 */