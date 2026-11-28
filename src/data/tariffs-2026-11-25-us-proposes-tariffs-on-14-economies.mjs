// Every rate is printed on an admitted record, named by the claim it cites.
// Before: cbp-tariff-overview-2026-02-10 and eo-14326-annex-2025-07-31. Today: ustr-forced-labor-action-2026-07-28.
// Proposed and alternative: each economy's ustr-notice-* record.
export const rates = [
  { economy: "China", before: "20", today: "12.5", proposed: "20 outside the annexes", alt: "would consider up to 40 if talks fail", beforeC: "before-china-india-replacement", rateC: "china-20", altC: "china-40" },
  { economy: "European Union", before: "15 all-in", today: "10 all-in", proposed: "15 all-in", alt: "would consider up to 20 if talks fail", beforeC: "before-china-india-replacement", rateC: "eu-rate", altC: "eu-rate" },
  { economy: "Japan", before: "15 all-in", today: "12.5 all-in", proposed: "15 all-in", alt: "would consider up to 20 if talks fail", beforeC: "before-china-india-replacement", rateC: "japan-rate", altC: "japan-rate" },
  { economy: "South Korea", before: "15 all-in", today: "12.5 all-in", proposed: "15 all-in", alt: "would consider up to 25 if talks fail", beforeC: "before-china-india-replacement", rateC: "korea-rate", altC: "korea-rate" },
  { economy: "Switzerland", before: "15 all-in", today: "12.5 all-in", proposed: "15 all-in", alt: "would consider up to 20 if talks fail", beforeC: "before-china-india-replacement", rateC: "switzerland-rate", altC: "switzerland-rate" },
  { economy: "Taiwan", before: "20*", today: "10 all-in", proposed: "15 all-in", alt: "would consider up to 25 if talks fail", beforeC: "before-annex-i", rateC: "taiwan-rate", altC: "taiwan-rate" },
  { economy: "India", before: "25", today: "10", proposed: "25", alt: "would consider 17 with a deal", beforeC: "before-china-india-replacement", rateC: "india-rate", altC: "india-rate" },
  { economy: "Vietnam", before: "20", today: "12.5", proposed: "35", alt: "would consider 20 with a deal", beforeC: "before-annex-i", rateC: "vietnam-rate", altC: "vietnam-rate", higher: true },
  { economy: "Singapore", before: "10", today: "12.5", proposed: "20", alt: "would consider 10 with a deal", beforeC: "before-annex-i", rateC: "singapore-rate", altC: "singapore-rate", higher: true },
  { economy: "Indonesia", before: "19", today: "10", proposed: "18", alt: "would consider up to 25 if talks fail", beforeC: "before-annex-i", rateC: "indonesia-rate", altC: "indonesia-rate" },
  { economy: "Malaysia", before: "19", today: "10", proposed: "18", alt: "would consider up to 25 if talks fail", beforeC: "before-annex-i", rateC: "malaysia-rate", altC: "malaysia-rate" },
  { economy: "Thailand", before: "19", today: "12.5", proposed: "18", alt: "would consider up to 25 if talks fail", beforeC: "before-annex-i", rateC: "thailand-rate", altC: "thailand-rate" },
  { economy: "Cambodia", before: "19", today: "10", proposed: "18", alt: "would consider up to 25 if talks fail", beforeC: "before-annex-i", rateC: "cambodia-rate", altC: "cambodia-rate" },
  { economy: "Bangladesh", before: "20*", today: "10", proposed: "18", alt: "would consider up to 20 if talks fail", beforeC: "before-annex-i", rateC: "bangladesh-rate", altC: "bangladesh-rate" },
];

export const timeline = [
  { date: "July 31, 2025", title: "A Trump order sets tariff rates country by country under an emergency-powers law, IEEPA.", cites: [{ c: "before-annex-i" }] },
  { date: "Feb. 20, 2026", title: "The Supreme Court rules that IEEPA does not let the president impose tariffs.", cites: [{ c: "scotus-ruling" }] },
  { date: "Feb. 24, 2026", title: "A temporary 10 percent surcharge on imports starts under Section 122, for 150 days.", cites: [{ c: "section-122" }] },
  { date: "March 11, 2026", title: "USTR opens excess-capacity investigations of 16 economies.", cites: [{ c: "opened-march-11" }] },
  { date: "July 24, 2026", title: "Forced-labor tariffs of 10 or 12.5 percent take effect.", cites: [{ c: "now-forced-labor" }] },
  { date: "Nov. 25, 2026", title: "USTR finds against 14 of the 16 and proposes tariffs.", cites: [{ c: "ustr-determined-14" }], current: true },
];

export const event = {
  slug: "tariffs/2026-11-25-us-proposes-tariffs-on-14-economies",
  title: "US proposes tariffs that would restore most 2025 rates on China, EU and 12 others",
  dek: "None of the tariffs is in effect, and hearings start Jan. 25. Only Vietnam and Singapore would pay more than before the Supreme Court struck down the 2025 tariffs in February, and USTR says it would consider their 2025 rates if they reach trade deals.",
  name: "USTR's proposed excess-capacity tariffs",
  date: "2026-11-25",
  updated: "2026-11-28",
};
