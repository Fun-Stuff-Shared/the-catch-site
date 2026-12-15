export const subject = {
  title: "AI energy",
  dek: "How much electricity and water AI chatbots use, and what each published figure counts. On December 9, 2026, OpenAI reported that its median ChatGPT or Codex query in July 2026 used 0.33 watt-hours and 0.002 milliliters of water at the data center; the average query used 2.9 watt-hours and 0.97 milliliters, and the report itself says the median may come from a data center that does not use water for cooling.",
  current: [
    { label: "Water at the data center, average ChatGPT or Codex query", value: "0.97", unit: "mL", as_of: "2026-07-31", record_id: "openai-report-2026-12-09", source_value: "0.97", source_unit: "mL", source_sentence: "The 90th-percentile query by water consumption uses 1.0 mL and the mean query consumes 0.97 mL." },
    { label: "Electricity, average ChatGPT or Codex query", value: "2.9", unit: "Wh", as_of: "2026-07-31", record_id: "openai-report-2026-12-09", source_value: "2.9", source_unit: "Wh", source_sentence: "The mean query uses 2.9 Wh, of which 2.5 Wh is IT energy." },
  ],
};

// How the series is listed on the homepage and /events/; lower rank lists first.
export const listing = {
  title: "AI energy",
  topic: "Technology",
  keywords: "AI energy water electricity ChatGPT OpenAI Codex per query median average data center Google Gemini Mistral emissions",
  description: "What AI companies' per-query energy and water figures count, starting with OpenAI's December 9, 2026 report on ChatGPT and Codex.",
  rank: 8,
};
