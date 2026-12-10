import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/legal/LegalLayout";

export const Route = createFileRoute("/shipping-policy")({
  component: ShippingPolicyPage,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Shipping & Delivery Policy — BlueChipCircle Career OS™" },
      {
        name: "description",
        content:
          "BlueChipCircle sells 100% digital products. Learn how masterclass access, coaching sessions, and digital resources are delivered.",
      },
      { property: "og:title", content: "Shipping & Delivery Policy — BlueChipCircle" },
      {
        property: "og:description",
        content:
          "How digital access to masterclasses, coaching, and resources is delivered on BlueChipCircle.",
      },
    ],
  }),
});

function ShippingPolicyPage() {
  return (
    <LegalLayout title="Shipping & Delivery Policy" updated="July 9, 2026">
      <h2>1. Digital-only products</h2>
      <p>
        BlueChipCircle sells only digital products and services — masterclasses, live coaching
        sessions, recordings, playbooks, templates, and community access. <strong>Nothing is
        shipped physically.</strong> There are no shipping fees.
      </p>

      <h2>2. Delivery of access</h2>
      <ul>
        <li><strong>Masterclass registrations:</strong> confirmation and session join link are delivered by email and WhatsApp immediately after successful signup. A reminder is sent before the live session.</li>
        <li><strong>Coaching packages:</strong> a scheduling link and welcome email are sent within 24 hours of purchase.</li>
        <li><strong>Digital downloads / templates:</strong> delivered on the thank-you page and via email immediately after payment confirmation.</li>
        <li><strong>Community access:</strong> WhatsApp / community invitation is shared on the thank-you page and via email.</li>
      </ul>

      <h2>3. Delivery timelines</h2>
      <p>
        Digital delivery is instant in most cases. If you do not receive access within{" "}
        <strong>24 hours</strong> of a successful payment, please check your spam folder and
        then contact us.
      </p>

      <h2>4. Non-delivery support</h2>
      <p>
        For any delivery issue, email{" "}
        <a href="mailto:hello@bluechipcircle.net">hello@bluechipcircle.net</a> with your name,
        registered email, and transaction ID. We resolve delivery issues within 1–2 business
        days.
      </p>

      <h2>5. International customers</h2>
      <p>
        Because everything is digital, our programs are accessible worldwide. All sessions run
        on India Standard Time (IST); please plan accordingly.
      </p>
    </LegalLayout>
  );
}
