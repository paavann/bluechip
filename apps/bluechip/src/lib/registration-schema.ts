import { z } from "zod";

export const registrationEligibilityQuestion = {
  name: "workStatus",
  label: "What describes you best?",
  options: ["Currently Working", "Currently Not Working - Looking for a Job"],
} as const;

export function isEligibleForRegistration(status: string) {
  return status === registrationEligibilityQuestion.options[0];
}

export const registrationQuestions = [
  { name: "currentLevel", label: "What's your current level", options: ["Individual Contributor / Specialist", "Team Lead / Manager", "Senior Manager / AVP", "Director / VP & above"] },
  { name: "experience", label: "Years of professional experience", options: ["Under 5 years", "5–10 years", "10–15 years", "15+ years"] },
  { name: "compensation", label: "Current annual compensation range", options: ["Under ₹15L", "₹15–30L", "₹30–50L", "₹50L+"] },
  { name: "motivation", label: "What's pulling you toward this right now", options: ["I want to move faster into my next role", "I'm invisible to recruiters and want more inbound", "I want to negotiate a much bigger package", "I'm exploring, not urgent yet"] },
  { name: "timeline", label: "How soon are you looking to make a move", options: ["Actively interviewing now", "Within 3 months", "3–6 months out", "Just researching"] },
] as const;

export const registrationSchema = z.object({
  name: z.string().trim().min(1, "Enter your name").max(100),
  email: z.string().trim().email("Enter a valid email address").max(255).transform(value => value.toLowerCase()),
  phone: z.string().trim().max(30).regex(/^[+\d\s()-]+$/, "Enter a valid phone number").transform(value => {
    const digits = value.replace(/[\s()-]/g, "");
    return /^[6-9]\d{9}$/.test(digits) ? `+91${digits}` : digits;
  }).refine(value => /^\+[1-9]\d{7,14}$/.test(value), "Include your country code, for example +91"),
  currentLevel: z.enum(registrationQuestions[0].options),
  experience: z.enum(registrationQuestions[1].options),
  compensation: z.enum(registrationQuestions[2].options),
  motivation: z.enum(registrationQuestions[3].options),
  timeline: z.enum(registrationQuestions[4].options),
  submissionId: z.string().uuid(),
  website: z.string().max(0),
  attribution: z.object({
    utm_source: z.string().max(300).optional(), utm_medium: z.string().max(300).optional(),
    utm_campaign: z.string().max(300).optional(), utm_term: z.string().max(300).optional(),
    utm_content: z.string().max(300).optional(), fbclid: z.string().max(500).optional(),
  }).strict(),
}).strict();