import { fireEvent, render, screen, within } from "@testing-library/react";
import { domAnimation, LazyMotion } from "framer-motion";
import { describe, expect, it, vi } from "vitest";
import { DiamondLanding } from "@/components/diamond-landing";

function renderLanding() {
  return render(
    <LazyMotion features={domAnimation} strict>
      <DiamondLanding />
    </LazyMotion>,
  );
}

describe("DiamondLanding", () => {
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
    expect(headings[0]).toHaveTextContent(/How to Become Irreplaceable in the Evolving Market/i);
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

    const trigger = screen.getByRole("button", { name: "What is CareerOS?" });
    expect(trigger).toHaveAttribute("aria-expanded", "false");

    fireEvent.click(trigger);
    expect(trigger).toHaveAttribute("aria-expanded", "true");
    expect(
      screen.getByText(/operating system that helps organise your goals/i),
    ).toBeInTheDocument();
  });

  it("validates VoucherForm fields cleanly and shows confirmation state on submit", async () => {
    window.fbq = vi.fn();
    renderLanding();

    const form = screen.getByRole("form", {
      name: /Ready to build your next career \+ income chapter faster\?/i,
    });
    const submitButton = within(form).getByRole("button", {
      name: /CLAIM YOUR DIAMOND VOUCHER/i,
    });
    fireEvent.click(submitButton);

    expect(within(form).getByText("Enter your full name.")).toBeInTheDocument();
    expect(within(form).getByLabelText(/Full name/i)).toHaveAttribute("aria-invalid", "true");

    fireEvent.change(within(form).getByLabelText(/Full name/i), {
      target: { value: "Aarav Mehta" },
    });
    fireEvent.change(within(form).getByLabelText(/^Email/i), {
      target: { value: "aarav@example.com" },
    });
    fireEvent.change(within(form).getByLabelText(/WhatsApp number/i), {
      target: { value: "+91 9876543210" },
    });
    fireEvent.change(within(form).getByLabelText(/number one career or income outcome/i), {
      target: { value: "VP Product offer within 6 months" },
    });
    fireEvent.change(within(form).getByLabelText(/Which stage are you in right now/i), {
      target: { value: "SCALE" },
    });
    fireEvent.change(within(form).getByLabelText(/biggest obstacle stopping you/i), {
      target: { value: "Career stagnation" },
    });
    fireEvent.change(within(form).getByLabelText(/What have you already tried/i), {
      target: { value: "Executive resume rewrite and LinkedIn networking" },
    });
    fireEvent.change(within(form).getByLabelText(/How committed are you/i), {
      target: { value: "Fully committed" },
    });
    fireEvent.change(within(form).getByLabelText(/Why do you believe Diamond/i), {
      target: { value: "Need structured accountability and AI leverage" },
    });
    fireEvent.click(within(form).getByLabelText(/agree to receive Showcase details/i));

    fireEvent.click(submitButton);

    expect(await screen.findByText("Your voucher request is in.")).toBeInTheDocument();
    expect(window.fbq).toHaveBeenCalledWith("track", "Lead");
  });
});
