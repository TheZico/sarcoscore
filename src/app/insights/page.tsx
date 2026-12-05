"use client";

import React from "react";
import { motion } from "framer-motion";
import model from "@/data/model.json";
import { useAuth } from "@/lib/auth";
import { canUseQuickCalculator } from "@/lib/rls";
import {
  MostFrequentChart,
  AgeGroupsChart,
  DiagnosticTimeChart,
} from "@/components/charts/InsightsCharts";
import {
  Database,
  Users,
  Clock,
  Activity,
  FileSpreadsheet,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import multi from "@/data/model_multi.json";
import { MODEL_VERSION } from "@/lib/evaluation";
import {
  DifferentialResultsCharts,
  ConfusionTable,
  DiseaseProfileTable,
} from "@/components/charts/DifferentialCharts";
import { cn } from "@/lib/utils";

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.75, ease: [0.22, 1, 0.36, 1] as const },
};

function formatPct(val: number | null): string {
  if (val === null || val === undefined) return "–";
  return `${Math.round(val * 100)}%`;
}

export default function InsightsPage() {
  const { user } = useAuth();
  const { stats, features } = model;
  const maxDiagYears = Number(
    (stats.diagnostic_time_months.max / 12).toFixed(1)
  );

  return (
    <div className="mx-auto max-w-[1140px] px-5 py-12 md:px-10 md:py-20 lg:px-16">
      {/* Header */}
      <motion.div {...fadeUp} className="mb-12 border-b border-border pb-8">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-2">
          Clinical Dataset Analysis · Model {MODEL_VERSION}
        </span>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl md:text-[42px] font-medium text-foreground leading-[1.14]">
              What the Data Shows
            </h1>
            <p className="mt-3 text-[17px] text-muted-foreground leading-relaxed">
              Findings from {multi.results.cases} published clinical cases of
              sarcoidosis, tuberculosis, lymphoma and other look-alikes, and
              how well the disease model tells them apart.
            </p>
          </div>
          {canUseQuickCalculator(user) ? (
            <Link
              href="/check"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-5 py-3 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              <span>Check a Patient</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : !user ? (
            <Link
              href="/login"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-5 py-3 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              <span>Login to Platform</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          ) : null}
        </div>
      </motion.div>

      {/* Summary Chips Grid */}
      <motion.div
        {...fadeUp}
        className="mb-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
      >
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Database className="h-4 w-4" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
              Cohort Size
            </span>
          </div>
          <p className="font-serif text-3xl font-medium text-foreground">
            {multi.results.cases} cases
          </p>
          <p className="mt-1 text-[14px] text-muted-foreground">
            {multi.results.per_disease.map((d) => `${d.cases} ${d.disease === "Other" ? "other" : d.disease.toLowerCase()}`).join(" · ")}
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Users className="h-4 w-4" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
              Patient Age
            </span>
          </div>
          <p className="font-serif text-3xl font-medium text-foreground">
            {stats.avg_age} yrs
          </p>
          <p className="mt-1 text-[14px] text-muted-foreground">
            Sarcoidosis patients (range {stats.age_min}–{stats.age_max} yrs)
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Activity className="h-4 w-4" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
              Sex Distribution
            </span>
          </div>
          <p className="font-serif text-3xl font-medium text-foreground">
            {stats.female} female / {stats.male} male
          </p>
          <p className="mt-1 text-[14px] text-muted-foreground">
            Among {stats.sarcoidosis_cases} confirmed sarcoidosis cases
          </p>
        </div>

        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center gap-2 text-primary mb-2">
            <Clock className="h-4 w-4" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.16em]">
              Diagnostic Delay
            </span>
          </div>
          <p className="font-serif text-3xl font-medium text-foreground">
            {stats.diagnostic_time_months.median} mo median
          </p>
          <p className="mt-1 text-[14px] text-muted-foreground">
            Mean {stats.diagnostic_time_months.avg} mo · Max{" "}
            {maxDiagYears} yrs ({stats.diagnostic_time_months.max} mo)
          </p>
        </div>
      </motion.div>

      {/* Look-Alike Diseases Chips */}
      <motion.div
        {...fadeUp}
        className="mb-12 rounded-xl border border-border bg-card/70 p-6"
      >
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-1.5">
          Differential Diagnosis Challenge
        </span>
        <h2 className="font-serif text-xl font-medium text-foreground mb-3">
          {stats.lookalike_diseases.length} Look-Alike Diseases in the Comparison
          Cohort
        </h2>
        <div className="flex flex-wrap gap-2">
          {stats.lookalike_diseases.map((disease) => (
            <span
              key={disease}
              className="inline-flex items-center rounded-lg border border-border bg-background px-3.5 py-1.5 text-[14px] font-medium text-foreground"
            >
              {disease}
            </span>
          ))}
        </div>
      </motion.div>

      {/* Differential model: Sarcoidosis vs TB vs Lymphoma */}
      <motion.section {...fadeUp} className="mb-12 rounded-2xl border border-border bg-card p-6 md:p-8">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-1">
          Disease Model · Main Result
        </span>
        <h2 className="font-serif text-2xl md:text-3xl font-medium text-foreground mb-1">
          Sarcoidosis vs. Tuberculosis vs. Lymphoma
        </h2>
        <p className="text-[14px] text-muted-foreground mb-6">
          {multi.results.cases} published cases ({multi.results.per_disease.map((d) => `${d.cases} ${d.disease === "Other" ? "other look-alikes" : d.disease.toLowerCase()}`).join(", ")}).
          Leave-one-out test: the right disease was picked {Math.round(multi.results.accuracy * 100)}% of the time
          (balanced accuracy {Math.round(multi.results.balanced_accuracy * 100)}%).
        </p>
        <DifferentialResultsCharts />

        <h3 className="font-serif text-xl font-medium text-foreground mt-10 mb-3">What the model answered vs. the real diagnosis</h3>
        <ConfusionTable />

        <h3 className="font-serif text-xl font-medium text-foreground mt-10 mb-3">How often each finding appears in each disease</h3>
        <DiseaseProfileTable />

        <div className="mt-8 rounded-xl border border-[#E3A21A]/40 bg-[#E3A21A]/[0.08] p-5">
          <span className="block text-[13px] font-semibold text-foreground mb-2">Read these results with care</span>
          <ul className="list-disc pl-5 space-y-1 text-[13px] text-muted-foreground">
            {multi.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      </motion.section>

      {/* Chart 1: Most frequent findings in sarcoidosis */}
      <motion.section
        {...fadeUp}
        className="mb-12 rounded-2xl border border-border bg-card p-6 md:p-8"
      >
        <div className="mb-6">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-1">
            Chart 1 · Clinical Presentation
          </span>
          <h2 className="font-serif text-2xl md:text-3xl font-medium text-foreground">
            Most Frequent Findings in Sarcoidosis (Top 10)
          </h2>
          <p className="mt-1 text-[15px] text-muted-foreground">
            Number of confirmed sarcoidosis patients presenting with each finding
            out of {stats.sarcoidosis_cases} cases.
          </p>
        </div>
        <MostFrequentChart />
      </motion.section>

      {/* Charts 3 & 4 Side by Side: Age Groups & Time to Diagnosis */}
      <div className="mb-12 grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.section
          {...fadeUp}
          className="rounded-2xl border border-border bg-card p-6 md:p-8"
        >
          <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-1">
            Chart 3 · Demographics
          </span>
          <h2 className="font-serif text-2xl font-medium text-foreground mb-1">
            Age Groups at Presentation
          </h2>
          <p className="text-[14px] text-muted-foreground mb-6">
            Distribution across age brackets (mean {stats.avg_age} years).
          </p>
          <AgeGroupsChart />
        </motion.section>

        <motion.section
          {...fadeUp}
          className="rounded-2xl border border-border bg-card p-6 md:p-8"
        >
          <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-1">
            Chart 4 · Diagnostic Delay
          </span>
          <h2 className="font-serif text-2xl font-medium text-foreground mb-1">
            Time to Diagnosis per Patient (Months)
          </h2>
          <p className="text-[14px] text-muted-foreground mb-6">
            One bar per patient with a dashed median line at{" "}
            {stats.diagnostic_time_months.median} months (max{" "}
            {stats.diagnostic_time_months.max} months / {maxDiagYears} years).
          </p>
          <DiagnosticTimeChart />
        </motion.section>
      </div>

      {/* Required Footer Note on Insights Page */}
      <div className="rounded-xl border border-border bg-card/60 px-6 py-4 text-center text-[14px] font-medium text-muted-foreground">
        Pilot dataset of published case reports. Validation with more cases is
        planned.
      </div>
    </div>
  );
}

