import type { Chart } from "~/lib/charts";

/*
 * Numbers for the charts on the project pages, keyed by the id used in `<Chart id="…" />`.
 * Each one is copied from a table in the paper or from the published replication data; the
 * `source` line says which. Do not round or "tidy" them: they must match the source.
 */

// Master's thesis, TicketMonster. Repo: data-visualisation/comparison/energyScenario 2 - 04-11-23.csv
// and combined.csv (scenario 1). Joules per iteration, rounded to 0.1 J.
const ITERATIONS = Array.from({ length: 30 }, (_, i) => i + 1);

export const charts: Record<string, Chart> = {
  "survey-enablers-barriers": {
    kind: "bars",
    summary:
      "Among the 36 respondents whose organisations apply or plan sustainability practices, leadership support (72.2%) and team awareness (69.4%) helped most; time and resource constraints (69.4%) and low priority (58.3%) got in the way most.",
    source: "Figure 7 (Q6.1, Q6.2) in the preprint. Multi-select, so shares add up to over 100%.",
    max: 100,
    valueLabel: "Share of 36 respondents",
    groups: [
      {
        title: "What helped",
        bars: [
          { label: "Leadership or management support", value: 72.2, display: "72.2% (26)" },
          { label: "Team awareness and motivation", value: 69.4, display: "69.4% (25)" },
          { label: "Company-wide sustainability policies", value: 50.0, display: "50.0% (18)" },
          { label: "Supportive organisational culture", value: 47.2, display: "47.2% (17)" },
          { label: "Integration with DevOps practices", value: 41.7, display: "41.7% (15)" },
          { label: "Availability of tools or metrics", value: 27.8, display: "27.8% (10)" },
          { label: "Other", value: 11.1, display: "11.1% (4)" },
        ],
      },
      {
        title: "What got in the way",
        bars: [
          { label: "Time and resource constraints", value: 69.4, display: "69.4% (25)" },
          { label: "Sustainability seen as low priority", value: 58.3, display: "58.3% (21)" },
          { label: "Lack of knowledge or training", value: 47.2, display: "47.2% (17)" },
          { label: "Lack of awareness", value: 44.4, display: "44.4% (16)" },
          { label: "Lack of metrics or tools", value: 38.9, display: "38.9% (14)" },
          { label: "Resistance to change", value: 27.8, display: "27.8% (10)" },
          { label: "Incompatibility with existing systems", value: 22.2, display: "22.2% (8)" },
          { label: "Other", value: 5.6, display: "5.6% (2)" },
        ],
      },
    ],
  },

  "autoscaler-carbon": {
    kind: "dots",
    summary:
      "In 35 of 36 comparisons the carbon-aware model variants emitted less than the standard Kubernetes autoscaler, with the biggest gap at 300 g/kWh for Bookinfo (32.85 vs 50.06 gCO₂) and the smallest for TrainTicket.",
    source: "Table IV in the paper (carbon emissions in gCO₂ per model, app and carbon intensity).",
    max: 55,
    axis: "Carbon emitted (gCO₂)",
    groupLabel: "App",
    rowLabel: "Grid carbon intensity",
    ticks: [0, 10, 20, 30, 40, 50],
    series: [
      { id: "hpa", label: "HPA", style: "base" },
      { id: "gla", label: "AdapGLA", style: "ours" },
      { id: "gld", label: "AdapGLD", style: "ours" },
      { id: "glt", label: "AdapGLT", style: "ours" },
      { id: "bmm", label: "AdapGLA-BMM", style: "ours" },
    ],
    legend: [
      { label: "Standard autoscaler (HPA)", style: "base" },
      { label: "Carbon-aware models (4 variants)", style: "ours" },
    ],
    range: true,
    digits: 2,
    rows: [
      {
        group: "Bookinfo",
        label: "100 g/kWh",
        values: { hpa: 16.69, gla: 13.33, gld: 13.34, glt: 13.08, bmm: 13.37 },
      },
      {
        group: "Bookinfo",
        label: "250 g/kWh",
        values: { hpa: 41.71, gla: 32.02, gld: 33.26, glt: 31.08, bmm: 32.63 },
      },
      {
        group: "Bookinfo",
        label: "300 g/kWh",
        values: { hpa: 50.06, gla: 34.86, gld: 39.52, glt: 32.85, bmm: 39.1 },
      },
      {
        group: "Online Boutique",
        label: "100 g/kWh",
        values: { hpa: 12.38, gla: 12.35, gld: 12.36, glt: 12.16, bmm: 12.31 },
      },
      {
        group: "Online Boutique",
        label: "250 g/kWh",
        values: { hpa: 30.95, gla: 29.81, gld: 30.8, glt: 27.12, bmm: 27.89 },
      },
      {
        group: "Online Boutique",
        label: "300 g/kWh",
        values: { hpa: 37.14, gla: 32.93, gld: 26.47, glt: 26.44, bmm: 29.83 },
      },
      {
        group: "TrainTicket",
        label: "100 g/kWh",
        values: { hpa: 16.55, gla: 12.27, gld: 17.56, glt: 13.95, bmm: 13.02 },
      },
      {
        group: "TrainTicket",
        label: "250 g/kWh",
        values: { hpa: 41.38, gla: 29.8, gld: 36.67, glt: 40.37, bmm: 35.25 },
      },
      {
        group: "TrainTicket",
        label: "300 g/kWh",
        values: { hpa: 49.66, gla: 47.17, gld: 44.76, glt: 44.93, bmm: 45.18 },
      },
    ],
  },

  "llm-vs-tools": {
    kind: "dots",
    summary:
      "LLMs beat the traditional tools on avoiding dependency cycles (87.83 vs 65.11) but scored lower on matching the reference split (27.33 vs 51.41), team alignment and domain independence; the reference architecture scores highest on most metrics.",
    source:
      "Table II in the paper: mean scores for 28 LLM runs per system, four traditional tools and the human-made reference. Significance: Mann–Whitney U, LLM vs tools.",
    max: 100,
    axis: "Score (0–100, higher is better)",
    rowLabel: "Metric",
    ticks: [0, 25, 50, 75, 100],
    series: [
      { id: "llm", label: "LLMs (mean)", style: "ours" },
      { id: "tools", label: "Traditional tools (mean)", style: "alt" },
      { id: "ref", label: "Reference architecture", style: "ref" },
    ],
    legend: [
      { label: "LLMs", style: "ours" },
      { label: "Traditional tools", style: "alt" },
      { label: "Reference architecture", style: "ref" },
    ],
    digits: 2,
    rows: [
      {
        label: "Free of dependency cycles (CiD)",
        note: "p < 0.01",
        values: { llm: 87.83, tools: 65.11, ref: 91.67 },
      },
      {
        label: "Code modularity (CMod)",
        note: "not significant",
        values: { llm: 61.16, tools: 62.93, ref: 86.75 },
      },
      {
        label: "Business context purity (BCP)",
        note: "not significant",
        values: { llm: 44.21, tools: 39.56, ref: 59.35 },
      },
      {
        label: "Domain independence (DI)",
        note: "p < 0.05",
        values: { llm: 24.14, tools: 34.84, ref: 54.35 },
      },
      {
        label: "Team alignment (TC)",
        note: "p < 0.01",
        values: { llm: 20.16, tools: 31.19, ref: 28.02 },
      },
      {
        label: "Match to the reference split (MoJoFM)",
        note: "p < 0.001",
        values: { llm: 27.33, tools: 51.41, ref: 100 },
      },
    ],
  },

  "slr-lifecycle": {
    kind: "bars",
    summary:
      "Most studies treat energy as a runtime concern: 26 of 39 consider it at runtime and 24 act on it at runtime, while only 8 consider it at design time; runtime monitoring is the most common technique (16 studies).",
    source:
      "Replication package (github.com/eoanodea/slr), 5-data-analysis/cross-tables/value-counts.csv. A study can count under several values.",
    max: 39,
    valueLabel: "Studies (of 39)",
    groups: [
      {
        title: "When energy is considered",
        bars: [
          { label: "Runtime", value: 26, display: "26" },
          { label: "Deployment", value: 10, display: "10" },
          { label: "Design", value: 8, display: "8" },
          { label: "Development", value: 3, display: "3" },
          { label: "Maintenance", value: 1, display: "1" },
        ],
      },
      {
        title: "When something is done about it",
        bars: [
          { label: "Runtime", value: 24, display: "24" },
          { label: "Deployment", value: 6, display: "6" },
          { label: "Design", value: 6, display: "6" },
          { label: "Development", value: 2, display: "2" },
          { label: "Analysis", value: 1, display: "1" },
          { label: "Configuration", value: 1, display: "1" },
        ],
      },
      {
        title: "How (most common techniques)",
        bars: [
          { label: "Runtime monitoring", value: 16, display: "16" },
          { label: "Runtime adaptation", value: 9, display: "9" },
          { label: "Runtime power management", value: 7, display: "7" },
          { label: "Runtime scheduling", value: 6, display: "6" },
          { label: "Placement optimisation", value: 5, display: "5" },
          { label: "Runtime deployment management", value: 5, display: "5" },
          { label: "Runtime autoscaling", value: 4, display: "4" },
          { label: "Design-time analysis", value: 3, display: "3" },
        ],
        note: "4 more techniques, each in 3 or fewer studies.",
      },
    ],
  },

  "thesis-initial-noise": {
    kind: "lines",
    summary:
      "In the first experiment, energy per run for the same test ranged from 585 to 1,516 joules for the monolith and 520 to 1,031 joules for the microservices, with no stable pattern.",
    source:
      "Thesis replication data (github.com/eoanodea/univaq-masters-thesis), TicketMonster scenario 2, run of 4 Nov 2023. Mean joules per iteration.",
    xLabel: "Run",
    yLabel: "Energy (J)",
    unit: "J",
    yMax: 1600,
    yTicks: [0, 400, 800, 1200, 1600],
    xTicks: [1, 5, 10, 15, 20, 25, 30],
    x: ITERATIONS,
    digits: 1,
    series: [
      {
        label: "Monolith",
        style: "alt",
        values: [
          614.8, 625.7, 588.8, 602.5, 1515.9, 1354.6, 997.6, 642.3, 607.2, 653.6, 594.2, 619.2,
          707.0, 895.9, 624.4, 663.0, 846.2, 585.3, 643.6, 592.3, 589.5, 818.4, 610.8, 627.2, 585.7,
          613.6, 639.7, 593.7, 657.4, 640.3,
        ],
      },
      {
        label: "Microservices",
        style: "ours",
        values: [
          588.8, 537.6, 525.4, 669.3, 544.9, 527.9, 523.7, 550.3, 523.0, 530.9, 532.5, 862.1, 539.7,
          523.8, 576.2, 543.6, 665.5, 523.0, 545.6, 540.3, 543.3, 566.9, 538.4, 805.2, 519.8, 524.1,
          535.7, 981.0, 1030.9, 618.3,
        ],
      },
    ],
  },

  "thesis-initial-vs-refined": {
    kind: "lines",
    summary:
      "For the same TicketMonster test, the initial setup used 208 to 591 joules per run, while the refined setup stayed between 101 and 124 joules for both versions.",
    source:
      "Thesis replication data (github.com/eoanodea/univaq-masters-thesis), combined.csv, TicketMonster scenario 1. Mean joules per iteration.",
    xLabel: "Run",
    yLabel: "Energy (J)",
    unit: "J",
    yMax: 600,
    yTicks: [0, 200, 400, 600],
    xTicks: [1, 5, 10, 15, 20, 25, 30],
    x: ITERATIONS,
    digits: 1,
    series: [
      {
        label: "Initial, monolith",
        style: "alt",
        faint: true,
        values: [
          590.9, 564.3, 460.1, 213.5, 254.2, 245.9, 231.4, 221.0, 241.8, 218.2, 289.8, 222.6, 487.8,
          218.5, 228.0, 227.7, 214.5, 240.8, 215.4, 221.4, 227.2, 208.5, 226.7, 247.8, 217.0, 234.0,
          476.5, 225.9, 232.1, 242.4,
        ],
      },
      {
        label: "Initial, microservices",
        style: "ours",
        faint: true,
        values: [
          259.5, 217.0, 234.8, 256.6, 213.3, 323.7, 225.9, 225.1, 216.6, 222.1, 226.3, 216.9, 222.8,
          221.0, 223.0, 237.4, 244.7, 218.6, 217.9, 222.3, 232.6, 260.7, 213.3, 252.4, 214.8, 216.5,
          228.5, 215.2, 233.5, 270.1,
        ],
      },
      {
        label: "Refined, monolith",
        style: "alt",
        values: [
          107.5, 101.6, 109.0, 110.8, 108.8, 104.8, 103.2, 105.7, 108.6, 109.9, 124.0, 108.1, 112.9,
          113.9, 112.6, 109.6, 106.8, 114.7, 106.1, 108.8, 106.1, 106.9, 109.1, 106.3, 108.3, 103.7,
          105.6, 111.1, 111.5, 108.3,
        ],
      },
      {
        label: "Refined, microservices",
        style: "ours",
        values: [
          107.4, 101.5, 108.9, 110.7, 108.7, 104.7, 103.1, 105.6, 108.5, 109.8, 123.9, 108.0, 112.8,
          113.8, 112.5, 109.5, 106.7, 114.6, 106.0, 108.7, 106.0, 106.9, 109.0, 106.2, 108.2, 103.6,
          105.5, 111.0, 111.3, 108.2,
        ],
      },
    ],
  },

  "energybench-agreement": {
    kind: "dots",
    summary:
      "For OTel Demo all three tracked the wall meter equally (ρ = 0.91); for Train Ticket they were moderate (0.70–0.75); for Social Network telemetry-based attribution (0.73) tracked the meter far better than CPU-proportional attribution (0.33) or CPU usage (0.36).",
    source:
      "Table III in the paper: Spearman's ρ between wall-meter net energy and each method's total, 45 runs per app.",
    max: 1,
    axis: "Spearman's ρ with the wall meter (1 = perfect match)",
    rowLabel: "App",
    ticks: [0, 0.25, 0.5, 0.75, 1],
    series: [
      { id: "m1", label: "Telemetry-based (Kepler)", style: "alt" },
      { id: "m2", label: "CPU-proportional", style: "ours" },
      { id: "cpu", label: "CPU usage (reference)", style: "ref" },
    ],
    legend: [
      { label: "Telemetry-based (Kepler)", style: "alt" },
      { label: "CPU-proportional", style: "ours" },
      { label: "CPU usage alone", style: "ref" },
    ],
    digits: 2,
    rows: [
      {
        label: "OTel Demo (22 services)",
        values: { m1: 0.91, m2: 0.91, cpu: 0.91 },
      },
      {
        label: "Social Network (27 services)",
        values: { m1: 0.73, m2: 0.33, cpu: 0.36 },
      },
      {
        label: "Train Ticket (64 services)",
        values: { m1: 0.75, m2: 0.7, cpu: 0.74 },
      },
    ],
  },

  "energybench-travel2-share": {
    kind: "bars",
    summary:
      "The share of Train Ticket's energy attributed to ts-travel2-service grew from 11% in v0.0.4 to 13% in v0.2.0 and 17% in v1.0.0 at medium load.",
    source:
      "Section VII-D and Figure 5 in the paper: median share of CPU-proportional attributed energy, medium workload, five runs per release.",
    max: 20,
    valueLabel: "Share of attributed energy",
    groups: [
      {
        bars: [
          { label: "v0.0.4", value: 11, display: "11%" },
          { label: "v0.2.0", value: 13, display: "13%" },
          { label: "v1.0.0", value: 17, display: "17%" },
        ],
      },
    ],
  },
};
