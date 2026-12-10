import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/legal/LegalLayout";

export const Route = createFileRoute("/privacy-policy")({
  component: PrivacyPolicyPage,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Privacy Policy — BlueChipCircle Career OS™" },
      {
        name: "description",
        content:
          "How BlueChipCircle collects, uses, stores, and protects your personal information across our masterclass, coaching, and career OS services.",
      },
      { property: "og:title", content: "Privacy Policy — BlueChipCircle" },
      {
        property: "og:description",
        content:
          "Our commitment to protecting your personal data, payment details, and communications on BlueChipCircle.",
      },
    ],
  }),
});

function PrivacyPolicyPage() {
  return (
    <LegalLayout title="Privacy Policy" updated="October 14, 2026">
      <p>
        BlueChipCircle ("we", "us", or "our") respects your privacy and is committed to
        protecting the personal information you share with us. This policy explains what we
        collect, how we use it, and the choices you have.
      </p>

      <h2>1. Information we collect</h2>
      <ul>
        <li><strong>Contact details:</strong> name, email address, phone / WhatsApp number.</li>
        <li><strong>Professional details:</strong> current role, experience level, career goals — provided voluntarily during registration or coaching intake.</li>
        <li><strong>Payment metadata:</strong> transaction ID, amount, and status returned by our payment processor (Razorpay). We do not store your full card number, CVV, or bank credentials.</li>
        <li><strong>Usage data:</strong> pages visited, referral source, device and browser information, collected via cookies and standard analytics tools (including Meta Pixel).</li>
      </ul>

      <h2>2. How we use your information</h2>
      <ul>
        <li>To register you for masterclasses and deliver session access links.</li>
        <li>To send transactional updates via email and WhatsApp about programs you signed up for.</li>
        <li>To provide coaching, support, and respond to your queries.</li>
        <li>To process payments and issue invoices.</li>
        <li>To improve our website, content, and offers, and to measure marketing performance.</li>
      </ul>

      <h2>3. Third-party service providers</h2>
      <p>We share limited data with trusted providers strictly to deliver the service:</p>
      <ul>
        <li><strong>Razorpay</strong> — payment processing.</li>
        <li><strong>WhatsApp / Meta</strong> — community delivery and communications.</li>
        <li><strong>Email service providers</strong> — transactional and marketing email.</li>
        <li><strong>Meta Pixel and Conversions API</strong> — browser and server reporting of page visits and masterclass confirmation-page events for advertising measurement and optimization. Meta receives page addresses without query parameters from server reporting, event times, IP addresses and browser information. We do not send email addresses or phone numbers through this integration.</li>
      </ul>

      <h2>4. Cookies</h2>
      <p>
        We use cookies and similar technologies to remember preferences, measure traffic, and
        support marketing. You can disable cookies in your browser; some features may not work
        as intended.
      </p>
      <p>
        Our advertising campaigns target India, where advertising consent banners are not
        required, so ordinary advertising measurement is enabled there. In regions that
        legally require advertising consent — or when your region cannot be determined —
        Meta tracking remains off entirely. Global Privacy Control is honored everywhere,
        and you can also disable cookies in your browser.
      </p>
      <p>
        Browser and server events share an event identifier to prevent double counting.
      </p>

      <h2>5. Data retention</h2>
      <p>
        We retain your information for as long as your account or communication relationship is
        active, and thereafter only as required for legal, tax, or accounting obligations.
      </p>

      <h2>6. Your rights</h2>
      <ul>
        <li>Request a copy of the data we hold about you.</li>
        <li>Ask us to correct or delete your information.</li>
        <li>Unsubscribe from marketing at any time using the link in our emails.</li>
      </ul>

      <h2>7. Security</h2>
      <p>
        We use industry-standard measures to protect your data. No system is 100% secure, but we
        continually work to safeguard your information.
      </p>

      <h2>8. Children</h2>
      <p>Our services are intended for professionals aged 18 and above.</p>

      <h2>9. Changes to this policy</h2>
      <p>
        We may update this policy from time to time. Material changes will be communicated on
        this page with an updated date.
      </p>

      <h2>10. Contact</h2>
      <p>
        For any privacy-related request, write to us at{" "}
        <a href="mailto:hello@bluechipcircle.net">hello@bluechipcircle.net</a>.
      </p>
    </LegalLayout>
  );
}
