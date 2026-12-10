export const PIXEL_ID = "1669038660930497";
export const CONSENT_REGIONS = new Set(["AT","BE","BG","HR","CY","CZ","DK","EE","FI","FR","DE","GR","HU","IE","IT","LV","LT","LU","MT","NL","PL","PT","RO","SK","SI","ES","SE","IS","LI","NO","GB","CH"]);
export function requiresConsent(country: string | undefined) {
  return !country || !/^[A-Z]{2}$/.test(country) || country === "XX" || country === "T1" || CONSENT_REGIONS.has(country);
}
