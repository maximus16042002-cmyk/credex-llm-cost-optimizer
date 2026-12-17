import { Suspense } from "react";
import WorkloadForm from "@/components/WorkloadForm";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10">
      <h1 className="text-3xl font-bold text-slate-900">How much could you save on your LLM bill?</h1>
      <p className="mt-2 mb-8 text-slate-700">
        Describe each thing you use an LLM for. We compare it against published prices from six
        providers and show which cheaper models and pricing options fit.
      </p>
      <Suspense fallback={<p className="text-slate-600">Loading the form…</p>}>
        <WorkloadForm />
      </Suspense>
    </main>
  );
}
