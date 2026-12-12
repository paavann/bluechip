import { fireEvent, render, screen, within } from "@testing-library/react";
import { domAnimation, LazyMotion } from "framer-motion";
import { describe, expect, it, vi } from "vitest";
import { resolveVideoEmbed, resolveVoucherFormUrl } from "@/components/diamond/actions";
import { DiamondLanding } from "@/components/diamond-landing";

function renderLanding() {
  return render(
    <LazyMotion features={domAnimation} strict>
      <DiamondLanding />
    </LazyMotion>,
  );
}

describe("resolveVideoEmbed", () => {
  it("converts youtu.be and youtube.com URLs into privacy-enhanced youtube-nocookie embeds", () => {
    expect(resolveVideoEmbed("https://youtu.be/qxHYsqzUpdA")).toEqual({
      kind: "youtube",
      videoId: "qxHYsqzUpdA",
      embedUrl: "https://www.youtube-nocookie.com/embed/qxHYsqzUpdA?autoplay=1&rel=0",
      posterUrl: "https://i.ytimg.com/vi/qxHYsqzUpdA/maxresdefault.jpg",
      fallbackPosterUrl: "https://i.ytimg.com/vi/qxHYsqzUpdA/hqdefault.jpg",
    });

    expect(
      resolveVideoEmbed("https://www.youtube.com/watch?v=qxHYsqzUpdA&feature=shared"),
    ).toMatchObject({
      kind: "youtube",
      videoId: "qxHYsqzUpdA",
      embedUrl: "https://www.youtube-nocookie.com/embed/qxHYsqzUpdA?autoplay=1&rel=0",
    });

    expect(resolveVideoEmbed("")).toBeNull();
    expect(resolveVideoEmbed("javascript:alert(1)")).toBeNull();
  });
});

describe("resolveVoucherFormUrl", () => {
  it("normalizes valid form links and falls back safely for empty or unsafe URLs", () => {
    expect(resolveVoucherFormUrl("https://docs.google.com/forms/")).toBe(
      "https://docs.google.com/forms/",
    );
    expect(resolveVoucherFormUrl("https://docs.google.com/forms/d/e/1FAIpQLSfTest/viewform")).toBe(
      "https://docs.google.com/forms/d/e/1FAIpQLSfTest/viewform",
    );
    expect(resolveVoucherFormUrl("")).toBe("https://docs.google.com/forms/");
    expect(resolveVoucherFormUrl("javascript:alert(1)")).toBe("https://docs.google.com/forms/");
  });
});

describe("DiamondLanding", () => {
  it("renders a privacy-preserving YouTube facade and mounts the embed iframe on play", () => {
    window.fbq = vi.fn();
    renderLanding();

    expect(screen.getByRole("button", { name: /Watch the 5-minute video/i })).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /Watch this first\. It takes 5 minutes\./i }),
    ).toBeInTheDocument();

    const playTrigger = screen.getByRole("button", {
      name: /Play The Diamond Briefing video \(5 minutes\)/i,
    });
    expect(screen.queryByTitle("Diamond Elite introduction briefing")).not.toBeInTheDocument();

    const poster = playTrigger.querySelector("img");
    expect(poster).toHaveAttribute("src", "https://i.ytimg.com/vi/qxHYsqzUpdA/maxresdefault.jpg");

    fireEvent.click(playTrigger);

    const iframe = screen.getByTitle("Diamond Elite introduction briefing");
    expect(iframe).toHaveAttribute(
      "src",
      "https://www.youtube-nocookie.com/embed/qxHYsqzUpdA?autoplay=1&rel=0",
    );
    expect(iframe).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    expect(window.fbq).toHaveBeenCalledWith("trackCustom", "VideoPlay");
  });

  it("renders proper landmarks, single main heading, and core brand sections", () => {
    renderLanding();

    const header = screen.getByRole("banner");
    expect(header).toBeInTheDocument();
    expect(within(header).getByText("Diamond Elite")).toBeInTheDocument();

    expect(screen.getByRole("main")).toBeInTheDocument();

    const footer = screen.getByRole("contentinfo");
    expect(footer).toBeInTheDocument();
    expect(within(footer).getByText("BlueChip Circle")).toBeInTheDocument();

    const headings = screen.getAllByRole("heading", { level: 1 });
    expect(headings).toHaveLength(1);
    expect(headings[0]).toHaveTextContent(/Your Next Three Years Can Redefine Your Next Thirty\./i);
    expect(screen.getByText(/From Employable to Irreplaceable\./i)).toBeInTheDocument();

    const orderedSectionIds = Array.from(document.querySelectorAll("main > section[id]")).map(
      (el) => el.id,
    );
    expect(orderedSectionIds).toEqual([
      "top",
      "showcase",
      "video",
      "results",
      "relevance-gap",
      "engines",
      "differentiation",
      "methodology",
      "career-os",
      "stages",
      "faq",
    ]);
  });

  it("switches CareerOS Command Center tabs cleanly via click and keyboard arrows", () => {
    renderLanding();

    const initialTab = screen.getByRole("tab", { name: "Career direction" });
    const executionTab = screen.getByRole("tab", { name: "Weekly execution" });

    expect(initialTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Make your next move intentional.")).toBeInTheDocument();

    fireEvent.click(executionTab);
    expect(executionTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Keep your priorities moving.")).toBeInTheDocument();

    fireEvent.keyDown(executionTab, { key: "Home" });
    expect(initialTab).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Make your next move intentional.")).toBeInTheDocument();
  });

  it("expands FAQ accordion item on trigger click", () => {
    renderLanding();

    const trigger = screen.getByRole("button", {
      name: "What framework guides the Diamond journey?",
    });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByText(/LAUNCH \(getting clarity\)/i)).toBeInTheDocument();

    const careerOsTrigger = screen.getByRole("button", { name: "What is CareerOS?" });
    fireEvent.click(careerOsTrigger);
    expect(careerOsTrigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(/operating system that helps organise your goals/i),
    ).toBeInTheDocument();
  });

  it("routes all voucher CTA links to the Google Form and omits the on-page questionnaire", () => {
    window.fbq = vi.fn();
    renderLanding();

    expect(screen.queryByRole("form")).not.toBeInTheDocument();
    expect(screen.queryByLabelText(/Full name/i)).not.toBeInTheDocument();

    const ctaLinks = screen.getAllByRole("link", { name: /Claim.*Voucher/i });
    expect(ctaLinks).toHaveLength(5);

    for (const link of ctaLinks) {
      expect(link).toHaveAttribute(
        "href",
        "https://docs.google.com/forms/d/1xpFSIC1cnM5XxOViJ0EA-lRkzBFBBpmJM52GkkdHPPg/edit",
      );
      expect(link).toHaveAttribute("target", "_blank");
      expect(link).toHaveAttribute("rel", "noopener noreferrer");
    }

    fireEvent.click(ctaLinks[0]);
    expect(window.fbq).toHaveBeenCalledWith("trackCustom", "VoucherCTAClick");
  });

  it("renders only the two updated results YouTube videos with YouTube headings and no member-name badges", () => {
    window.fbq = vi.fn();
    renderLanding();

    for (const removedText of [
      "Member Testimonial",
      "Story 01",
      "Story 02",
      "Ravi",
      "Ria",
      "Arpita",
      "Syed",
    ]) {
      expect(screen.queryByText(removedText)).not.toBeInTheDocument();
    }

    const expectedVideos = [
      {
        title: "Salary Hike 103% in just 45 days | Real Success Story | Deepa Rajan",
        id: "vtE9Gr8AgKE",
      },
      {
        title: "How My Client Started Earning ₹50K/Month Passive Income in Just 3 Weeks",
        id: "ey_mO6VrDlI",
      },
    ];

    for (const video of expectedVideos) {
      expect(screen.getByRole("heading", { level: 3, name: video.title })).toBeInTheDocument();

      const trigger = screen.getByRole("button", {
        name: `Play video: ${video.title}`,
      });
      expect(trigger.querySelector("img")).toHaveAttribute(
        "src",
        `https://i.ytimg.com/vi/${video.id}/maxresdefault.jpg`,
      );

      fireEvent.click(trigger);

      const iframe = screen.getByTitle(video.title);
      expect(iframe).toHaveAttribute(
        "src",
        `https://www.youtube-nocookie.com/embed/${video.id}?autoplay=1&rel=0`,
      );
      expect(iframe).toHaveAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    }

    expect(window.fbq).toHaveBeenCalledTimes(2);
    expect(window.fbq).toHaveBeenCalledWith("trackCustom", "VideoPlay");
  });
});
