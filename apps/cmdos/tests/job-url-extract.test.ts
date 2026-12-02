import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  extractJobFromUrlSafe,
  extractJobMetadataFromHtml,
  htmlToPlainText,
  validateSafeExternalUrl,
} from "../src/lib/job-url-extract.ts";

describe("job URL extraction and SSRF protection", () => {
  it("blocks private, local, credentialed, IP-literal, and non-HTTP URLs", () => {
    for (const bad of [
      "javascript:alert(1)",
      "file:///etc/passwd",
      "http://localhost/jobs",
      "https://localhost./jobs",
      "https://api.internal/job",
      "https://my-host.local/jobs",
      "http://127.0.0.1/admin",
      "http://169.254.169.254/latest/meta-data/",
      "http://[::1]/jobs",
      "http://2130706433/jobs",
      "https://user:pass@careers.example.com/job/1",
      "https://careers.example.com:8080/job/1",
      "https://intranet/job",
    ]) {
      const check = validateSafeExternalUrl(bad);
      assert.equal(check.ok, false, `Expected ${bad} to be blocked`);
    }

    const valid = validateSafeExternalUrl("https://boards.greenhouse.io/razorpay/jobs/123");
    assert.equal(valid.ok, true);
  });

  it("extracts role, company, and cleaned JD from JobPosting JSON-LD", () => {
    const html = `
      <html>
        <head>
          <script type="application/ld+json">
            {
              "@context": "https://schema.org",
              "@type": "JobPosting",
              "title": "VP of Engineering",
              "hiringOrganization": { "@type": "Organization", "name": "Razorpay" },
              "description": "<p>Lead platform engineering.</p><ul><li>15+ yrs experience</li><li>Scale payments infra</li></ul>"
            }
          </script>
        </head>
        <body></body>
      </html>
    `;

    const extracted = extractJobMetadataFromHtml(html);
    assert.equal(extracted.role, "VP of Engineering");
    assert.equal(extracted.company, "Razorpay");
    assert.ok(extracted.jd_text?.includes("Lead platform engineering."));
    assert.ok(extracted.jd_text?.includes("- 15+ yrs experience"));
  });

  it("falls back to OpenGraph and title tags while stripping trailing company names", () => {
    const html = `
      <html>
        <head>
          <meta property="og:site_name" content="Swiggy" />
          <meta property="og:title" content="Director of Product - Swiggy" />
          <meta property="og:description" content="Own consumer growth and retention across core marketplace categories in Bengaluru." />
        </head>
      </html>
    `;

    const extracted = extractJobMetadataFromHtml(html);
    assert.equal(extracted.company, "Swiggy");
    assert.equal(extracted.role, "Director of Product");
    assert.ok(extracted.jd_text?.includes("Own consumer growth"));
  });

  it("caps extracted text at 20,000 characters", () => {
    const longDesc = `<p>${"A".repeat(25000)}</p>`;
    assert.equal(htmlToPlainText(longDesc).length, 20000);
  });

  it("skips walled job portals calmly and blocks unsafe redirect targets", async () => {
    let called = false;
    const walled = await extractJobFromUrlSafe(
      "https://www.linkedin.com/jobs/view/12345",
      async () => {
        called = true;
        return new Response("");
      },
    );
    assert.equal(walled.ok, false);
    assert.equal(walled.reason, "walled_portal");
    assert.equal(called, false);

    const redirectedUnsafe = await extractJobFromUrlSafe(
      "https://careers.example.com/jobs/1",
      async () =>
        new Response(null, {
          status: 302,
          headers: { location: "http://169.254.169.254/latest/meta-data/" },
        }),
    );
    assert.equal(redirectedUnsafe.ok, false);
    assert.equal(redirectedUnsafe.reason, "unsafe_url");
  });

  it("handles oversized HTML responses and blocked 403 pages without throwing", async () => {
    const blocked = await extractJobFromUrlSafe(
      "https://careers.example.com/jobs/1",
      async () => new Response("Forbidden", { status: 403 }),
    );
    assert.equal(blocked.ok, false);
    assert.equal(blocked.reason, "blocked_or_empty");

    const hugeHtml = `<html><head><title>Head of Finance</title><meta property="og:site_name" content="FinCorp"/></head><body>${"x".repeat(600 * 1024)}</body></html>`;
    const ok = await extractJobFromUrlSafe(
      "https://careers.example.com/jobs/2",
      async () =>
        new Response(hugeHtml, {
          status: 200,
          headers: { "content-type": "text/html; charset=utf-8" },
        }),
    );
    assert.equal(ok.ok, true);
    assert.equal(ok.company, "FinCorp");
    assert.equal(ok.role, "Head of Finance");
  });
});
