"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { EVAL_TESTS, TestResults } from "@/lib/evaluation";

interface TestsPickerProps {
  value: TestResults;
  onChange: (next: TestResults) => void;
}

// Each test/scan: tick it, then pick the result from the drop-down (and optionally type what was seen).
// Normal / negative results are kept but give no points.
export function TestsPicker({ value, onChange }: TestsPickerProps) {
  const set = (key: string, v: string | undefined) => {
    const next = { ...value };
    if (v === undefined || v === "") delete next[key];
    else next[key] = v;
    onChange(next);
  };

  return (
    <div className="grid grid-cols-1 gap-3">
      {EVAL_TESTS.map((test) => {
        const done = value[test.id] !== undefined || value[`done:${test.id}`] === "1";
        const chosen = test.options.find((o) => o.id === value[test.id]);
        return (
          <div
            key={test.id}
            className={cn(
              "rounded-lg border p-4 transition-colors",
              done ? "border-primary/45 bg-primary/[0.03]" : "border-border bg-background/80"
            )}
          >
            <label className="flex items-center gap-3 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={done}
                onChange={(e) => {
                  const next = { ...value };
                  if (e.target.checked) next[`done:${test.id}`] = "1";
                  else {
                    delete next[`done:${test.id}`];
                    delete next[test.id];
                    delete next[`note:${test.id}`];
                  }
                  onChange(next);
                }}
                className="h-4 w-4 accent-[hsl(var(--primary))]"
              />
              <span className="text-[15px] font-semibold text-foreground">{test.label}</span>
            </label>

            {done && (
              <div className="mt-3 grid grid-cols-1 gap-2.5 pl-7">
                <select
                  value={value[test.id] ?? ""}
                  onChange={(e) => set(test.id, e.target.value || undefined)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-[14px] text-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                >
                  <option value="">Choose the result…</option>
                  {test.options.map((o) => (
                    <option key={o.id} value={o.id}>
                      {o.label}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  placeholder="What was seen (optional note, not scored)"
                  value={value[`note:${test.id}`] ?? ""}
                  onChange={(e) => set(`note:${test.id}`, e.target.value)}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-[13px] text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
                />
                {chosen?.neutral && (
                  <span className="text-[12px] text-muted-foreground">Normal result: recorded, adds no points.</span>
                )}
                {!chosen && <span className="text-[12px] text-[#C0504D]">Pick a result so it can be scored.</span>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
