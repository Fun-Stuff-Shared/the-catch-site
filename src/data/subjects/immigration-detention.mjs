import { computed } from "../immigration-detention-2026-10-01-supreme-court-takes-up-bond-hearings.mjs";

export const subject = {
  title: "Immigration detention",
  dek: "For three decades immigrants who entered without inspection could ask for release on bond. In July 2025 the Trump administration said the law forbids it, nine federal appeals courts have said it does not, and on October 1 the Supreme Court took the case. On December 9 it heard the administration defend deporting people under final orders to countries not their own, usually on 24 hours' notice, or with no further procedures when a country's assurances are deemed credible.",
  current: [
    { label: "Days Barbosa da Cunha spent in custody", value: String(computed.daysDetained), unit: "days", as_of: "2025-10-29", record_id: "doj-petition-26-104", source_value: String(computed.daysDetained), source_unit: "days", source_sentence: "Petitioner’s counsel has confirmed that Petitioner was released on bond as of October 29, 2025." },
  ],
};

// How the series is listed on the homepage and /events/; lower rank lists first.
export const listing = {
  title: "Immigration detention",
  topic: "Courts",
  keywords: "immigration detention bond hearing Supreme Court mandatory detention third-country deportation removal",
  description: "For three decades immigrants who entered without inspection could ask for release on bond. In July 2025 the Trump administration said the law forbids it, nine federal appeals courts have said it does not, and on October 1 the Supreme Court took the case. On December 9 it heard the administration defend deporting people under final orders to countries not their own, usually on 24 hours' notice, or with no further procedures when a country's assurances are deemed credible.",
  rank: 22,
};
