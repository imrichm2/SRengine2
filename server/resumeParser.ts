/**
 * Resume Parser Service
 * 
 * Extracts text content from resume files in various formats:
 * - PDF (.pdf)
 * - Word Documents (.docx)
 * - Plain Text (.txt)
 */

import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";

export interface ParseResult {
  text: string;
  pageCount?: number;
  wordCount: number;
}

/**
 * Parse a resume file and extract text content
 * @param buffer File buffer
 * @param mimeType MIME type of the file
 * @returns Parsed text content
 */
export async function parseResume(
  buffer: Buffer,
  mimeType: string
): Promise<ParseResult> {
  let text: string;
  let pageCount: number | undefined;

  switch (mimeType) {
    case "application/pdf":
      const parser = new PDFParse({ data: buffer });
      const textResult = await parser.getText();
      text = textResult.text;
      pageCount = textResult.total;
      break;

    case "application/vnd.openxmlformats-officedocument.wordprocessingml.document":
    case "application/msword":
      const docxResult = await mammoth.extractRawText({ buffer });
      text = docxResult.value;
      break;

    case "text/plain":
      text = buffer.toString("utf-8");
      break;

    default:
      throw new Error(`Unsupported file type: ${mimeType}`);
  }

  // Clean up the text
  text = cleanText(text);

  // Count words
  const wordCount = countWords(text);

  return {
    text,
    pageCount,
    wordCount,
  };
}

/**
 * Clean extracted text by removing excessive whitespace and formatting issues
 */
function cleanText(text: string): string {
  return text
    // Replace multiple spaces with single space
    .replace(/ +/g, " ")
    // Replace multiple newlines with double newline
    .replace(/\n\s*\n\s*\n/g, "\n\n")
    // Trim whitespace from each line
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    // Trim overall
    .trim();
}

/**
 * Count words in text
 */
function countWords(text: string): number {
  return text.split(/\s+/).filter((word) => word.length > 0).length;
}

/**
 * Validate resume file before parsing
 */
export function validateResumeFile(
  filename: string,
  mimeType: string,
  fileSize: number
): { valid: boolean; error?: string } {
  // Check file size (max 10MB)
  const MAX_FILE_SIZE = 10 * 1024 * 1024;
  if (fileSize > MAX_FILE_SIZE) {
    return {
      valid: false,
      error: "File size exceeds 10MB limit",
    };
  }

  // Check MIME type
  const allowedMimeTypes = [
    "application/pdf",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/msword",
    "text/plain",
  ];

  if (!allowedMimeTypes.includes(mimeType)) {
    return {
      valid: false,
      error: "Unsupported file type. Please upload PDF, DOCX, or TXT files.",
    };
  }

  // Check file extension
  const allowedExtensions = [".pdf", ".docx", ".doc", ".txt"];
  const hasValidExtension = allowedExtensions.some((ext) =>
    filename.toLowerCase().endsWith(ext)
  );

  if (!hasValidExtension) {
    return {
      valid: false,
      error: "Invalid file extension. Please upload PDF, DOCX, or TXT files.",
    };
  }

  return { valid: true };
}
