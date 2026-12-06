"use client";

import React from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import model from "@/data/model.json";
import multi from "@/data/model_multi.json";
import { DiseaseProfileTable } from "@/components/charts/DifferentialCharts";

const multiCases = multi.results.cases;
const multiAcc = Math.round(multi.results.accuracy * 100);
import { useAuth } from "@/lib/auth";
import { canUseQuickCalculator } from "@/lib/rls";
import {
  BookOpen,
  Table2,
  ClipboardList,
  FlaskConical,
  Percent,
  Aperture,
  Image as ImageIcon,
  FolderSearch,
  AlertTriangle,
  ArrowRight,
} from "lucide-react";

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-40px" },
  transition: { duration: 0.65, ease: [0.22, 1, 0.36, 1] as const },
};

export default function MethodPage() {
  const { user } = useAuth();
  const baseChancePct = Math.round(model.pretest_probability * 100);

  return (
    <div className="mx-auto max-w-[1140px] px-5 py-12 md:px-10 md:py-20 lg:px-16">
      {/* Page Header */}
      <motion.div {...fadeUp} className="mb-12 border-b border-border pb-8">
        <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-2">
          Disease Model · Plain-Language Guide
        </span>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl">
            <h1 className="font-serif text-3xl md:text-[42px] font-medium text-foreground leading-[1.14]">
              How It Works
            </h1>
            <p className="mt-3 text-[17px] text-muted-foreground leading-relaxed">
              SarcoScore uses a{" "}
              <strong className="font-semibold text-foreground">
                disease model
              </strong>{" "}
              built from published case reports to compare a patient&apos;s
              findings with sarcoidosis, tuberculosis and lymphoma, and show
              the chance of each (the three add up to 100%).
            </p>
          </div>
          {canUseQuickCalculator(user) ? (
            <Link
              href="/check"
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-primary px-5 py-3 text-[15px] font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              <span>Check a patient</span>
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

      <div className="space-y-8">
        {/* 1. Where the data comes from & 2. How the data is organized */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* 1. Where the data comes from */}
          <motion.section
            {...fadeUp}
            className="lg:col-span-7 rounded-2xl border border-border bg-card p-6 md:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary border border-primary/20">
                  <BookOpen className="h-5 w-5" />
                </span>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                    01 · Data Collection
                  </span>
                  <h2 className="font-serif text-2xl font-medium text-foreground">
                    Where the data comes from
                  </h2>
                </div>
              </div>

              <p className="text-[16px] leading-relaxed text-foreground/90">
                We collected published case reports of sarcoidosis,
                tuberculosis and lymphoma from public scientific sources (PubMed
                and Google Scholar). For each case we recorded age, symptoms,
                examination, test results and the final confirmed disease, so
                the model can learn how each disease presents.
              </p>
            </div>

            <div className="mt-6 rounded-xl border border-primary/25 bg-primary/[0.06] px-4 py-3.5 text-[15px] font-medium text-foreground">
              Sample: <strong>{multiCases}</strong> cases (
              {multi.results.per_disease.map((d, i) => (
                <span key={d.disease}>
                  {i > 0 ? ", " : ""}
                  <strong>{d.cases}</strong> {d.disease.toLowerCase()}
                </span>
              ))}
              ).
            </div>
          </motion.section>

          {/* 2. How the data is organized */}
          <motion.section
            {...fadeUp}
            className="lg:col-span-5 rounded-2xl border border-border bg-card p-6 md:p-8 flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 mb-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary/12 text-primary border border-primary/20">
                  <Table2 className="h-5 w-5" />
                </span>
                <div>
                  <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary">
                    02 · Structure
                  </span>
                  <h2 className="font-serif text-2xl font-medium text-foreground">
                    How the data is organized
                  </h2>
                </div>
              </div>

              <p className="text-[16px] leading-relaxed text-foreground/90 mb-5">
                Symptoms and findings are recorded as yes/no. Lab tests are
                recorded as numbers. Age and time to diagnosis are numbers.
              </p>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-2.5 text-[14px]">
                <span className="text-foreground font-medium">
                  Symptoms &amp; findings
                </span>
                <span className="rounded-md bg-primary/12 px-2.5 py-0.5 text-[12px] font-semibold text-primary">
                  Yes / No
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-2.5 text-[14px]">
                <span className="text-foreground font-medium">Lab tests</span>
                <span className="rounded-md bg-[#2E6DA4]/12 px-2.5 py-0.5 text-[12px] font-semibold text-[#2E6DA4]">
                  Numbers
                </span>
              </div>
              <div className="flex items-center justify-between rounded-xl border border-border bg-background px-4 py-2.5 text-[14px]">
                <span className="text-foreground font-medium">
                  Age &amp; time to diagnosis
                </span>
                <span className="rounded-md bg-[#2E6DA4]/12 px-2.5 py-0.5 text-[12px] font-semibold text-[#2E6DA4]">
                  Numbers
                </span>
              </div>
            </div>
          </motion.section>
        </div>

        {/* 3-5. How the disease model learns, answers and was tested */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.section
            {...fadeUp}
            className="rounded-2xl border border-border bg-card p-6 md:p-7 flex flex-col justify-between"
          >
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-1">
                03 · Learning
              </span>
              <h2 className="font-serif text-2xl font-medium text-foreground mb-3">
                How it learns
              </h2>
              <p className="text-[16px] leading-relaxed text-foreground/90">
                For each disease (sarcoidosis, tuberculosis and lymphoma) the model counts how often each symptom, abnormal lab and test result is seen in that disease&apos;s published cases, and turns it into points: a finding seen twice as often in one disease as on average gives it +1 point. This is a Naive Bayes model. Where a disease has few records for a finding (and for scan and biopsy results, which have no case data yet), a rough expert starting value fills the gap.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-border/70 flex items-center justify-between text-[13px] text-muted-foreground">
              <span>Findings used</span>
              <span className="font-semibold text-foreground">{multi.features.length}</span>
            </div>
          </motion.section>
          <motion.section
            {...fadeUp}
            className="rounded-2xl border border-border bg-card p-6 md:p-7 flex flex-col justify-between"
          >
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-1">
                04 · Answering
              </span>
              <h2 className="font-serif text-2xl font-medium text-foreground mb-3">
                How it answers
              </h2>
              <p className="text-[16px] leading-relaxed text-foreground/90">
                Every patient starts with the three diseases equal at 33% each. The doctor enters everything and presses Calculate. Each finding adds its points to each disease; every extra point doubles the odds. Lab points are scaled by how far the value is outside the normal range (1/3, 2/3 or full). Normal labs and normal / negative test results add 0. The three percentages always add up to 100%.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-border/70 flex items-center justify-between text-[13px] text-muted-foreground">
              <span>Starting chance</span>
              <span className="font-semibold text-foreground">33% each</span>
            </div>
          </motion.section>
          <motion.section
            {...fadeUp}
            className="rounded-2xl border border-border bg-card p-6 md:p-7 flex flex-col justify-between"
          >
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-1">
                05 · Testing
              </span>
              <h2 className="font-serif text-2xl font-medium text-foreground mb-3">
                How it was tested
              </h2>
              <p className="text-[16px] leading-relaxed text-foreground/90">
                Leave-one-out cross-validation: each case was predicted by a model built without it, so no case was graded by a model that had already seen it. The right disease was picked {multiAcc}% of the time across {multiCases} cases.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-border/70 flex items-center justify-between text-[13px] text-muted-foreground">
              <span>Overall accuracy</span>
              <span className="font-semibold text-foreground">{multiAcc}%</span>
            </div>
          </motion.section>
        </div>

        {/* 6. Disease profiles */}
        <motion.section {...fadeUp} className="rounded-2xl border border-border bg-card p-6 md:p-8">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-1">
            06 · What the model learned
          </span>
          <h2 className="font-serif text-2xl md:text-3xl font-medium text-foreground mb-4">
            How often each finding appears in each disease
          </h2>
          <DiseaseProfileTable />
        </motion.section>

        {/* 7. How the project fits together (the team's camera analogy, as a simple 3-part graphic) */}
        <motion.section
          {...fadeUp}
          className="rounded-2xl border border-border bg-card p-6 md:p-8"
        >
          <div className="mb-6">
            <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-1">
              07 · Camera Analogy
            </span>
            <h2 className="font-serif text-2xl md:text-3xl font-medium text-foreground">
              How the project fits together
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-stretch">
            {/* Part 1: Research is the scene */}
            <div className="md:col-span-3 rounded-xl border border-border bg-background p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                    1 · The Scene
                  </span>
                  <FolderSearch className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-serif text-xl font-medium text-foreground mb-2">
                  Research
                </h3>
                <p className="text-[15px] leading-relaxed text-foreground/90">
                  <strong>Research</strong> is the scene: the collected cases.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-border/70 text-[12px] text-muted-foreground">
                {model.stats.total_cases} published cases ({model.stats.sarcoidosis_cases} sarcoidosis, {model.stats.other_cases} look-alikes)
              </div>
            </div>

            {/* Arrow 1 -> 2 */}
            <div className="hidden md:flex md:col-span-1 items-center justify-center text-primary">
              <ArrowRight className="h-6 w-6" />
            </div>

            {/* Part 2: The scoring model is the lens */}
            <div className="md:col-span-3 rounded-xl border border-primary/35 bg-primary/[0.06] p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                    2 · The Lens
                  </span>
                  <Aperture className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-serif text-xl font-medium text-foreground mb-2">
                  The disease model
                </h3>
                <p className="text-[15px] leading-relaxed text-foreground/90">
                  <strong>The disease model</strong> is the lens: it processes
                  the data.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-primary/20 text-[12px] text-muted-foreground">
                Points model ({multi.features.length} scored findings ·{" "}
                {multi.classes.length} diseases)
              </div>
            </div>

            {/* Arrow 2 -> 3 */}
            <div className="hidden md:flex md:col-span-1 items-center justify-center text-primary">
              <ArrowRight className="h-6 w-6" />
            </div>

            {/* Part 3: The platform is the photograph */}
            <div className="md:col-span-3 rounded-xl border border-border bg-background p-5 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/12 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-primary">
                    3 · The Photograph
                  </span>
                  <ImageIcon className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-serif text-xl font-medium text-foreground mb-2">
                  The platform
                </h3>
                <p className="text-[15px] leading-relaxed text-foreground/90">
                  <strong>The platform</strong> is the photograph: it shows the
                  result in a clear, usable way.
                </p>
              </div>
              <div className="mt-4 pt-3 border-t border-border/70 text-[12px] text-muted-foreground">
                Likelihood % with transparent item-by-item breakdown
              </div>
            </div>
          </div>
        </motion.section>

        {/* 8. Limitations */}
        <motion.section
          id="limitations"
          {...fadeUp}
          className="rounded-2xl border border-[#E3A21A]/45 bg-[#E3A21A]/[0.08] p-6 md:p-8"
        >
          <div className="flex flex-col sm:flex-row items-start gap-4">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#E3A21A]/20 text-[#9A6B08]">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9A6B08] mb-1">
                08 · Prototype Scope
              </span>
              <h2 className="font-serif text-2xl font-medium text-foreground mb-2">
                Limitations
              </h2>
              <p className="text-[16px] leading-relaxed text-foreground/90">
                This is a research prototype with small-sample testing based on{" "}
                <strong>{multiCases}</strong> published cases. It
                is not a diagnosis, and biopsy is still required. Findings that
                appear rarely in the dataset rest on very few cases, and broader
                clinical validation with more cases is planned. When new cases
                are added, the team regenerates the model file and the site
                updates from it.
              </p>
              <ul className="mt-3 list-disc pl-5 space-y-1 text-[14px] text-foreground/80">
                {multi.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        </motion.section>
      </div>
    </div>
  );
}
