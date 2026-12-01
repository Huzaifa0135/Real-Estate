import { describe, it, expect, vi, beforeEach } from "vitest";
import { 
  validateFile, 
  generateUniqueFilename, 
  ALLOWED_MIME_TYPES, 
  MAX_FILE_SIZE 
} from "@/lib/upload/document-upload";

describe("Document Upload Utilities", () => {
  describe("validateFile", () => {
    it("should accept valid PDF", () => {
      const file = new File(["content"], "test.pdf", { type: "application/pdf" });
      const result = validateFile(file);
      expect(result.valid).toBe(true);
    });
    
    it("should accept valid JPEG", () => {
      const file = new File(["content"], "test.jpg", { type: "image/jpeg" });
      const result = validateFile(file);
      expect(result.valid).toBe(true);
    });
    
    it("should accept valid PNG", () => {
      const file = new File(["content"], "test.png", { type: "image/png" });
      const result = validateFile(file);
      expect(result.valid).toBe(true);
    });
    
    it("should accept valid WebP", () => {
      const file = new File(["content"], "test.webp", { type: "image/webp" });
      const result = validateFile(file);
      expect(result.valid).toBe(true);
    });
    
    it("should reject invalid file type", () => {
      const file = new File(["content"], "test.doc", { type: "application/msword" });
      const result = validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain("not allowed");
    });
    
    it("should reject file exceeding max size", () => {
      const largeContent = new ArrayBuffer(MAX_FILE_SIZE + 1);
      const file = new File([largeContent], "large.pdf", { type: "application/pdf" });
      const result = validateFile(file);
      expect(result.valid).toBe(false);
      expect(result.error).toContain("exceeds maximum");
    });
    
    it("should accept file at max size", () => {
      const content = new ArrayBuffer(MAX_FILE_SIZE);
      const file = new File([content], "max.pdf", { type: "application/pdf" });
      const result = validateFile(file);
      expect(result.valid).toBe(true);
    });
  });
  
  describe("generateUniqueFilename", () => {
    it("should generate unique filenames", () => {
      const filename1 = generateUniqueFilename("test.pdf");
      const filename2 = generateUniqueFilename("test.pdf");
      
      expect(filename1).not.toBe(filename2);
      expect(filename1).toMatch(/\d+-[a-f0-9]{16}\.pdf$/);
      expect(filename2).toMatch(/\d+-[a-f0-9]{16}\.pdf$/);
    });
    
    it("should preserve extension", () => {
      expect(generateUniqueFilename("doc.pdf")).toMatch(/\.pdf$/);
      expect(generateUniqueFilename("image.jpg")).toMatch(/\.jpg$/);
      expect(generateUniqueFilename("photo.png")).toMatch(/\.png$/);
      expect(generateUniqueFilename("pic.webp")).toMatch(/\.webp$/);
    });
    
    it("should handle filenames without extension", () => {
      const filename = generateUniqueFilename("README");
      expect(filename).toMatch(/\d+-[a-f0-9]{16}$/);
    });
  });
  
  describe("Constants", () => {
    it("should have correct allowed MIME types", () => {
      expect(ALLOWED_MIME_TYPES).toContain("application/pdf");
      expect(ALLOWED_MIME_TYPES).toContain("image/jpeg");
      expect(ALLOWED_MIME_TYPES).toContain("image/png");
      expect(ALLOWED_MIME_TYPES).toContain("image/webp");
      expect(ALLOWED_MIME_TYPES).toHaveLength(4);
    });
    
    it("should have correct max file size (10MB)", () => {
      expect(MAX_FILE_SIZE).toBe(10 * 1024 * 1024);
    });
  });
});