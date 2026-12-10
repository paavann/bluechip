import { describe, expect, test } from "bun:test";
import { getWhatsAppUrl } from "../src/lib/whatsapp-schedule";

describe("whatsapp link flips at 3 PM IST on session day", () => {
  test("before 3 PM IST on Thu 29 Oct shows the previous group", () => {
    expect(getWhatsAppUrl(Date.parse("2026-10-29T14:59:59.999+05:30")))
      .toBe("https://chat.whatsapp.com/CgyiIsp2eUsB1csu5owXn5");
  });
  test("at 3 PM IST on Thu 29 Oct switches to the new group", () => {
    expect(getWhatsAppUrl(Date.parse("2026-10-29T15:00:00+05:30")))
      .toBe("https://chat.whatsapp.com/JS89UzOYSbz1VINATuNkGi");
  });
  test("link stays on the new group through the next session", () => {
    expect(getWhatsAppUrl(Date.parse("2026-11-02T18:00:00+05:30")))
      .toBe("https://chat.whatsapp.com/JS89UzOYSbz1VINATuNkGi");
  });

  test("before 3:05 PM IST on Thu 12 Nov keeps the previous group", () => {
    expect(getWhatsAppUrl(Date.parse("2026-11-12T15:04:59.999+05:30")))
      .toBe("https://chat.whatsapp.com/GT3wetsOCGs5s6GTfcbefQ");
  });
  test("at 3:05 PM IST on Thu 12 Nov switches to the requested group", () => {
    expect(getWhatsAppUrl(Date.parse("2026-11-12T15:05:00+05:30")))
      .toBe("https://chat.whatsapp.com/Dkwt7xROGO30yn1f9JAchz");
  });
  test("before 3:05 PM IST on Thu 19 Nov keeps the previous group", () => {
    expect(getWhatsAppUrl(Date.parse("2026-11-19T15:04:59.999+05:30")))
      .toBe("https://chat.whatsapp.com/Dkwt7xROGO30yn1f9JAchz");
  });
  test("at 3:05 PM IST on Thu 19 Nov switches to the requested group", () => {
    expect(getWhatsAppUrl(Date.parse("2026-11-19T15:05:00+05:30")))
      .toBe("https://chat.whatsapp.com/FrhFrxigOZ20yKGTuuFgXZ");
  });

  test("before 3:05 PM IST on Thu 26 Nov keeps the previous group", () => {
    expect(getWhatsAppUrl(Date.parse("2026-11-26T15:04:59.999+05:30")))
      .toBe("https://chat.whatsapp.com/FrhFrxigOZ20yKGTuuFgXZ");
  });
  test("at 3:05 PM IST on Thu 26 Nov switches to the requested group", () => {
    expect(getWhatsAppUrl(Date.parse("2026-11-26T15:05:00+05:30")))
      .toBe("https://chat.whatsapp.com/B7LtghM6Gc36X39mu1lwNH");
  });

  test("before 3:05 PM IST on Thu 3 Dec keeps the previous group", () => {
    expect(getWhatsAppUrl(Date.parse("2026-12-03T15:04:59.999+05:30")))
      .toBe("https://chat.whatsapp.com/B7LtghM6Gc36X39mu1lwNH");
  });
  test("at 3:05 PM IST on Thu 3 Dec switches to the requested group", () => {
    expect(getWhatsAppUrl(Date.parse("2026-12-03T15:05:00+05:30")))
      .toBe("https://chat.whatsapp.com/GnbFxhtIGFDFsZFfUVR6VP");
  });
});
