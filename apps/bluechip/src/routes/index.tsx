import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/landing/Navbar";
import { Hero } from "@/components/landing/Hero";
import { Problem } from "@/components/landing/Problem";
import { System } from "@/components/landing/System";
import { WhyDifferent } from "@/components/landing/WhyDifferent";
import { BlueChipSystem } from "@/components/landing/BlueChipSystem";

import { Results } from "@/components/landing/Results";
import { Coach } from "@/components/landing/Coach";
import { Masterclass } from "@/components/landing/Masterclass";
import { Testimonials } from "@/components/landing/Testimonials";
import { FAQ } from "@/components/landing/FAQ";
import { FinalCta } from "@/components/landing/FinalCta";
import { Footer } from "@/components/landing/Footer";
import { RegistrationProvider } from "@/components/RegistrationProvider";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { title: "Free Career Masterclass for Senior Professionals in India | BlueChip Career OS™ by Deepa Rajan" },
      {
        name: "description",
        content:
          "Join the free live masterclass and learn the AI-powered career system used by 12,000+ senior professionals to land ₹50L+ roles — without applying to job boards.",
      },
      { property: "og:title", content: "Get Recruited for ₹50L+ Roles in India — Free Live Masterclass | BlueChip Career OS™" },
      {
        property: "og:description",
        content:
          "Free 90-minute live masterclass with Deepa Rajan — 20+ years recruiter insider. Learn the AI career system used by 12,000+ senior professionals to land ₹50L+ roles in India without applying to job boards.",
      },
      { property: "og:url", content: "https://bluechipcircle.net/" },
    ],
    links: [
      { rel: "canonical", href: "https://bluechipcircle.net/" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Person",
          name: "Deepa Rajan",
          jobTitle: "Career Coach & Founder",
          worksFor: { "@type": "Organization", name: "BlueChip Career OS" },
          url: "https://bluechipcircle.net",
          sameAs: [
            "https://linkedin.com/in/deeparajan369",
            "https://instagram.com/deepa.bluechipcareer",
          ],
          description:
            "20+ year corporate recruiter and career coach helping senior professionals in India land ₹50L+ roles through AI-powered career strategy.",
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Event",
          name: "BlueChip Career Reset Masterclass — Free Live Webinar",
          description:
            "Free 90-minute live masterclass by Deepa Rajan for senior professionals in India targeting ₹50L+ roles. Covers recruiter psychology, LinkedIn authority, and salary negotiation.",
          eventStatus: "https://schema.org/EventScheduled",
          eventAttendanceMode: "https://schema.org/OnlineEventAttendanceMode",
          organizer: {
            "@type": "Person",
            name: "Deepa Rajan",
            url: "https://bluechipcircle.net",
          },
          offers: {
            "@type": "Offer",
            price: "0",
            priceCurrency: "INR",
            availability: "https://schema.org/LimitedAvailability",
            url: "https://bluechipcircle.net",
          },
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: [
            {
              "@type": "Question",
              name: "Who is this career masterclass designed for?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Mid-to-senior professionals in India with 8–20 years of experience targeting ₹30L to ₹2Cr roles.",
              },
            },
            {
              "@type": "Question",
              name: "Is career coaching worth it for experienced professionals in India?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes — the BlueChip system is designed specifically for professionals with 8+ years of experience who need strategic visibility and recruiter positioning, not just resume help.",
              },
            },
            {
              "@type": "Question",
              name: "How do I negotiate a higher salary in India?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Understand the recruiter's budget band, time your ask correctly, and anchor with market data. BlueChip members have added ₹15L–50L to their offers using Deepa's live negotiation script.",
              },
            },
            {
              "@type": "Question",
              name: "Can I get a job without applying on job boards in India?",
              acceptedAnswer: {
                "@type": "Answer",
                text: "Yes — over 70% of senior roles in India are filled through referrals and recruiter networks before being posted publicly.",
              },
            },
          ],
        }),
      },
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Course",
          name: "BlueChip Career Reset Masterclass",
          description:
            "AI-powered career coaching masterclass for senior professionals in India targeting ₹50L+ roles",
          provider: { "@type": "Person", name: "Deepa Rajan" },
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: "4.9",
            reviewCount: "2847",
            bestRating: "5",
          },
        }),
      },
    ],
  }),
});

function Index() {
  return (
    <RegistrationProvider>
    <main id="main-content" className="relative min-h-screen overflow-x-hidden">
      <Navbar />
      <Hero />
      <Problem />
      <WhyDifferent />
      <BlueChipSystem />
      <System />
      <Coach />
      <Masterclass />
      <Results />
      <Testimonials />
      <FAQ />
      <FinalCta />
      <Footer />
    </main>
    </RegistrationProvider>
  );
}
