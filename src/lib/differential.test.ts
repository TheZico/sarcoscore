import { describe, it, expect } from "vitest";
import multi from "@/data/model_multi.json";
import { differential, fromChecker } from "./differential";

describe("Differential model (Sarcoidosis vs TB vs Lymphoma vs Other)", () => {
  it("matches the Python model's test vectors", () => {
    for (const vec of multi.test_vectors) {
      const r = differential(vec.input as Record<string, 0 | 1>);
      for (const [disease, pct] of Object.entries(vec.expected_pct)) {
        expect(Math.round(r.probabilities[disease as keyof typeof r.probabilities] * 100), `${vec.name} – ${disease}`).toBe(pct);
      }
    }
  });

  it("probabilities add up to 100%", () => {
    const r = differential({ cough: 1, night_sweats: 1, ldh_high: 0 });
    const sum = Object.values(r.probabilities).reduce((a, b) => a + b, 0);
    expect(sum).toBeCloseTo(1, 6);
  });

  it("maps checker inputs: unticked symptoms are unknown, labs use thresholds", () => {
    const input = fromChecker(["dry_cough", "imaging_lung_nodules_infiltrates"], { ace: 110, crp: 4 }, { tbTest: "negative", hemoglobin: 10 });
    expect(input.cough).toBe(1);
    expect(input.cxr_abnormal).toBe(1);
    expect(input.night_sweats).toBeUndefined();
    expect(input.ace_high).toBe(1);
    expect(input.crp_high).toBe(0);
    expect(input.tb_test_pos).toBe(0);
    expect(input.anemia).toBe(1);
  });

  it("a positive TB test points to tuberculosis", () => {
    const r = differential(fromChecker(["dry_cough", "night_sweats"], {}, { tbTest: "positive" }));
    expect(r.ranked[0].disease).toBe("Tuberculosis");
  });
});
