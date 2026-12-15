import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import {
  BlueChipLogo,
  BrandErrorCard,
  BrandNotFoundCard,
  FlankedEyebrow,
  FloatingHeaderShell,
  LetterTile,
  PositioningBridge,
  SectionHeader,
  cn,
  renderBrandErrorPage,
} from "../src/index";

describe("@bluechip/ui", () => {
  it("merges tailwind utility classes with conflict resolution", () => {
    expect(cn("px-4 py-2", "px-6")).toBe("py-2 px-6");
  });

  it("renders BlueChipLogo with customizable subtitle and decorative sparkle", () => {
    const { container } = render(<BlueChipLogo subtitle="Diamond Elite" />);
    expect(screen.getByText("Diamond Elite")).toBeInTheDocument();
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });

  it("renders FlankedEyebrow and decorative LetterTile", () => {
    const { container } = render(
      <>
        <FlankedEyebrow>The Framework</FlankedEyebrow>
        <LetterTile letter="A" size="lg" />
      </>,
    );
    expect(screen.getByText("The Framework")).toBeInTheDocument();
    const tile = container.querySelector(".amber-tile");
    expect(tile).toHaveAttribute("aria-hidden", "true");
    expect(tile).toHaveTextContent("A");
  });

  it("renders PositioningBridge from -> to lockup", () => {
    render(
      <PositioningBridge from="Your Positioning" toPrefix="Career" toEmphasis="OPPORTUNITIES" />,
    );
    expect(screen.getByText("Your Positioning")).toBeInTheDocument();
    expect(screen.getByText("Career")).toBeInTheDocument();
    expect(screen.getByText("OPPORTUNITIES")).toBeInTheDocument();
  });

  it("renders fallback error cards and triggers retry callback", () => {
    const onRetry = vi.fn();
    render(
      <>
        <BrandNotFoundCard />
        <BrandErrorCard onRetry={onRetry} />
      </>,
    );
    expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "This page didn't load" })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("renders emerald standalone SSR error page HTML", () => {
    const html = renderBrandErrorPage();
    expect(html).toContain("#02382C");
    expect(html).toContain("This page didn't load");
  });

  it("renders SectionHeader and FloatingHeaderShell", () => {
    render(
      <>
        <FloatingHeaderShell>
          <span>Brand</span>
        </FloatingHeaderShell>
        <SectionHeader
          eyebrow="Methodology"
          title="Build your edge"
          emphasis="faster."
          subtitle="Six structured steps."
        />
      </>,
    );
    expect(screen.getByText("Brand")).toBeInTheDocument();
    expect(screen.getByText("Methodology")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 2 })).toHaveTextContent("Build your edge faster.");
    expect(screen.getByText("Six structured steps.")).toBeInTheDocument();
  });
});
