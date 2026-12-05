"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { TbTest } from "@/lib/evaluation";

const OPTIONS: [TbTest, string][] = [
  ["not_done", "Not done"],
  ["positive", "Positive"],
  ["negative", "Negative"],
];

export function TbTestPicker({ value, onChange }: { value: TbTest; onChange: (v: TbTest) => void }) {
  return (
    <div className="rounded-lg border border-border bg-background/80 p-4">
      <span className="block text-[15px] font-semibold text-foreground">TB test (IGRA / TST)</span>
      <span className="block text-[12px] text-muted-foreground mb-2">Helps tell TB apart from sarcoidosis and lymphoma</span>
      <div className="flex flex-wrap gap-2">
        {OPTIONS.map(([v, label]) => (
          <button
            key={v}
            type="button"
            onClick={() => onChange(v)}
            className={cn(
              "rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors",
              value === v
                ? "border-primary bg-primary/10 text-primary"
                : "border-border bg-background text-foreground hover:border-primary/40"
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
