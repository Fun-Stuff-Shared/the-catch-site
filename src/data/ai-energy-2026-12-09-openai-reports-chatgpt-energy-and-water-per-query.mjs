// Every number here is printed on an admitted record or divided from two of them.
// OpenAI's Table 1 and blog: openai-report-2026-12-09, openai-blog-2026-12-09.
// The comparison rows: altman-gentle-singularity-2025-06-10, google-blog-2025-08-21, google-paper-2025-08,
// mistral-lca-2025-07-22, microsoft-joule-2026, epoch-2025-02-07, jegham-2025, li-thirsty-2025.

const per = {
  energy: { median: 0.33, mean: 2.9, unit: "Wh" },
  onsite: { median: 0.002, mean: 0.97, unit: "mL" },
  grid: { median: 0.91, mean: 11, unit: "mL" },
  co2: { median: 0.15, mean: 1.5, unit: "g" },
};

const ratio = (k) => per[k].mean / per[k].median;
if (Math.round(ratio("onsite")) !== 485) throw new Error("onsite ratio drifted");

export const n = {
  medianWh: per.energy.median,
  meanWh: per.energy.mean,
  medianMl: per.onsite.median,
  meanMl: per.onsite.mean,
  waterRatio: Math.round(ratio("onsite")),
  energyRatio: "almost nine",
  pretrainWh: 2.43,
  bottleMedian: "250,000",
  bottleP90: "500",
};

// Median against average, from OpenAI's Table 1.
export const pair = [
  { what: "Electricity", median: `${per.energy.median} Wh`, mean: `${per.energy.mean} Wh`, c: ["median-energy", "mean-energy"] },
  { what: "Water at the data center", median: `${per.onsite.median} mL`, mean: `${per.onsite.mean} mL`, c: ["median-water", "mean-water"] },
  { what: "Water at power plants (U.S. sites)", median: `${per.grid.median} mL`, mean: `${per.grid.mean} mL`, c: ["indirect-water"] },
  { what: "Emissions, CO2-equivalent (U.S. sites)", median: `${per.co2.median} g`, mean: `${per.co2.mean} g`, c: ["emissions"] },
];

// The per-query figures side by side: what each counts, what it leaves out, who checked it.
export const compare = [
  {
    who: "OpenAI", when: "Dec. 2026",
    figure: "0.33 Wh and 0.002 mL (median); 2.9 Wh and 0.97 mL (average)", figureC: ["median-energy", "median-water", "mean-energy", "mean-water"],
    counts: "ChatGPT and Codex queries (not the API), including images and audio, July 2026, allocated from site totals; servers, cooling, idle machines; power-plant water and emissions for U.S. sites", countsC: ["sample", "multimodal", "allocation", "excl-api", "boundary", "expansive", "indirect-water", "emissions"],
    leaves: "Training, making the chips and buildings; no total", leavesC: ["excl-training", "excl-embodied", "no-total", "openai-published"],
    checked: "Watershed's head of science reviewed the method; no access to data", checkedC: ["review-scope"],
  },
  {
    who: "Sam Altman, OpenAI", when: "June 2025",
    figure: "0.34 Wh and 0.000085 gallons, about 0.32 mL (the \"average query\")", figureC: ["altman"],
    counts: "Not stated", countsC: ["altman"],
    leaves: "Not stated", leavesC: ["altman"],
    checked: "No method published", checkedC: ["altman"],
  },
  {
    who: "Google", when: "Aug. 2025",
    figure: "0.24 Wh, 0.26 mL, 0.03 g (median)", figureC: ["google-figures"],
    counts: "Gemini Apps text prompts, May 2025; emissions after clean-energy purchases, plus hardware manufacturing", countsC: ["google-figures", "google-scope"],
    leaves: "Training; water at power plants", leavesC: ["google-scope", "google-direct-water"],
    checked: "Not verified by a third party, Google says", checkedC: ["google-unverified"],
  },
  {
    who: "Mistral", when: "July 2025",
    figure: "1.14 g CO2-equivalent and 45 mL per 400-token reply", figureC: ["mistral-figures"],
    counts: "Life cycle, including server manufacturing; training reported separately", countsC: ["mistral-figures", "mistral-training"],
    leaves: "Energy per reply; data center and power-plant water not split", leavesC: ["mistral-no-energy"],
    checked: "With Carbone 4 and ADEME; audited by Resilio and Hubblo; France's regulator says it cannot be verified", checkedC: ["mistral-review", "mistral-audit"],
  },
  {
    who: "Microsoft researchers", when: "2026",
    figure: "0.31 Wh (median)", figureC: ["joule"],
    counts: "A model of AI models over 200 billion parameters on H100 chips, not measured traffic", countsC: ["joule"],
    leaves: "Measured traffic", leavesC: ["joule"],
    checked: "Published in Joule", checkedC: ["joule-journal"],
  },
  {
    who: "Epoch AI", when: "Feb. 2025",
    figure: "About 0.3 Wh (GPT-4o)", figureC: ["epoch"],
    counts: "An estimate from assumed chips and a 500-token text reply", countsC: ["epoch", "epoch-assumptions"],
    leaves: "Images", leavesC: ["epoch-assumptions"],
    checked: "Outside estimate, no OpenAI data", checkedC: ["epoch"],
  },
  {
    who: "Jegham and colleagues", when: "2025",
    figure: "0.42 Wh (short GPT-4o prompt)", figureC: ["jegham"],
    counts: "A model built from public API performance data", countsC: ["jegham"],
    leaves: "Measured traffic", leavesC: ["jegham"],
    checked: "Preprint", checkedC: ["preprints"],
  },
  {
    who: "Li and colleagues, UC Riverside", when: "2025",
    figure: "16.9 mL per GPT-3 request", figureC: ["li"],
    counts: "Data center and power-plant water, U.S. average, assuming 4 Wh a request", countsC: ["li", "li-4wh"],
    leaves: "Measured traffic", leavesC: ["li-4wh"],
    checked: "Preprint", checkedC: ["preprints"],
  },
];

export const event = {
  slug: "ai-energy/2026-12-09-openai-reports-chatgpt-energy-and-water-per-query",
  title: "OpenAI says a typical ChatGPT query uses a sesame seed of water. The average uses nearly 500 times more",
  dek: "The typical figure is the median, and OpenAI's own report says that query may have run at a data center that uses almost no water for cooling.",
  name: "OpenAI's report on electricity, water and emissions per ChatGPT query",
  date: "2026-12-09",
  updated: "2026-12-09",
  kpis: [],
};

export const subjectFigure = { label: "Water at the data center for an average ChatGPT or Codex query, July 2026", value: "0.97", unit: "mL" };
