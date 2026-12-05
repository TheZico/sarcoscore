"use client";

import React from "react";
import { cn } from "@/lib/utils";
import { EvalLab, labStatus } from "@/lib/evaluation";

interface LabInputProps {
  lab: EvalLab;
  rawValue: string;
  onChange: (id: string, value: string) => void;
}

export function LabInput({ lab, rawValue, onChange }: LabInputProps) {
  const numericVal = rawValue.trim() === "" ? undefined : Number.parseFloat(rawValue);
  const isValidNumber = numericVal !== undefined && !Number.isNaN(numericVal) && numericVal >= 0;
  const status = isValidNumber ? labStatus(lab, numericVal) : null;
  const abnormal = status === "High" || status === "Low";

  return (
    <div
      className={cn(
        "rounded-lg border p-4 transition-colors",
        abnormal
          ? "border-[#C0504D]/45 bg-[#C0504D]/[0.04]"
          : isValidNumber
          ? "border-primary/40 bg-background"
          : "border-border bg-background/80"
      )}
    >
      <div className="mb-2">
        <label htmlFor={`lab-${lab.id}`} className="block text-[15px] font-semibold text-foreground">
          {lab.label}
        </label>
        <span className="block text-[12px] text-muted-foreground">
          Normal: {lab.low}–{lab.high} {lab.unit}
        </span>
      </div>

      <div className="relative mt-2 flex items-center">
        <input
          id={`lab-${lab.id}`}
          type="number"
          step="any"
          min="0"
          inputMode="decimal"
          placeholder="Not done"
          value={rawValue}
          onChange={(e) => onChange(lab.id, e.target.value)}
          className="w-full rounded-lg border border-border bg-background px-3.5 py-2 pr-20 text-[15px] font-medium text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
        />
        <span className="pointer-events-none absolute right-3 text-[12px] font-medium text-muted-foreground">
          {lab.unit}
        </span>
      </div>

      {status && (
        <div className={cn("mt-2 text-[12px] font-medium", abnormal ? "text-[#C0504D]" : "text-muted-foreground")}>
          {status === "Normal" ? "Within normal range" : status}
        </div>
      )}
    </div>
  );
}
