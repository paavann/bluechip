import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { MAX_RESUME_PDF_BYTES } from "@bluechip/shared/resume-studio";
import {
  classifyPdfExtractionError,
  groupPdfTextItemsToLines,
  hasPdfMagicHeader,
  ResumePdfValidationError,
  validatePdfFileSelection,
} from "../src/lib/resume-pdf.client.ts";

describe("resume-pdf client extraction helpers", () => {
  it("validates file extension, MIME type, non-empty bytes, and 10MB cap", () => {
    assert.doesNotThrow(() =>
      validatePdfFileSelection({
        name: "Pavan-Resume.pdf",
        type: "application/pdf",
        size: 120_000,
      }),
    );

    assert.throws(
      () =>
        validatePdfFileSelection({
          name: "resume.docx",
          type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
          size: 50_000,
        }),
      (err: unknown) => err instanceof ResumePdfValidationError && err.code === "invalid_type",
    );

    assert.throws(
      () => validatePdfFileSelection({ name: "empty.pdf", type: "application/pdf", size: 0 }),
      (err: unknown) => err instanceof ResumePdfValidationError && err.code === "empty_file",
    );

    assert.throws(
      () =>
        validatePdfFileSelection({
          name: "huge.pdf",
          type: "application/pdf",
          size: MAX_RESUME_PDF_BYTES + 1,
        }),
      (err: unknown) => err instanceof ResumePdfValidationError && err.code === "too_large",
    );
  });

  it("verifies %PDF- magic bytes cleanly", () => {
    const validBytes = new TextEncoder().encode("%PDF-1.7\n1 0 obj\n");
    assert.equal(hasPdfMagicHeader(validBytes), true);

    const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
    assert.equal(hasPdfMagicHeader(pngBytes), false);
  });

  it("groups PDF text items into clean visual lines without scrambling multi-line bullets", () => {
    const reconstructed = groupPdfTextItemsToLines([
      { str: "Experience", transform: [1, 0, 0, 1, 40, 720], width: 68, hasEOL: true },
      { str: "• Led", transform: [1, 0, 0, 1, 40, 700], width: 28, hasEOL: false },
      { str: "platform", transform: [1, 0, 0, 1, 74, 700], width: 42, hasEOL: false },
      { str: "migration", transform: [1, 0, 0, 1, 122, 700], width: 46, hasEOL: true },
      { str: "cut latency 42%", transform: [1, 0, 0, 1, 52, 686], width: 70, hasEOL: true },
    ]);

    assert.equal(reconstructed, "Experience\n• Led platform migration\ncut latency 42%");
  });

  it("classifies password-protected and corrupted PDF errors cleanly", () => {
    const encryptedErr = Object.assign(new Error("No password given"), {
      name: "PasswordException",
    });
    const classifiedEncrypted = classifyPdfExtractionError(encryptedErr);
    assert.equal(classifiedEncrypted.code, "encrypted");
    assert.match(classifiedEncrypted.message, /password-protected/i);

    const corrupted = classifyPdfExtractionError(new Error("Invalid XRef stream at 4102"));
    assert.equal(corrupted.code, "corrupted");
    assert.match(corrupted.message, /Could not read this PDF/i);
  });
});
