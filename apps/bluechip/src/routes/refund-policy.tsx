import { createFileRoute } from "@tanstack/react-router";
import { LegalLayout } from "@/components/legal/LegalLayout";

export const Route = createFileRoute("/refund-policy")({
  component: RefundPolicyPage,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Refund & Cancellation Policy — BlueChipCircle Career OS™" },
      {
        name: "description",
        content:
          "BlueChipCircle operates a strict no-refund policy for all digital masterclasses, coaching programs, and digital products.",
      },
      { property: "og:title", content: "Refund & Cancellation Policy — BlueChipCircle" },
      {
        property: "og:description",
        content:
          "All purchases on BlueChipCircle are final and non-refundable. Read the full cancellation policy.",
      },
    ],
  }),
});

function RefundPolicyPage() {
  return (
    <LegalLayout title="Refund & Cancellation Policy" updated="July 9, 2026">
      <p>
        This policy applies to all purchases made on BlueChipCircle, including masterclasses,
        coaching packages, memberships, and digital products.
      </p>

      <h2>1. No refunds</h2>
      <p>
        <strong>All sales are final.</strong> Because our products are digital — instantly
        accessible content, live sessions, recordings, templates, and personal coaching time —
        we do not offer refunds, partial refunds, or credit notes once a purchase is completed,
        regardless of whether you consume the content, attend the sessions, or use the
        coaching hours.
      </p>

      <h2>2. Cancellations</h2>
      <ul>
        <li>You may stop using the Services at any time.</li>
        <li>Cancellation of access does not entitle you to any refund of amounts already paid.</li>
        <li>For subscription-based programs (if any), you may cancel future renewals before the next billing date; charges already incurred are not refundable.</li>
      </ul>

      <h2>3. Rescheduling coaching sessions</h2>
      <p>
        Paid one-on-one coaching sessions may be rescheduled up to 24 hours before the
        scheduled time, subject to availability. Sessions missed without notice are treated as
        delivered and are not eligible for rescheduling or refund.
      </p>

      <h2>4. Duplicate or failed payments</h2>
      <p>
        If you were charged twice for the same purchase, or a payment was captured but access
        was not granted, write to us within 7 days with your transaction ID and we will
        investigate with our payment partner and reverse duplicate charges where verified.
      </p>

      <h2>5. Chargebacks</h2>
      <p>
        Please contact us first before initiating a chargeback. Fraudulent chargebacks may
        result in permanent termination of access and legal action.
      </p>

      <h2>6. Contact for billing</h2>
      <p>
        For any billing question, email{" "}
        <a href="mailto:hello@bluechipcircle.net">hello@bluechipcircle.net</a> with your
        transaction ID and registered email.
      </p>
    </LegalLayout>
  );
}
