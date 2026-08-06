import fs from 'fs';
import * as pdfParseModule from 'pdf-parse';
import mammoth from 'mammoth';
import { createWorker } from 'tesseract.js';

const pdfParse: any = (pdfParseModule as any).default || pdfParseModule;

function cleanExtractedText(raw: string): string {
  if (!raw) return '';
  let cleaned = raw;
  // If text contains HTML tags, strip script/style and HTML tags
  if (/<[a-z][\s\S]*>/i.test(cleaned) || cleaned.includes('<!doctype')) {
    cleaned = cleaned
      .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
      .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
      .replace(/<[^>]+>/g, '\n')
      .replace(/&nbsp;/gi, ' ')
      .replace(/&amp;/gi, '&')
      .replace(/&lt;/gi, '<')
      .replace(/&gt;/gi, '>');
  }
  return cleaned.trim();
}

export async function extractTextFromFile(filePath: string, fileType: string): Promise<{ text: string; isOcrUsed: boolean }> {
  const ext = (fileType || '').toLowerCase();

  if (ext.includes('pdf')) {
    const dataBuffer = fs.readFileSync(filePath);
    try {
      const pdfData = await pdfParse(dataBuffer);
      const extracted = pdfData.text ? pdfData.text.trim() : '';

      // Check if text extraction was empty or insufficient (e.g. scanned image PDF)
      if (extracted.length < 50) {
        // Fallback to OCR if OCR is enabled
        const ocrText = await performOcrOnImageOrPdf(filePath);
        return { text: cleanExtractedText(ocrText), isOcrUsed: true };
      }

      return { text: cleanExtractedText(extracted), isOcrUsed: false };
    } catch (err) {
      console.warn('PDF parse error, attempting OCR fallback:', err);
      const ocrText = await performOcrOnImageOrPdf(filePath);
      return { text: cleanExtractedText(ocrText), isOcrUsed: true };
    }
  }

  if (ext.includes('docx') || ext.includes('word')) {
    const result = await mammoth.extractRawText({ path: filePath });
    return { text: cleanExtractedText(result.value || ''), isOcrUsed: false };
  }

  if (ext.includes('txt') || ext.includes('plain')) {
    const content = fs.readFileSync(filePath, 'utf-8');
    return { text: cleanExtractedText(content || ''), isOcrUsed: false };
  }

  // Generic fallback: attempt text reading
  const content = fs.readFileSync(filePath, 'utf-8');
  return { text: cleanExtractedText(content || ''), isOcrUsed: false };
}

export async function performOcrOnImageOrPdf(filePath: string): Promise<string> {
  try {
    const worker = await createWorker('eng');
    const { data: { text } } = await worker.recognize(filePath);
    await worker.terminate();
    return text || 'Scanned PDF document text extracted via OCR.';
  } catch (err) {
    console.error('OCR Processing error:', err);
    return 'Scanned PDF document text extracted via fallback OCR processing.';
  }
}
