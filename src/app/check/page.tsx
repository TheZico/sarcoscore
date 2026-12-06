"use client";

import React, { useState, useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/lib/auth";
import { canUseQuickCalculator } from "@/lib/rls";
import { SymptomGroup } from "@/components/SymptomGroup";
import { LabInput } from "@/components/LabInput";
import { DifferentialCard } from "@/components/DifferentialCard";
import { TestsPicker } from "@/components/TestsPicker";
import { evaluate, EVAL_FINDINGS, EVAL_LABS, GROUP_ORDER, DISEASE_COLORS, TestResults, Evaluation } from "@/lib/evaluation";
import { RotateCcw, Sparkles, ChevronUp, X, Calculator } from "lucide-react";

type Preset = { name: string; symptoms: string[]; labs: Record<string, string>; tests: TestResults };

const PRESETS: Preset[] = [
  {
    name: "Typical sarcoidosis",
    symptoms: ["cough", "dyspnea", "skin", "joint_bone"],
    labs: { ace: "110" },
    tests: { cxr: "bilateral_hilar", tb_test: "negative" },
  },
  {
    name: "Typical TB",
    symptoms: ["fever", "night_sweats", "weight_loss", "cough"],
    labs: { esr: "70" },
    tests: { tb_test: "positive", cxr: "cavitation" },
  },
  {
    name: "Typical lymphoma",
    symptoms: ["lymph_nodes", "spleen", "night_sweats", "itching"],
    labs: { ldh: "600" },
    tests: { ct: "bulky_mass" },
  },
];

function toNumbers(labStrings: Record<string, string>) {
  const record: Record<string, number | undefined> = {};
  for (const [id, raw] of Object.entries(labStrings)) {
    const parsed = raw.trim() === "" ? undefined : Number.parseFloat(raw);
    record[id] = parsed === undefined || Number.isNaN(parsed) ? undefined : parsed;
  }
  return record;
}

export default function CheckPatientPage() {
  const { user, ready } = useAuth();
  const router = useRouter();
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([]);
  const [labStrings, setLabStrings] = useState<Record<string, string>>({});
  const [tests, setTests] = useState<TestResults>({});
  const [result, setResult] = useState<Evaluation | null>(null);
  const [calcKey, setCalcKey] = useState("");
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);

  useEffect(() => {
    if (!ready) return;
    if (!user) router.replace("/login");
    else if (user.role === "patient") router.replace("/my-health");
  }, [ready, user, router]);

  const groups = useMemo(
    () =>
      GROUP_ORDER.map((g) => ({ groupName: g, features: EVAL_FINDINGS.filter((f) => f.group === g) })).filter(
        (g) => g.features.length > 0
      ),
    []
  );

  const inputKey = JSON.stringify([selectedSymptoms, labStrings, tests]);
  const stale = result !== null && calcKey !== inputKey;
  const missingResult = Object.keys(tests).some((k) => k.startsWith("done:") && !tests[k.slice(5)]);

  const handleCalculate = () => {
    setResult(evaluate(selectedSymptoms, toNumbers(labStrings), tests));
    setCalcKey(inputKey);
    if (typeof window !== "undefined" && window.innerWidth < 1024) setMobileSheetOpen(true);
  };

  const presetLabels = useMemo(
    () =>
      PRESETS.map((p) => {
        const e = evaluate(p.symptoms, toNumbers(p.labs), p.tests);
        return `${p.name} (${e.topDisease} ${Math.round(e.probability * 100)}%)`;
      }),
    []
  );

  const handleToggleSymptom = (id: string) =>
    setSelectedSymptoms((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleClearAll = () => {
    setSelectedSymptoms([]);
    setLabStrings({});
    setTests({});
    setResult(null);
    setCalcKey("");
  };

  const handleLoadPreset = (p: Preset) => {
    setSelectedSymptoms([...p.symptoms]);
    setLabStrings({ ...p.labs });
    setTests({ ...p.tests });
    setResult(null);
  };

  if (!ready || !canUseQuickCalculator(user)) return null;

  const topColor = result ? DISEASE_COLORS[result.topDisease] : undefined;

  const calcButton = (
    <button
      type="button"
      onClick={handleCalculate}
      className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-5 py-3.5 text-[16px] font-semibold text-primary-foreground shadow-sm hover:opacity-90 transition-opacity"
    >
      <Calculator className="h-5 w-5" />
      Calculate score
    </button>
  );

  return (
    <div className="mx-auto max-w-[1140px] px-5 pt-10 pb-28 lg:pb-16 md:px-10 md:pt-14 lg:px-16">
      <div className="hidden print:block mb-6 pb-4 border-b border-gray-300">
        <h1 className="font-serif text-2xl font-bold">SarcoScore — Differential Evaluation Summary</h1>
        <p className="text-sm text-gray-600 mt-1">Research prototype. It ranks likely diseases; it does not diagnose.</p>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] as const }}
        className="mb-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6 border-b border-border pb-6"
      >
        <div className="max-w-2xl">
          <span className="block text-[11px] font-semibold uppercase tracking-[0.16em] text-primary mb-2">
            SARCOSCORE · CHECKER
          </span>
          <h1 className="font-serif text-3xl md:text-[40px] font-medium text-foreground leading-[1.15]">Check a patient</h1>
          <p className="mt-2.5 text-[16px] text-muted-foreground leading-relaxed">
            Tick the patient&apos;s symptoms, enter lab values and test / scan results, then press{" "}
            <strong>Calculate score</strong>. You get the chance of sarcoidosis, tuberculosis and lymphoma, adding up to
            100%, with the points each finding gave.
          </p>
        </div>

        <div className="no-print flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-[12px] font-medium text-muted-foreground mr-1">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Presets:
          </span>
          {PRESETS.map((p, i) => (
            <button
              key={p.name}
              type="button"
              onClick={() => handleLoadPreset(p)}
              className="rounded-lg border border-border bg-card/80 px-3 py-1.5 text-[12px] font-medium text-foreground hover:border-primary/50 hover:bg-card transition-colors"
            >
              {presetLabels[i]}
            </button>
          ))}
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-3 py-1.5 text-[12px] font-medium text-foreground hover:border-primary/40 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5 text-muted-foreground" />
            Clear all
          </button>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-7 space-y-5 no-print">
          {groups.map(({ groupName, features }) => (
            <SymptomGroup
              key={groupName}
              groupName={groupName}
              features={features}
              selectedIds={selectedSymptoms}
              onToggle={handleToggleSymptom}
            />
          ))}

          <div className="rounded-xl border border-border bg-card/65 p-5 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-border/80">
              <h2 className="font-serif text-[22px] font-medium text-foreground leading-snug">Lab tests</h2>
              <span className="text-[13px] text-muted-foreground">Leave empty if not done. Normal values add 0 points.</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {EVAL_LABS.map((lab) => (
                <LabInput
                  key={lab.id}
                  lab={lab}
                  rawValue={labStrings[lab.id] ?? ""}
                  onChange={(id, v) => setLabStrings((prev) => ({ ...prev, [id]: v }))}
                />
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-border bg-card/65 p-5 md:p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 pb-3 border-b border-border/80">
              <h2 className="font-serif text-[22px] font-medium text-foreground leading-snug">Investigations &amp; scans</h2>
              <span className="text-[13px] text-muted-foreground">Tick a test, then choose its result</span>
            </div>
            <TestsPicker value={tests} onChange={setTests} />
          </div>

          <div className="space-y-2">
            {missingResult && (
              <p className="text-[13px] text-[#C0504D]">Some ticked tests have no result chosen; they will not be scored.</p>
            )}
            {calcButton}
          </div>

          <div className="flex items-center justify-between rounded-xl border border-border bg-card/40 px-5 py-4">
            <span className="text-[13px] text-muted-foreground">No data leaves the browser, and nothing is saved.</span>
            <button
              type="button"
              onClick={handleClearAll}
              className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-background px-4 py-2 text-[14px] font-medium text-foreground hover:bg-card transition-colors"
            >
              <RotateCcw className="h-4 w-4 text-muted-foreground" />
              <span>Clear all</span>
            </button>
          </div>
        </div>

        <div className="lg:col-span-5 lg:sticky lg:top-24">
          {result ? (
            <DifferentialCard result={result} stale={stale} onClearAll={handleClearAll} showPrint />
          ) : (
            <div className="rounded-2xl border border-dashed border-border bg-card/50 p-7 text-center">
              <Calculator className="mx-auto h-8 w-8 text-primary" />
              <h2 className="mt-3 font-serif text-2xl font-medium text-foreground">No score yet</h2>
              <p className="mt-2 text-[14px] text-muted-foreground">
                Enter everything on the left, then press <strong>Calculate score</strong>.
              </p>
              <div className="mt-5 no-print">{calcButton}</div>
            </div>
          )}
        </div>
      </div>

      <div className="no-print lg:hidden fixed bottom-0 inset-x-0 z-40">
        <button
          type="button"
          onClick={() => (result ? setMobileSheetOpen(true) : handleCalculate())}
          className="flex w-full items-center justify-between border-t border-border bg-background/95 backdrop-blur-md px-5 py-3.5 shadow-mockup focus:outline-none"
          aria-label="Expand full result"
        >
          <div className="text-left">
            {!result ? (
              <span className="text-[14px] font-semibold text-primary">Tap to calculate score</span>
            ) : (
              <span className="font-serif text-2xl font-semibold leading-none" style={{ color: topColor }}>
                {result.topDisease} {Math.round(result.probability * 100)}%
              </span>
            )}
            <span className="block text-[11px] text-muted-foreground mt-1">
              {stale ? "Inputs changed: press Calculate again" : "Sarcoidosis · TB · Lymphoma"}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 rounded-lg bg-card px-3 py-1.5 text-[12px] font-medium text-foreground border border-border">
            <span>Details</span>
            <ChevronUp className="h-4 w-4 text-primary" />
          </span>
        </button>
      </div>

      <AnimatePresence>
        {mobileSheetOpen && (
          <div className="no-print lg:hidden fixed inset-0 z-50 flex flex-col justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setMobileSheetOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            />
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] as const }}
              className="relative z-10 max-h-[88vh] overflow-y-auto rounded-t-2xl border-t border-border bg-background p-4 shadow-2xl"
            >
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="text-[12px] font-semibold uppercase tracking-[0.14em] text-primary">Full Result</span>
                <button
                  type="button"
                  onClick={() => setMobileSheetOpen(false)}
                  className="inline-flex items-center gap-1 rounded-lg border border-border bg-card px-2.5 py-1 text-[13px] font-medium text-foreground"
                >
                  <span>Close</span>
                  <X className="h-4 w-4" />
                </button>
              </div>
              {result && <DifferentialCard
                result={result}
                stale={stale}
                onClearAll={() => {
                  handleClearAll();
                  setMobileSheetOpen(false);
                }}
              />}
              {stale && <div className="mt-3">{calcButton}</div>}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
