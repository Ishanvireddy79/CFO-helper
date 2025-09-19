import Tesseract from 'tesseract.js';

export async function processReceiptImage(imageFile: File): Promise<string> {
  try {
    const { data: { text } } = await Tesseract.recognize(imageFile, 'eng', {
      logger: m => console.log(m)
    });
    
    return text;
  } catch (error) {
    throw new Error('Failed to process receipt image: ' + (error instanceof Error ? error.message : String(error)));
  }
}

export function validateReceiptImage(file: File): string | null {
  // Check file type
  if (!file.type.startsWith('image/')) {
    return 'Please select a valid image file';
  }
  
  // Check file size (max 10MB)
  if (file.size > 10 * 1024 * 1024) {
    return 'Image file must be less than 10MB';
  }
  
  return null;
}
