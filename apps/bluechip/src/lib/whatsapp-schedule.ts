// WhatsApp group link rotation (all times IST).
// Each link becomes active at its scheduled IST time.

const IST_OFFSET_MS = 330 * 60_000;

interface WhatsAppWindow {
  startUtcMs: number;
  url: string;
}

function istStart(year: number, monthIndex: number, day: number): number {
  // 3:00 PM IST wall-clock -> real UTC ms
  return Date.UTC(year, monthIndex, day, 15, 0, 0) - IST_OFFSET_MS;
}

function istStartAt(year: number, monthIndex: number, day: number, hour: number, minute: number): number {
  // Arbitrary IST wall-clock time -> real UTC ms
  return Date.UTC(year, monthIndex, day, hour, minute, 0) - IST_OFFSET_MS;
}

const SCHEDULE: WhatsAppWindow[] = [
  { startUtcMs: istStart(2026, 7, 27), url: "https://chat.whatsapp.com/Ebm0hMZd2m06CBcPZtK7OK" },
  { startUtcMs: istStart(2026, 8, 3), url: "https://chat.whatsapp.com/JHjIg1Ee7zuDRnmF7jlEHk" },
  { startUtcMs: istStart(2026, 8, 10), url: "https://chat.whatsapp.com/DqtUogcRx0D84WNfx7lY2S" },
  // This week only: the group flip planned for Mon 14 Sep moves to Sun 13 Sep, ~10:00 AM IST.
  { startUtcMs: istStartAt(2026, 8, 13, 10, 0), url: "https://chat.whatsapp.com/JZwWA5SwlaxH9pz86JKTYX" },
  { startUtcMs: istStart(2026, 8, 24), url: "https://chat.whatsapp.com/G1p67OqlLd8Ie8Aes9R5pM" },
  // Thu 1 Oct 2026, 3:00 PM IST
  { startUtcMs: istStartAt(2026, 9, 1, 15, 0), url: "https://chat.whatsapp.com/GwC8VNoCuGp9XYGI4Xo3lV" },
  // Thu 8 Oct 2026, 5:00 PM IST — live now.
  { startUtcMs: istStartAt(2026, 9, 8, 17, 0), url: "https://chat.whatsapp.com/Iz6KnC0ZmvtI9dRscVn3bH" },
  // Tue 13 Oct 2026, 10:00 AM IST — live now.
  { startUtcMs: istStartAt(2026, 9, 13, 10, 0), url: "https://chat.whatsapp.com/HZPJERLOAa4LLDlEa2oRmS" },
  // Thu 22 Oct 2026, 9:15 PM IST — live now.
  { startUtcMs: istStartAt(2026, 9, 22, 21, 15), url: "https://chat.whatsapp.com/CgyiIsp2eUsB1csu5owXn5" },
  // Thu 29 Oct 2026, 3:00 PM IST — flips with the masterclass date.
  { startUtcMs: istStartAt(2026, 9, 29, 15, 0), url: "https://chat.whatsapp.com/JS89UzOYSbz1VINATuNkGi" },
  // Thu 5 Nov 2026, 7:15 PM IST — live now, for the Thu 12 Nov session.
  { startUtcMs: istStartAt(2026, 10, 5, 19, 15), url: "https://chat.whatsapp.com/GT3wetsOCGs5s6GTfcbefQ" },
  // Thu 12 Nov 2026, 3:05 PM IST — new group for the current session.
  { startUtcMs: istStartAt(2026, 10, 12, 15, 5), url: "https://chat.whatsapp.com/Dkwt7xROGO30yn1f9JAchz" },
  // Thu 19 Nov 2026, 3:05 PM IST — new group for the current session.
  { startUtcMs: istStartAt(2026, 10, 19, 15, 5), url: "https://chat.whatsapp.com/FrhFrxigOZ20yKGTuuFgXZ" },
  // Thu 26 Nov 2026, 3:05 PM IST — new group for the current session.
  { startUtcMs: istStartAt(2026, 10, 26, 15, 5), url: "https://chat.whatsapp.com/B7LtghM6Gc36X39mu1lwNH" },
  // Thu 3 Dec 2026, 3:05 PM IST — new group for the current session.
  { startUtcMs: istStartAt(2026, 11, 3, 15, 5), url: "https://chat.whatsapp.com/GnbFxhtIGFDFsZFfUVR6VP" },
];

// Fallback used before the first window starts.
const DEFAULT_URL = "https://chat.whatsapp.com/C1YrFPBK4uMHnIqEJj0Xf4";

export function getWhatsAppUrl(nowMs: number = Date.now()): string {
  let url = DEFAULT_URL;
  for (const window of SCHEDULE) {
    if (nowMs >= window.startUtcMs) url = window.url;
  }
  return url;
}
