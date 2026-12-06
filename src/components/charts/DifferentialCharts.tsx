"use client";

import React from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
  LabelList,
} from "recharts";
import multi from "@/data/model_multi.json";

const COLORS = multi.colors as Record<string, string>;
const tooltipStyle = {
  backgroundColor: "#F7F4EC",
  borderColor: "#DFD9C8",
  borderRadius: "8px",
  fontSize: "13px",
  color: "#22302E",
};

function MetricChart({ metric, label, asPct }: { metric: "sensitivity" | "specificity" | "auc"; label: string; asPct: boolean }) {
  const data = multi.results.per_disease.map((d) => ({
    disease: d.disease,
    value: d[metric],
    shown: asPct ? `${Math.round(d[metric] * 100)}%` : d[metric].toFixed(2),
  }));
  return (
    <div>
      <span className="block text-[13px] font-semibold text-foreground mb-2">{label}</span>
      <div className="h-[200px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 52, left: 8, bottom: 4 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#DFD9C8" horizontal={false} />
            <XAxis type="number" domain={[0, 1]} tick={{ fill: "#6B7876", fontSize: 11 }} stroke="#DFD9C8"
              tickFormatter={(v: number) => (asPct ? `${Math.round(v * 100)}%` : v.toFixed(1))} />
            <YAxis type="category" dataKey="disease" width={96} tick={{ fill: "#22302E", fontSize: 12 }} stroke="#DFD9C8" />
            <Tooltip contentStyle={tooltipStyle} formatter={(_v: number, _n: string, p: { payload?: { shown: string } }) => [p?.payload?.shown ?? "", label]} />
            <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
              {data.map((d) => (
                <Cell key={d.disease} fill={COLORS[d.disease]} />
              ))}
              <LabelList dataKey="shown" position="right" style={{ fill: "#22302E", fontSize: 12, fontWeight: 600 }} />
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function DifferentialResultsCharts() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
      <MetricChart metric="sensitivity" label="Found (sensitivity)" asPct />
      <MetricChart metric="specificity" label="Correctly ruled out (specificity)" asPct />
      <MetricChart metric="auc" label="Ranking ability (AUC)" asPct={false} />
    </div>
  );
}

export function ConfusionTable() {
  const { rows_actual, cols_predicted, matrix } = multi.results.confusion;
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-background">
      <table className="w-full text-[14px] border-collapse">
        <thead>
          <tr className="border-b border-border bg-card/70 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="py-3 px-4 text-left">Real diagnosis ↓ / Model answer →</th>
            {cols_predicted.map((c) => (
              <th key={c} className="py-3 px-4 text-right">{c}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {rows_actual.map((r, i) => {
            const rowTotal = matrix[i].reduce((a, b) => a + b, 0);
            return (
              <tr key={r}>
                <td className="py-3 px-4 font-medium text-foreground">
                  <span className="inline-block h-2.5 w-2.5 rounded-full mr-2 align-middle" style={{ backgroundColor: COLORS[r] }} />
                  {r} <span className="text-muted-foreground font-normal">({rowTotal})</span>
                </td>
                {matrix[i].map((v, j) => (
                  <td key={j} className={`py-3 px-4 text-right tabular-nums ${i === j ? "font-semibold text-foreground bg-primary/[0.07]" : "text-muted-foreground"}`}>
                    {v}
                  </td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

export function DiseaseProfileTable() {
  const classes = multi.classes;
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-background">
      <table className="w-full text-[14px] border-collapse">
        <thead>
          <tr className="border-b border-border bg-card/70 text-[12px] font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="py-3 px-4 text-left">Finding</th>
            {classes.map((c) => (
              <th key={c} className="py-3 px-4 text-right" style={{ color: COLORS[c] }}>
                {c} points
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {multi.features.map((f) => (
            <tr key={f.id} className="hover:bg-card/40 transition-colors">
              <td className="py-2.5 px-4 font-medium text-foreground">
                {f.label}
                <span className="ml-2 text-[11px] text-muted-foreground">{f.group}</span>
              </td>
              {classes.map((c) => {
                const v = (f.points as Record<string, number>)[c];
                return (
                  <td key={c} className={`py-2.5 px-4 text-right tabular-nums ${v > 0 ? "text-foreground font-semibold" : "text-muted-foreground"}`}>
                    {v > 0 ? "+" : ""}
                    {v.toFixed(1)}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="px-4 py-2.5 text-[12px] text-muted-foreground border-t border-border">
        Points each finding adds to each disease (+1 doubles the odds). Normal results add 0. Scan, biopsy, eye and
        heart results have no case data yet, so their points are expert estimates.
      </p>
    </div>
  );
}
