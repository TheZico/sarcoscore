// src/lib/differential.ts
// Differential model: Sarcoidosis vs Tuberculosis vs Lymphoma vs Other look-alikes.
// Naive Bayes over yes/no findings; values come from model_multi.json (built by the Python model).
import multi from "@/data/model_multi.json";

export type DiseaseClass = "Sarcoidosis" | "Tuberculosis" | "Lymphoma" | "Other";
export type Finding = 0 | 1;
export type DifferentialInput = Record<string, Finding | undefined>;

export interface Clue {
  label: string;
  favours: DiseaseClass;
  strength: number;
}

export interface DifferentialResult {
  probabilities: Record<DiseaseClass, number>;
  ranked: { disease: DiseaseClass; probability: number }[];
  clues: Clue[];
  findingsUsed: number;
}

const CLASSES = multi.classes as DiseaseClass[];
type FeatureRow = { id: string; label: string; p: Record<string, number> };
const FEATURES = multi.features as FeatureRow[];
const T = multi.thresholds;

export function differential(input: DifferentialInput): DifferentialResult {
  const log: Record<string, number> = {};
  for (const c of CLASSES) log[c] = Math.log((multi.class_prior as Record<string, number>)[c]);
  const clues: Clue[] = [];
  let used = 0;

  for (const f of FEATURES) {
    const v = input[f.id];
    if (v !== 0 && v !== 1) continue;
    used++;
    const lp: Record<string, number> = {};
    for (const c of CLASSES) {
      const p = f.p[c];
      lp[c] = Math.log(v === 1 ? p : 1 - p);
      log[c] += lp[c];
    }
    if (v === 1) {
      let best = CLASSES[0];
      for (const c of CLASSES) if (lp[c] > lp[best]) best = c;
      const others = CLASSES.filter((c) => c !== best);
      const avgOther = others.reduce((s, c) => s + f.p[c], 0) / others.length;
      const strength = 2 * Math.log2(f.p[best] / avgOther);
      if (strength >= 1) clues.push({ label: f.label, favours: best, strength: Math.round(strength * 10) / 10 });
    }
  }

  const max = Math.max(...CLASSES.map((c) => log[c]));
  const ex = CLASSES.map((c) => Math.exp(log[c] - max));
  const sum = ex.reduce((a, b) => a + b, 0);
  const probabilities = Object.fromEntries(CLASSES.map((c, i) => [c, ex[i] / sum])) as Record<DiseaseClass, number>;
  const ranked = CLASSES.map((disease) => ({ disease, probability: probabilities[disease] })).sort(
    (a, b) => b.probability - a.probability
  );
  clues.sort((a, b) => b.strength - a.strength);
  return { probabilities, ranked, clues, findingsUsed: used };
}

export type TbTest = "positive" | "negative" | "not_done";

// Maps the checker's inputs (sarcoidosis symptom ids + lab values) to the differential's yes/no findings.
// An unticked symptom means "not known", so only ticked symptoms count; a lab counts once a value is entered.
export function fromChecker(
  symptoms: string[],
  labs: Record<string, number | undefined>,
  extra: { tbTest?: TbTest; hemoglobin?: number } = {}
): DifferentialInput {
  const has = (...ids: string[]) => (ids.some((id) => symptoms.includes(id)) ? 1 : undefined);
  const above = (v: number | undefined, t: number): Finding | undefined => (v === undefined ? undefined : v > t ? 1 : 0);
  const out: DifferentialInput = {
    fever_fatigue: has("fever_fatigue"),
    night_sweats: has("night_sweats"),
    weight_loss: has("weight_loss"),
    anorexia_nausea: has("nausea_vomiting"),
    dyspnea: has("shortness_of_breath"),
    cough: has("dry_cough"),
    lymph_nodes: has("enlarged_lymph_nodes"),
    spleen: has("enlarged_spleen"),
    liver: has("enlarged_liver"),
    abdominal: has("abdominal_pain", "chronic_diarrhea"),
    joint_bone: has("joint_back_pain"),
    skin: has("skin_lesions_itching"),
    neuro: has("nerve_pain_numbness", "paralysis_weakness"),
    cxr_abnormal: has("imaging_enlarged_chest_lymph_nodes", "imaging_lung_nodules_infiltrates"),
    ace_high: above(labs.ace, T.ace_high),
    esr_high: above(labs.esr, T.esr_high),
    crp_high: above(labs.crp, T.crp_high),
    ldh_high: above(labs.ldh, T.ldh_high),
    wbc_high: above(labs.wbc, T.wbc_high),
    anemia: (() => {
      const hb = extra.hemoglobin ?? labs.hemoglobin;
      return hb === undefined ? undefined : hb < T.anemia ? 1 : 0;
    })(),
    tb_test_pos: extra.tbTest === "positive" ? 1 : extra.tbTest === "negative" ? 0 : undefined,
  };
  return out;
}

export const DIFFERENTIAL_CLASSES = CLASSES;
export const DIFFERENTIAL_COLORS = multi.colors as Record<DiseaseClass, string>;
