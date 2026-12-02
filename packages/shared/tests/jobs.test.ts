import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  detectSourceFromUrl,
  findDuplicateJobs,
  getFollowUpStatus,
  getJobSourceMeta,
  getJobStageLabel,
  isKnownWalledJobPortal,
  JOB_STAGES,
  normalizeCompanyRole,
  normalizeJobSource,
  normalizeJobUrl,
  toLocalDateIso,
} from "../src/jobs.ts";

describe("job tracker shared helpers", () => {
  it("defines the five canonical stages and normalizes legacy stage labels", () => {
    assert.deepEqual(JOB_STAGES, ["saved", "applied", "interview", "offer", "closed"]);
    assert.equal(getJobStageLabel("saved"), "Saved");
    assert.equal(getJobStageLabel("wishlist"), "Wishlist");
    assert.equal(getJobStageLabel("phone_screen"), "Phone Screen");
    assert.equal(getJobStageLabel("final_round"), "Final Round");
  });

  it("normalizes legacy and canonical sources and resolves colour tag metadata", () => {
    assert.equal(normalizeJobSource("Referral"), "Executive Referrals");
    assert.equal(normalizeJobSource("Company website"), "Company Career Websites");
    assert.equal(normalizeJobSource("Recruiter"), "Recruiter Headhunts");
    assert.equal(normalizeJobSource("IIM Jobs"), "IIM Jobs");
    assert.equal(normalizeJobSource("Naukri"), "Naukri");
    assert.equal(normalizeJobSource("Indeed"), "Indeed");
    assert.equal(normalizeJobSource("Wellfound"), "Other");

    const legacyMeta = getJobSourceMeta("Referral");
    assert.equal(legacyMeta.value, "Executive Referrals");
    assert.equal(legacyMeta.label, "Executive Referrals");
    assert.ok(legacyMeta.badgeClass.includes("bg-"));

    const customMeta = getJobSourceMeta("Cutshort");
    assert.equal(customMeta.value, "Other");
    assert.equal(customMeta.label, "Cutshort");
  });

  it("auto-detects sources from URL hostnames and flags walled portals", () => {
    assert.equal(detectSourceFromUrl("https://www.linkedin.com/jobs/view/123456"), "LinkedIn");
    assert.equal(detectSourceFromUrl("https://in.linkedin.com/jobs/view/123456"), "LinkedIn");
    assert.equal(detectSourceFromUrl("https://www.iimjobs.com/j/vp-engineering-9988"), "IIM Jobs");
    assert.equal(
      detectSourceFromUrl("https://www.naukri.com/job-listings-head-of-ops-123"),
      "Naukri",
    );
    assert.equal(detectSourceFromUrl("https://in.indeed.com/viewjob?jk=abc123"), "Indeed");
    assert.equal(
      detectSourceFromUrl("https://boards.greenhouse.io/razorpay/jobs/445566"),
      "Company Career Websites",
    );
    assert.equal(detectSourceFromUrl("not-a-url"), null);

    assert.equal(isKnownWalledJobPortal("https://www.iimjobs.com/j/abc"), true);
    assert.equal(isKnownWalledJobPortal("https://in.indeed.com/viewjob?jk=1"), true);
    assert.equal(isKnownWalledJobPortal("https://jobs.lever.co/cred/123"), false);
  });

  it("normalizes job URLs while keeping meaningful ID query params", () => {
    assert.equal(
      normalizeJobUrl("https://www.linkedin.com/jobs/view/3987654/?utm_source=email&refId=abc#top"),
      "linkedin.com/jobs/view/3987654",
    );
    assert.equal(
      normalizeJobUrl("https://in.linkedin.com/jobs/view/3987654/"),
      "linkedin.com/jobs/view/3987654",
    );
    assert.equal(
      normalizeJobUrl("https://in.indeed.com/viewjob?jk=xyz999&utm_medium=cpc"),
      "in.indeed.com/viewjob?jk=xyz999",
    );
    assert.notEqual(
      normalizeJobUrl("https://www.linkedin.com/jobs/search/?currentJobId=111"),
      normalizeJobUrl("https://www.linkedin.com/jobs/search/?currentJobId=222"),
    );
    assert.equal(
      normalizeCompanyRole("  Google  India ", " Senior   Director "),
      "google india::senior director",
    );
  });

  it("detects active and closed repeat jobs across normalized URL and company+role", () => {
    const existing = [
      {
        id: "job-1",
        company: "Google",
        role: "Senior Director",
        job_url: "https://www.linkedin.com/jobs/view/5555/?refId=xyz",
        stage: "interview",
      },
      {
        id: "job-2",
        company: "HDFC Bank",
        role: "SVP Strategy",
        job_url: "https://careers.hdfc.example/jobs/77",
        stage: "closed",
      },
    ];

    const byUrl = findDuplicateJobs(existing, {
      company: "Alphabet",
      role: "Different Title",
      job_url: "https://in.linkedin.com/jobs/view/5555?utm_source=share",
    });
    assert.equal(byUrl.activeMatch?.id, "job-1");
    assert.equal(byUrl.closedMatches.length, 0);

    const byTitle = findDuplicateJobs(existing, {
      company: "  google ",
      role: "senior   director",
      job_url: null,
    });
    assert.equal(byTitle.activeMatch?.id, "job-1");

    const closedMatch = findDuplicateJobs(existing, {
      company: "HDFC Bank",
      role: "SVP Strategy",
      job_url: null,
    });
    assert.equal(closedMatch.activeMatch, null);
    assert.equal(closedMatch.closedMatches.length, 1);
    assert.equal(closedMatch.closedMatches[0].id, "job-2");
  });

  it("evaluates local-date follow-up status and suppresses alerts when closed", () => {
    const localMorning = new Date(2026, 11, 2, 0, 30, 0); // Dec 2 local 00:30
    const today = toLocalDateIso(localMorning);
    assert.equal(today, "2026-12-02");

    assert.equal(getFollowUpStatus("2026-12-03", "applied", today), "upcoming");
    assert.equal(getFollowUpStatus("2026-12-02", "interview", today), "today");
    assert.equal(getFollowUpStatus("2026-12-01", "offer", today), "overdue");
    assert.equal(getFollowUpStatus("2026-12-01", "closed", today), "none");
    assert.equal(getFollowUpStatus(null, "applied", today), "none");
  });
});
