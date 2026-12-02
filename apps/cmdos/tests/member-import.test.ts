import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  parseDelimitedRows,
  summarizePastedEmailText,
  summarizeSpreadsheetRows,
} from "../src/lib/member-import.ts";

describe("member batch import parser", () => {
  it("parses delimited CSV with headers, deduplicates case/whitespace, and skips invalid rows", () => {
    const csv = [
      "Email,Name,Note",
      '  Alice.Smith@Example.COM ,"Alice Smith",Batch 2026',
      "alice.smith@example.com,Alice Duplicate,Ignored",
      "bob@company.io,Bob Jones,Referred by Priya",
      "bad-email,Bad Row,Skip me",
      ",Empty Email,Skip",
    ].join("\n");

    const rows = parseDelimitedRows(csv);
    const summary = summarizeSpreadsheetRows(rows, ["existing@company.io"]);

    assert.equal(summary.validCount, 2);
    assert.equal(summary.duplicateCount, 1);
    assert.equal(summary.invalidCount, 1);
    assert.equal(summary.existingCount, 0);
    assert.equal(summary.newCount, 2);
    assert.deepEqual(summary.validEntries, [
      { email: "alice.smith@example.com", displayName: "Alice Smith", note: "Batch 2026" },
      { email: "bob@company.io", displayName: "Bob Jones", note: "Referred by Priya" },
    ]);
    assert.equal(
      summary.summaryText,
      "2 valid emails found, 1 repeat removed, 1 invalid skipped.",
    );
  });

  it("extracts pasted freeform email lists, angle brackets, duplicates, and existing records", () => {
    const pasted = `
      "Priya Nair" <PRIYA@Example.com>, raj@example.org;
      not-an-email
      priya@example.com
      EXISTING@company.io
    `;
    const summary = summarizePastedEmailText(pasted, ["existing@company.io"]);

    assert.equal(summary.validCount, 3);
    assert.equal(summary.duplicateCount, 1);
    assert.equal(summary.existingCount, 1);
    assert.equal(summary.newCount, 2);
    assert.deepEqual(
      summary.validEntries.map((e) => e.email),
      ["priya@example.com", "raj@example.org", "existing@company.io"],
    );
    assert.equal(summary.validEntries[0].displayName, "Priya Nair");
  });
});
