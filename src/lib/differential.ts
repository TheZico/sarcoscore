// src/lib/differential.ts
// Three-disease score: Sarcoidosis / Tuberculosis / Lymphoma, percentages add up to 100.
// Every marked finding (symptom present, lab outside the normal range, test result) adds points to
// each disease. Points come from model_multi.json (built by the Python model). Normal / negative test
// results give 0 points. Lab points are scaled by how far the value is outside the normal range.
import multi from "@/data/model_multi.json";

export type DiseaseClass = "Sarcoidosis" | "Tuberculosis" | "Lymphoma";
export type TbTest = "positive" | "negative" | "not_done";
export type TestResults = Record<string, string | undefined>;

export interface ScoreInput {
  symptoms: string[];
  labs: Record<string, number | undefined>;
  tests: TestResults;
}

export interface ScoreRow {
  key: string;
  label: string;
  kind: "symptom" | "lab" | "test";
  weight: number;
  points: Record<DiseaseClass, number>;
}

export interface Clue {
  label: string;
  favours: DiseaseClass;
  strength: number;
}

export interface DifferentialResult {
  probabilities: Record<DiseaseClass, number>;
  totals: Record<DiseaseClass, number>;
  ranked: { disease: DiseaseClass; probability: number }[];
  rows: ScoreRow[];
  clues: Clue[];
  findingsUsed: number;
}

type Pts = Record<string, number>;
const CLASSES = multi.classes as DiseaseClass[];
const asPts = (arr: number[]): Pts => Object.fromEntries(CLASSES.map((c, i) => [c, arr[i]]));

export interface ModelSymptom { id: string; label: string; group: string; points: number[] }
export interface ModelLab { id: string; label: string; unit: string; low: number; high: number; abnormal: string; points: number[] }
export interface ModelOption { id: string; label: string; neutral: boolean; points: number[] }
export interface ModelTest { id: string; label: string; options: ModelOption[] }

export const MODEL_SYMPTOMS = multi.symptoms as ModelSymptom[];
export const MODEL_LABS = multi.labs as ModelLab[];
export const MODEL_TESTS = multi.investigations as ModelTest[];
const SEV = multi.lab_severity;

// Older visits stored symptom ids from the first sarcoidosis checker; map them to the current ids.
const LEGACY_SYMPTOMS: Record<string, string[]> = {
  fever_fatigue: ["fever", "fatigue"],
  nausea_vomiting: ["anorexia_nausea"],
  dry_cough: ["cough"],
  shortness_of_breath: ["dyspnea"],
  enlarged_lymph_nodes: ["lymph_nodes"],
  enlarged_spleen: ["spleen"],
  enlarged_liver: ["liver"],
  chronic_diarrhea: ["diarrhea"],
  joint_back_pain: ["joint_bone"],
  skin_lesions_itching: ["skin"],
  nerve_pain_numbness: ["neuro"],
  paralysis_weakness: ["neuro"],
  palpitations_heart_block: ["palpitations"],
  blocked_nose: ["nose"],
  oral_ulcers: ["mouth_ulcers"],
};
const LEGACY_TESTS: Record<string, [string, string]> = {
  imaging_enlarged_chest_lymph_nodes: ["cxr", "bilateral_hilar"],
  imaging_lung_nodules_infiltrates: ["cxr", "infiltrates"],
  heart_tests_abnormal_ecg_echo_mri: ["cardiac", "abnormal"],
};

export function normalizeInput(symptoms: string[], tests: TestResults): { symptoms: string[]; tests: TestResults } {
  const out = new Set<string>();
  const t: TestResults = { ...tests };
  for (const s of symptoms) {
    if (LEGACY_SYMPTOMS[s]) LEGACY_SYMPTOMS[s].forEach((x) => out.add(x));
    else if (LEGACY_TESTS[s]) {
      const [tid, opt] = LEGACY_TESTS[s];
      if (!t[tid]) t[tid] = opt;
    } else out.add(s);
  }
  return { symptoms: [...out], tests: t };
}

export function labWeight(lab: ModelLab, v: number): number {
  let r: number;
  let steps: number[];
  if (lab.abnormal === "high") {
    if (v <= lab.high) return 0;
    r = v / lab.high;
    steps = SEV.high;
  } else {
    if (v >= lab.low) return 0;
    r = lab.low / Math.max(v, 1e-6);
    steps = SEV.low;
  }
  if (r <= steps[0]) return SEV.weights[0];
  if (r <= steps[1]) return SEV.weights[1];
  return SEV.weights[2];
}

export function score(input: ScoreInput): DifferentialResult {
  const { symptoms, tests } = normalizeInput(input.symptoms, input.tests);
  const rows: ScoreRow[] = [];
  const add = (key: string, label: string, kind: ScoreRow["kind"], weight: number, pts: number[]) => {
    const p = asPts(pts.map((x) => x * weight)) as Record<DiseaseClass, number>;
    rows.push({ key, label, kind, weight, points: p });
  };

  for (const s of MODEL_SYMPTOMS) if (symptoms.includes(s.id)) add(s.id, s.label, "symptom", 1, s.points);
  for (const lab of MODEL_LABS) {
    const v = input.labs[lab.id];
    if (v === undefined || Number.isNaN(v)) continue;
    const w = labWeight(lab, v);
    if (w > 0) add(`lab:${lab.id}`, `${lab.label} ${lab.abnormal === "high" ? "high" : "low"} (${v} ${lab.unit})`, "lab", w, lab.points);
  }
  for (const t of MODEL_TESTS) {
    const o = t.options.find((x) => x.id === tests[t.id]);
    if (o) add(`${t.id}:${o.id}`, `${t.label.split(" (")[0]}: ${o.label}`, "test", 1, o.points);
  }

  const totals = Object.fromEntries(CLASSES.map((c) => [c, rows.reduce((s, r) => s + r.points[c], 0)])) as Record<DiseaseClass, number>;
  const max = Math.max(...CLASSES.map((c) => totals[c]));
  const ex = CLASSES.map((c) => Math.pow(2, totals[c] - max));
  const sum = ex.reduce((a, b) => a + b, 0);
  const probabilities = Object.fromEntries(CLASSES.map((c, i) => [c, ex[i] / sum])) as Record<DiseaseClass, number>;
  const ranked = CLASSES.map((disease) => ({ disease, probability: probabilities[disease] })).sort((a, b) => b.probability - a.probability);

  const clues: Clue[] = [];
  for (const r of rows) {
    let best = CLASSES[0];
    for (const c of CLASSES) if (r.points[c] > r.points[best]) best = c;
    if (r.points[best] >= 0.5) clues.push({ label: r.label, favours: best, strength: Math.round(r.points[best] * 10) / 10 });
  }
  clues.sort((a, b) => b.strength - a.strength);
  return { probabilities, totals, ranked, rows, clues, findingsUsed: rows.length };
}

export const DIFFERENTIAL_CLASSES = CLASSES;
export const DIFFERENTIAL_COLORS = multi.colors as Record<DiseaseClass, string>;
