import {
  analyzeTextStructure,
  MAX_RESUME_PDF_BYTES,
  validateExtractedResumeText,
  type ResumeLayoutMeta,
} from "@bluechip/shared/resume-studio";

export type PdfTextChunk = {
  str?: string;
  transform?: readonly number[];
  width?: number;
  hasEOL?: boolean;
};

export type ExtractedResumePayload = {
  text: string;
  layoutMeta: ResumeLayoutMeta;
};

export class ResumePdfValidationError extends Error {
  readonly code:
    "invalid_type" | "empty_file" | "too_large" | "encrypted" | "corrupted" | "too_short";

  constructor(code: ResumePdfValidationError["code"], message: string) {
    super(message);
    this.name = "ResumePdfValidationError";
    this.code = code;
  }
}

export function validatePdfFileSelection(file: {
  name: string;
  type?: string;
  size: number;
}): void {
  const cleanName = file.name.trim().toLowerCase();
  const mime = (file.type ?? "").trim().toLowerCase();
  const hasPdfExtension = cleanName.endsWith(".pdf");
  const hasPdfMime = mime === "application/pdf";

  if (!hasPdfExtension && !hasPdfMime) {
    throw new ResumePdfValidationError(
      "invalid_type",
      "Please upload a PDF file (.pdf). Other file formats cannot be processed here.",
    );
  }

  if (mime && mime !== "application/pdf" && mime !== "application/x-pdf") {
    throw new ResumePdfValidationError(
      "invalid_type",
      "This file does not appear to be a valid PDF. Please export and upload a .pdf file.",
    );
  }

  if (!Number.isFinite(file.size) || file.size <= 0) {
    throw new ResumePdfValidationError("empty_file", "The selected PDF file is empty.");
  }

  if (file.size > MAX_RESUME_PDF_BYTES) {
    throw new ResumePdfValidationError(
      "too_large",
      "This PDF exceeds the 10 MB limit. Please upload a smaller resume PDF.",
    );
  }
}

export function hasPdfMagicHeader(bytes: Uint8Array): boolean {
  const probeLimit = Math.min(bytes.length, 1024);
  if (probeLimit < 5) return false;
  let ascii = "";
  for (let i = 0; i < probeLimit; i += 1) {
    ascii += String.fromCharCode(bytes[i]!);
  }
  return ascii.includes("%PDF-");
}

function getChunkCoordinates(item: PdfTextChunk): { x: number; y: number } | null {
  const t = item.transform;
  if (!t || t.length < 6) return null;
  const x = t[4];
  const y = t[5];
  if (typeof x !== "number" || typeof y !== "number") return null;
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return { x, y };
}

/**
 * Reconstructs visual lines in reading order from PDF.js TextContent items while
 * avoiding multi-column line scrambling and preserving explicit line breaks.
 */
export function groupPdfTextItemsToLines(items: readonly PdfTextChunk[]): string {
  const lines: string[] = [];
  let currentLine = "";
  let prevY: number | null = null;
  let prevRightX: number | null = null;

  const flushLine = () => {
    const trimmed = currentLine.trim();
    if (trimmed) {
      lines.push(trimmed);
    }
    currentLine = "";
    prevRightX = null;
  };

  for (const item of items) {
    const rawStr = typeof item.str === "string" ? item.str : "";
    const coords = getChunkCoordinates(item);

    if (coords && prevY !== null) {
      const yChanged = Math.abs(coords.y - prevY) > 3.5;
      const movedBackLeft = prevRightX !== null && coords.x < prevRightX - 24;
      if (yChanged || movedBackLeft) {
        flushLine();
      }
    }

    if (rawStr.length > 0) {
      const textPart = rawStr.replace(/\s+/g, " ");
      const needsSpace =
        currentLine.length > 0 &&
        !currentLine.endsWith(" ") &&
        !textPart.startsWith(" ") &&
        (coords === null || prevRightX === null || coords.x - prevRightX > 1.5);

      currentLine += (needsSpace ? " " : "") + textPart;
    }

    if (coords) {
      prevY = coords.y;
      const width = typeof item.width === "number" && Number.isFinite(item.width) ? item.width : 0;
      prevRightX = coords.x + Math.max(0, width);
    }

    if (item.hasEOL) {
      flushLine();
      prevY = null;
    }
  }

  flushLine();
  return lines.join("\n");
}

export function classifyPdfExtractionError(error: unknown): ResumePdfValidationError {
  if (error instanceof ResumePdfValidationError) {
    return error;
  }

  const name = error instanceof Error ? error.name : "";
  const message = error instanceof Error ? error.message : String(error ?? "");
  const combined = `${name} ${message}`.toLowerCase();

  if (
    name === "PasswordException" ||
    combined.includes("password") ||
    combined.includes("encrypted")
  ) {
    return new ResumePdfValidationError(
      "encrypted",
      "This PDF is password-protected or encrypted. Please export an unlocked text-selectable PDF and try again.",
    );
  }

  return new ResumePdfValidationError(
    "corrupted",
    "Could not read this PDF file. Please export a standard text-selectable PDF and try again.",
  );
}

/**
 * Extracts text and structural layout signals strictly inside browser memory
 * via a locally bundled PDF.js Web Worker. Nothing is written to disk or storage.
 */
export async function extractResumeFromPdfFile(file: File): Promise<ExtractedResumePayload> {
  if (typeof window === "undefined") {
    throw new Error("PDF extraction must run in the browser.");
  }

  validatePdfFileSelection(file);

  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);
  if (!hasPdfMagicHeader(bytes)) {
    throw new ResumePdfValidationError(
      "corrupted",
      "This file is not a valid PDF document. Please upload a real text-selectable .pdf resume.",
    );
  }

  const [pdfjsLib, workerModule] = await Promise.all([
    import("pdfjs-dist"),
    import("pdfjs-dist/build/pdf.worker.min.mjs?url"),
  ]);

  pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;

  const loadingTask = pdfjsLib.getDocument({
    data: bytes,
    useWorkerFetch: false,
    useSystemFonts: false,
    verbosity: 0,
  });

  try {
    const pdfDoc = await loadingTask.promise;
    const pageTexts: string[] = [];

    for (let pageNumber = 1; pageNumber <= pdfDoc.numPages; pageNumber += 1) {
      const page = await pdfDoc.getPage(pageNumber);
      try {
        const textContent = await page.getTextContent();
        const pageLines = groupPdfTextItemsToLines(textContent.items as readonly PdfTextChunk[]);
        if (pageLines) {
          pageTexts.push(pageLines);
        }
      } finally {
        page.cleanup();
      }
    }

    const joined = pageTexts.join("\n\n");
    const validated = validateExtractedResumeText(joined);
    if (!validated.ok) {
      throw new ResumePdfValidationError("too_short", validated.message);
    }

    const layoutMeta = analyzeTextStructure(validated.normalizedText, pdfDoc.numPages);
    return {
      text: validated.normalizedText,
      layoutMeta,
    };
  } catch (err) {
    throw classifyPdfExtractionError(err);
  } finally {
    await loadingTask.destroy().catch(() => {});
  }
}
