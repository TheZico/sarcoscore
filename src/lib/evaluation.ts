// src/lib/evaluation.ts
// The site's single evaluation: % chance of Sarcoidosis / Tuberculosis / Lymphoma (adds up to 100).
import multi from "@/data/model_multi.json";
import {
  score,
  DiseaseClass,
  DifferentialResult,
  TbTest,
  TestResults,
  MODEL_SYMPTOMS,
  MODEL_LABS,
  MODEL_TESTS,
  ModelTest,
  DIFFERENTIAL_COLORS,
} from "@/lib/differential";

export type { DiseaseClass, TbTest, TestResults, ModelTest };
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

export const GROUP_ORDER = ["General", "Chest & heart", "Lymph nodes & abdomen", "Skin, joints & nerves"];
export const EVAL_FINDINGS: EvalFinding[] = MODEL_SYMPTOMS.map(({ id, label, group }) => ({ id, label, group }));
export const EVAL_LABS: EvalLab[] = MODEL_LABS.map(({ id, label, unit, low, high }) => ({ id, label, unit, low, high }));
export const EVAL_TESTS: ModelTest[] = MODEL_TESTS;
export const DISEASE_COLORS = DIFFERENTIAL_COLORS;

export function levelFor(p: number): Level {
  return p >= 0.6 ? "High" : p >= 0.4 ? "Moderate" : "Low";
}

export const LEVEL_COLORS: Record<Level, string> = {
  High: "#C0504D",
  Moderate: "#E3A21A",
  Low: "#2E8B57",
};

// Older records stored only a TB test answer; newer ones store every test result.
export function toTests(tests?: TestResults | TbTest | null): TestResults {
  if (!tests) return {};
  if (typeof tests === "string") return tests === "not_done" ? {} : { tb_test: tests };
  return tests;
}

export function evaluate(
  symptoms: string[],
  labs: Record<string, number | undefined>,
  tests?: TestResults | TbTest | null
): Evaluation {
  const r = score({ symptoms, labs, tests: toTests(tests) });
  const top = r.ranked[0];
  return {
    ...r,
    topDisease: top.disease,
    probability: top.probability,
    level: r.rows.length === 0 ? "Low" : levelFor(top.probability),
  };
}

export function labStatus(lab: EvalLab, value: number | undefined): "High" | "Low" | "Normal" | null {
  if (value === undefined || Number.isNaN(value)) return null;
  if (value > lab.high) return "High";
  if (value < lab.low) return "Low";
  return "Normal";
}

export function isAlert(e: { topDisease?: string; level: string }): boolean {
  return e.level === "High" && !!e.topDisease;
}

export function describeTests(tests?: TestResults | TbTest | null): string[] {
  const t = toTests(tests);
  const out: string[] = [];
  for (const test of MODEL_TESTS) {
    const o = test.options.find((x) => x.id === t[test.id]);
    if (o) out.push(`${test.label.split(" (")[0]}: ${o.label}${t[`note:${test.id}`] ? ` (${t[`note:${test.id}`]})` : ""}`);
  }
  return out;
}

export const MODEL_VERSION = `diff-${multi.version}`;
