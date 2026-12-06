"use client";

import React from "react";
import { Info, Printer, RotateCcw } from "lucide-react";
import multi from "@/data/model_multi.json";
import { DifferentialResult, DiseaseClass } from "@/lib/differential";
import { DISEASE_COLORS, levelFor, LEVEL_COLORS } from "@/lib/evaluation";
import { cn } from "@/lib/utils";

const NEXT_STEP: Record<string, string> = {
  Sarcoidosis: "rule out TB and lymphoma, then chest CT and biopsy (looking for non-caseating granulomas) with specialist review.",
  Tuberculosis: "sputum smear, culture or GeneXpert and chest imaging; refer to a chest / TB specialist.",
  Lymphoma: "lymph-node or tissue biopsy and CT/PET staging; refer to hematology.",
};

const ORDER: DiseaseClass[] = ["Sarcoidosis", "Tuberculosis", "Lymphoma"];

interface DifferentialCardProps {
  result: Pick<DifferentialResult, "ranked" | "clues" | "findingsUsed"> & Partial<Pick<DifferentialResult, "rows" | "totals">>;
  stale?: boolean;
  eyebrow?: string;
  title?: string;
  onClearAll?: () => void;
  clearLabel?: string;
  showPrint?: boolean;
}

export function DifferentialCard({
  result,
  eyebrow = "Clinical Evaluation",
  title = "Which disease could it be?",
  onClearAll,
  clearLabel = "Clear all",
  showPrint = false,
  stale = false,
}: DifferentialCardProps) {
  const top = result.ranked[0];
  const empty = result.findingsUsed === 0;
  const level = empty ? null : levelFor(top.probability);

  return (
    <div className="rounded-2xl border border-border bg-card p-6 md:p-7 shadow-mockup print-break-inside-avoid">
      <div className="flex items-start justify-between gap-3 pb-4 border-b border-border">
        <div>
          <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">{eyebrow}</span>
          <h2 className="font-serif text-2xl font-medium text-foreground">{title}</h2>
          <p className="mt-1 text-[13px] text-muted-foreground">Chance of sarcoidosis, tuberculosis and lymphoma (adds up to 100%).</p>
        </div>
        {level && (
          <span
            className="shrink-0 inline-flex items-center rounded-full border px-3 py-1 text-[12px] font-semibold"
            style={{ color: LEVEL_COLORS[level], borderColor: `${LEVEL_COLORS[level]}55`, backgroundColor: `${LEVEL_COLORS[level]}14` }}
          >
            {level}
          </span>
        )}
      </div>

      {stale && (
        <div className="no-print mt-4 rounded-lg border border-[#E3A21A]/50 bg-[#E3A21A]/[0.10] p-3 text-[13px] font-medium text-foreground">
          Inputs changed. Press <strong>Calculate</strong> again to update the score.
        </div>
      )}

      <div className={cn("pt-4", stale && "opacity-50")}>
        {empty ? (
          <p className="text-[14px] text-muted-foreground">No findings entered. All three start equal at 33%.</p>
        ) : (
          <div>
            <span className="block text-[13px] text-muted-foreground">Most likely</span>
            <div className="flex items-baseline gap-3">
              <span className="font-serif text-[40px] font-semibold leading-tight" style={{ color: DISEASE_COLORS[top.disease] }}>
                {top.disease}
              </span>
              <span className="font-serif text-[28px] font-semibold tabular-nums text-foreground">
                {Math.round(top.probability * 100)}%
              </span>
            </div>
          </div>
        )}

        <div className="mt-4 space-y-3">
          {result.ranked.map(({ disease, probability }) => {
            const pct = Math.round(probability * 100);
            return (
              <div key={disease}>
                <div className="flex items-baseline justify-between text-[14px]">
                  <span className="font-medium text-foreground">{disease}</span>
                  <span className="tabular-nums font-semibold text-foreground">{pct}%</span>
                </div>
                <div className="mt-1 h-2.5 w-full rounded-full bg-muted overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-500"
                    style={{ width: `${pct}%`, backgroundColor: DISEASE_COLORS[disease] }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {result.clues.length > 0 && (
          <div className="mt-5">
            <span className="block text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground mb-2">
              Strongest clues
            </span>
            <ul className="space-y-1.5">
              {result.clues.slice(0, 6).map((c) => (
                <li key={c.label} className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="text-foreground">{c.label}</span>
                  <span className="font-medium shrink-0" style={{ color: DISEASE_COLORS[c.favours] }}>
                    → {c.favours}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {result.rows && result.rows.length > 0 && result.totals && (
          <details className="mt-5 rounded-lg border border-border bg-background/70" open>
            <summary className="cursor-pointer px-3 py-2 text-[12px] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
              Score for each finding
            </summary>
            <div className="overflow-x-auto">
              <table className="w-full text-[12px] border-collapse">
                <thead>
                  <tr className="border-y border-border text-muted-foreground">
                    <th className="py-1.5 px-3 text-left font-medium">Finding</th>
                    {ORDER.map((d) => (
                        <th key={d} className="py-1.5 px-2 text-right font-semibold" style={{ color: DISEASE_COLORS[d] }}>
                          {d === "Tuberculosis" ? "TB" : d === "Sarcoidosis" ? "Sarc" : "Lymph"}
                        </th>
                      ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {result.rows.map((r) => (
                    <tr key={r.key}>
                      <td className="py-1.5 px-3 text-foreground">
                        {r.label}
                        {r.weight < 1 && <span className="text-muted-foreground"> ×{r.weight.toFixed(2)}</span>}
                      </td>
                      {ORDER.map((d) => {
                          const v = r.points[d];
                          return (
                            <td key={d} className={cn("py-1.5 px-2 text-right tabular-nums", v > 0 ? "text-foreground font-medium" : "text-muted-foreground")}>
                              {v > 0 ? "+" : ""}
                              {v.toFixed(1)}
                            </td>
                          );
                        })}
                    </tr>
                  ))}
                  <tr className="bg-card/60 font-semibold">
                    <td className="py-1.5 px-3 text-foreground">Total points</td>
                    {ORDER.map((d) => {
                        const v = result.totals![d];
                        return (
                          <td key={d} className="py-1.5 px-2 text-right tabular-nums text-foreground">
                            {v > 0 ? "+" : ""}
                            {v.toFixed(1)}
                          </td>
                        );
                      })}
                  </tr>
                </tbody>
              </table>
            </div>
            <p className="px-3 py-2 text-[11px] text-muted-foreground border-t border-border">
              Each extra point doubles the odds. Normal results add 0. Lab points are scaled by how abnormal the value is.
            </p>
          </details>
        )}

        {level && level !== "Low" && (
          <div className="mt-5 rounded-lg border border-[#E3A21A]/40 bg-[#E3A21A]/[0.08] p-3 text-[13px] text-foreground">
            Suggested next step: {NEXT_STEP[top.disease]}
          </div>
        )}

        <div className="mt-5 flex gap-2 rounded-lg border border-border bg-background/70 p-3 text-[12px] leading-relaxed text-muted-foreground">
          <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" />
          <span>
            {multi.disclaimer} Built from {multi.results.cases} published cases; tested at{" "}
            {Math.round(multi.results.accuracy * 100)}% correct (leave-one-out). Only what you mark is scored; unticked items count as unknown.
          </span>
        </div>

        {(onClearAll || showPrint) && (
          <div className="no-print mt-5 flex gap-2">
            {showPrint && (
              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-[13px] font-medium text-foreground hover:bg-card"
              >
                <Printer className="h-4 w-4 text-muted-foreground" /> Print / Save PDF
              </button>
            )}
            {onClearAll && (
              <button
                type="button"
                onClick={onClearAll}
                className={cn(
                  "inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-background px-3 py-2 text-[13px] font-medium text-foreground hover:bg-card"
                )}
              >
                <RotateCcw className="h-4 w-4 text-muted-foreground" /> {clearLabel}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
