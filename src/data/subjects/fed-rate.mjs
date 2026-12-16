export const subject = {
  current: [
    { label: "current target range", value: "4.00–4.25", unit: "%", as_of: "2026-12-10", record_id: "fomc-statement-2026-12-09", source_value: "4 to 4-1/4", source_sentence: "The Committee decided to raise the target range for the federal funds rate by 1/4 percentage point to 4 to 4-1/4 percent, in support of the Federal Reserve's dual mandate." },
    { label: "latest vote, December 9", value: "12–0", unit: "", as_of: "2026-12-09", record_id: "fomc-statement-2026-12-09", source_value: "12-0", source_sentence: "The Federal Open Market Committee approved the following statement for release by a 12-0 vote:" },
    { label: "wholesale prices, 12 months to November", value: "5.7", unit: "%", as_of: "2026-12-15", record_id: "bls-ppi-2026-11", source_value: "5.7 percent", source_sentence: "On an unadjusted basis, the index for final demand increased 5.7 percent for the 12 months ended in November." },
  ],
};

// How the series is listed on the homepage and /events/; lower rank lists first.
export const listing = {
  title: "The federal funds rate",
  topic: "Economy",
  keywords: "Fed FOMC interest rates monetary policy",
  description: "The Federal Reserve’s decisions, the debate behind them, and what happens next.",
  rank: 3,
};
