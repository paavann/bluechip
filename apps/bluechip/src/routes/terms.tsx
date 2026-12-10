import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/legal/LegalLayout";

export const Route = createFileRoute("/terms")({
  component: TermsPage,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Terms of Service — BlueChipCircle Career OS™" },
      {
        name: "description",
        content:
          "The terms and conditions that govern your use of BlueChipCircle's website, masterclasses, coaching, and digital career products.",
      },
      { property: "og:title", content: "Terms of Service — BlueChipCircle" },
      {
        property: "og:description",
        content:
          "Rules, eligibility, payment, and liability terms for using BlueChipCircle programs and website.",
      },
    ],
  }),
});

function TermsPage() {
  return (
    <LegalLayout title="Terms of Service" updated="July 9, 2026">
      <p>
        These Terms of Service ("Terms") govern your access to and use of the BlueChipCircle
        website, masterclasses, coaching programs, and digital products (collectively, the
        "Services"). By registering, purchasing, or using any part of the Services, you agree
        to these Terms.
      </p>

      <h2>1. Eligibility</h2>
      <p>
        You must be at least 18 years old and capable of forming a binding contract to use the
        Services.
      </p>

      <h2>2. Services offered</h2>
      <ul>
        <li>Free and paid live masterclasses delivered online.</li>
        <li>One-on-one and group career coaching.</li>
        <li>Digital resources such as playbooks, templates, and recordings.</li>
        <li>Community access via WhatsApp and other channels.</li>
      </ul>

      <h2>3. Registration &amp; account</h2>
      <p>
        You agree to provide accurate information at signup and keep it up to date. You are
        responsible for maintaining the confidentiality of any credentials issued to you.
      </p>

      <h2>4. Payments &amp; pricing</h2>
      <ul>
        <li>All prices are in Indian Rupees (INR) unless stated otherwise and are inclusive or exclusive of applicable taxes as indicated at checkout.</li>
        <li>Payments are processed by our payment partner (Razorpay). By purchasing, you also agree to the payment partner's terms.</li>
        <li>Access to paid content is granted only after successful payment confirmation.</li>
      </ul>

      <h2>5. Refunds</h2>
      <p>
        All purchases are final and non-refundable. Please see our{" "}
        <a href="/refund-policy">Refund Policy</a> for details.
      </p>

      <h2>6. Intellectual property</h2>
      <p>
        All content on the website and inside our programs — including videos, slides, written
        materials, frameworks, and templates — is the intellectual property of BlueChipCircle
        and is licensed to you for personal, non-commercial use only. You may not copy,
        redistribute, resell, or publicly share the materials without written permission.
      </p>

      <h2>7. Acceptable use</h2>
      <ul>
        <li>Do not share your access credentials or session links with others.</li>
        <li>Do not record, screen-capture, or redistribute our sessions.</li>
        <li>Do not use the Services for any unlawful, abusive, or harmful activity.</li>
      </ul>

      <h2>8. Disclaimers</h2>
      <p>
        Our programs provide education, frameworks, and coaching. We do not guarantee any
        specific career outcome, salary, job offer, or income. Individual results depend on
        effort, market conditions, and factors outside our control.
      </p>

      <h2>9. Limitation of liability</h2>
      <p>
        To the maximum extent permitted by law, BlueChipCircle's total liability for any claim
        arising out of the Services is limited to the amount you paid us in the 3 months
        preceding the claim.
      </p>

      <h2>10. Termination</h2>
      <p>
        We may suspend or terminate your access to the Services if you breach these Terms,
        without any refund.
      </p>

      <h2>11. Governing law</h2>
      <p>
        These Terms are governed by the laws of India. Any dispute shall be subject to the
        exclusive jurisdiction of the courts of Bengaluru, Karnataka.
      </p>

      <h2>12. Contact</h2>
      <p>
        Questions about these Terms? Email{" "}
        <a href="mailto:hello@bluechipcircle.net">hello@bluechipcircle.net</a>.
      </p>
    </LegalLayout>
  );
}
