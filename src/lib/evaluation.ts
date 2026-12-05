// src/lib/evaluation.ts
// The site's single evaluation: which disease could it be (Sarcoidosis / Tuberculosis / Lymphoma / Other).
import model from "@/data/model.json";
import multi from "@/data/model_multi.json";
import {
  differential,
  fromChecker,
  DiseaseClass,
  DifferentialResult,
  TbTest,
  DIFFERENTIAL_COLORS,
} from "@/lib/differential";

export type { DiseaseClass, TbTest };
export type Level = "High" | "Moderate" | "Low";

export interface Evaluation extends DifferentialResult {
  topDisease: DiseaseClass;
  probability: number;
  level: Level;
}

export interface EvalFinding {
  id: string;
  label: string;
  group: string;
}

export interface EvalLab {
  id: string;
  label: string;
  unit: string;
  low: number;
  high: number;
}

// Checker symptom ids the model uses (same ids as stored visits).
const USED_SYMPTOMS = [
  "fever_fatigue",
  "night_sweats",
  "weight_loss",
  "nausea_vomiting",
  "dry_cough",
  "shortness_of_breath",
  "enlarged_lymph_nodes",
  "enlarged_spleen",
  "enlarged_liver",
  "abdominal_pain",
  "chronic_diarrhea",
  "joint_back_pain",
  "skin_lesions_itching",
  "nerve_pain_numbness",
  "paralysis_weakness",
  "imaging_enlarged_chest_lymph_nodes",
  "imaging_lung_nodules_infiltrates",
];

const GROUP_OF: Record<string, string> = {
  fever_fatigue: "General",
  night_sweats: "General",
  weight_loss: "General",
  nausea_vomiting: "General",
  dry_cough: "Chest",
  shortness_of_breath: "Chest",
  enlarged_lymph_nodes: "Lymph nodes & organs",
  enlarged_spleen: "Lymph nodes & organs",
  enlarged_liver: "Lymph nodes & organs",
  abdominal_pain: "Lymph nodes & organs",
  chronic_diarrhea: "Lymph nodes & organs",
  joint_back_pain: "Other",
  skin_lesions_itching: "Other",
  nerve_pain_numbness: "Other",
  paralysis_weakness: "Other",
  imaging_enlarged_chest_lymph_nodes: "Imaging",
  imaging_lung_nodules_infiltrates: "Imaging",
};

export const GROUP_ORDER = ["General", "Chest", "Lymph nodes & organs", "Other", "Imaging"];

export const EVAL_FINDINGS: EvalFinding[] = USED_SYMPTOMS.map((id) => {
  const f = (model.features as { id: string; label: string }[]).find((x) => x.id === id);
  return { id, label: f?.label ?? id, group: GROUP_OF[id] };
});

export const EVAL_LABS: EvalLab[] = [
  { id: "ace", label: "ACE", unit: "U/L", low: 8, high: multi.thresholds.ace_high },
  { id: "esr", label: "ESR", unit: "mm/hr", low: 0, high: multi.thresholds.esr_high },
  { id: "crp", label: "CRP", unit: "mg/L", low: 0, high: multi.thresholds.crp_high },
  { id: "ldh", label: "LDH", unit: "U/L", low: 140, high: multi.thresholds.ldh_high },
  { id: "wbc", label: "WBC", unit: "x10^3/uL", low: 4, high: multi.thresholds.wbc_high },
  { id: "hemoglobin", label: "Hemoglobin", unit: "g/dL", low: multi.thresholds.anemia, high: 17.5 },
];

export const DISEASE_COLORS = DIFFERENTIAL_COLORS;

export function levelFor(p: number): Level {
  return p >= 0.6 ? "High" : p >= 0.4 ? "Moderate" : "Low";
}

export const LEVEL_COLORS: Record<Level, string> = {
  High: "#C0504D",
  Moderate: "#E3A21A",
  Low: "#2E8B57",
};

export function evaluate(
  symptoms: string[],
  labs: Record<string, number | undefined>,
  tbTest: TbTest = "not_done"
): Evaluation {
  const r = differential(fromChecker(symptoms, labs, { tbTest }));
  const top = r.ranked[0];
  return {
    ...r,
    topDisease: top.disease,
    probability: top.probability,
    level: r.findingsUsed === 0 ? "Low" : levelFor(top.probability),
  };
}

export function labStatus(lab: EvalLab, value: number | undefined): "High" | "Low" | "Normal" | null {
  if (value === undefined || Number.isNaN(value)) return null;
  if (value > lab.high) return "High";
  if (value < lab.low) return "Low";
  return "Normal";
}

export function isAlert(e: { topDisease?: string; level: string }): boolean {
  return e.level === "High" && !!e.topDisease && e.topDisease !== "Other";
}

export const MODEL_VERSION = `diff-${multi.version}`;
