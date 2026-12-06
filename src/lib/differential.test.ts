import { describe, it, expect } from "vitest";
import multi from "@/data/model_multi.json";
import { score } from "./differential";
import { evaluate } from "./evaluation";

describe("three-disease score", () => {
  it("matches the Python model on its test cases", () => {
    for (const vec of multi.test_vectors) {
      const r = score({ symptoms: vec.symptoms, labs: vec.labs as Record<string, number>, tests: vec.tests as Record<string, string> });
      multi.classes.forEach((c, i) => {
        expect(r.probabilities[c as keyof typeof r.probabilities]).toBeCloseTo(vec.expected[i], 4);
      });
    }
  });

  it("gives three percentages that add up to 100", () => {
    const r = evaluate(["cough", "night_sweats"], { ace: 120, hemoglobin: 10 }, { cxr: "bilateral_hilar" });
    const sum = Object.values(r.probabilities).reduce((a, b) => a + b, 0);
    expect(Object.keys(r.probabilities)).toEqual(["Sarcoidosis", "Tuberculosis", "Lymphoma"]);
    expect(sum).toBeCloseTo(1, 10);
  });

  it("starts equal with nothing entered", () => {
    const r = evaluate([], {}, {});
    for (const p of Object.values(r.probabilities)) expect(p).toBeCloseTo(1 / 3, 10);
  });

  it("normal results and normal labs add no points", () => {
    const base = evaluate(["cough"], {}, {});
    const withNormals = evaluate(["cough"], { ace: 30, crp: 3 }, { cxr: "normal", ct: "normal", tb_test: "negative" });
    expect(withNormals.probabilities.Sarcoidosis).toBeCloseTo(base.probabilities.Sarcoidosis, 10);
    expect(withNormals.rows.filter((r) => Object.values(r.points).some((v) => v !== 0)).length).toBe(1);
  });

  it("test results move the score the right way", () => {
    expect(evaluate([], {}, { biopsy: "noncaseating" }).topDisease).toBe("Sarcoidosis");
    expect(evaluate([], {}, { biopsy: "caseating" }).topDisease).toBe("Tuberculosis");
    expect(evaluate([], {}, { biopsy: "lymphoma_cells" }).topDisease).toBe("Lymphoma");
    expect(evaluate([], {}, "positive").topDisease).toBe("Tuberculosis");
  });

  it("scales lab points by how abnormal the value is", () => {
    const mild = evaluate([], { ace: 60 }, {}).rows[0];
    const severe = evaluate([], { ace: 200 }, {}).rows[0];
    expect(mild.weight).toBeCloseTo(1 / 3, 6);
    expect(severe.weight).toBe(1);
  });

  it("reads old visits that used the first checker's symptom names", () => {
    const r = evaluate(["dry_cough", "imaging_enlarged_chest_lymph_nodes"], {}, "not_done");
    expect(r.rows.map((x) => x.key)).toEqual(["cough", "cxr:bilateral_hilar"]);
  });
});
