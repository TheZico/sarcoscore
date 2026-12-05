"use client";

import React from "react";
import { Info } from "lucide-react";
import multi from "@/data/model_multi.json";
import { DifferentialResult, DIFFERENTIAL_COLORS } from "@/lib/differential";

interface DifferentialCardProps {
  result: DifferentialResult;
}

export function DifferentialCard({ result }: DifferentialCardProps) {
  const top = result.ranked[0];
  const empty = result.findingsUsed === 0;

  return (
    <div className="rounded-2xl border border-border bg-card p-6 md:p-7 shadow-mockup print-break-inside-avoid">
      <div className="pb-4 border-b border-border">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
          Differential · Beta
        </span>
        <h2 className="font-serif text-2xl font-medium text-foreground">Which disease could it be?</h2>
        <p className="mt-1 text-[13px] text-muted-foreground">
          Sarcoidosis vs tuberculosis vs lymphoma vs other look-alikes, from the same findings.
        </p>
      </div>

      <div className="pt-4">
        {empty ? (
          <p className="text-[14px] text-muted-foreground">No findings yet. All four start equal at 25%.</p>
        ) : (
          <p className="text-[15px] text-foreground">
            Most likely:{" "}
            <span className="font-semibold" style={{ color: DIFFERENTIAL_COLORS[top.disease] }}>
              {top.disease}
            </span>{" "}
            <span className="tabular-nums text-muted-foreground">({Math.round(top.probability * 100)}%)</span>
          </p>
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
                    style={{ width: `${pct}%`, backgroundColor: DIFFERENTIAL_COLORS[disease] }}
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
              {result.clues.slice(0, 5).map((c) => (
                <li key={c.label} className="flex items-center justify-between text-[13px]">
                  <span className="text-foreground">{c.label}</span>
                  <span className="font-medium" style={{ color: DIFFERENTIAL_COLORS[c.favours] }}>
                    → {c.favours}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-5 flex gap-2 rounded-lg border border-border bg-background/70 p-3 text-[12px] leading-relaxed text-muted-foreground">
          <Info className="h-4 w-4 shrink-0 text-primary mt-0.5" />
          <span>
            {multi.disclaimer} Built from {multi.results.cases} published cases; tested at{" "}
            {Math.round(multi.results.accuracy * 100)}% correct (leave-one-out). Unticked items count as unknown.
          </span>
        </div>
      </div>
    </div>
  );
}
