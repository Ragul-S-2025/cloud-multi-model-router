"use client";

import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Sparkles,
  Send,
  Loader2,
  Cpu,
  Clock,
  Coins,
  Info,
  CheckCircle2,
} from "lucide-react";
import { routePrompt } from "@/services/routerService";
import { ApiError } from "@/services/apiClient";
import { ErrorAlert } from "@/components/ui/StateCards";
import {
  formatInr,
  formatLatency,
  formatNumber,
  formatUsd,
} from "@/lib/format";
import type { RoutingResponse } from "@/types/api";

const routerFormSchema = z.object({
  prompt: z
    .string()
    .trim()
    .min(1, "Prompt is required")
    .max(10000, "Prompt must be at most 10,000 characters"),
  preferred_provider: z.enum(["auto", "gemini", "openrouter"]),
  max_cost_usd: z
    .string()
    .optional()
    .refine(
      (val) => !val || (!Number.isNaN(Number(val)) && Number(val) > 0),
      "Max budget must be greater than 0"
    ),
  max_output_tokens: z
    .number()
    .int()
    .min(1, "Must be at least 1")
    .max(8192, "Cannot exceed 8192"),
  explain: z.boolean(),
});

type RouterFormValues = z.infer<typeof routerFormSchema>;

export default function RouterPage() {
  const [result, setResult] = useState<RoutingResponse | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RouterFormValues>({
    resolver: zodResolver(routerFormSchema),
    defaultValues: {
      prompt: "",
      preferred_provider: "auto",
      max_cost_usd: "",
      max_output_tokens: 512,
      explain: true,
    },
  });

  const onSubmit = async (values: RouterFormValues) => {
    setApiError(null);
    try {
      const response = await routePrompt({
        prompt: values.prompt,
        preferred_provider:
          values.preferred_provider === "auto"
            ? null
            : values.preferred_provider,
        max_cost_usd: values.max_cost_usd
          ? Number(values.max_cost_usd)
          : null,
        max_output_tokens: values.max_output_tokens,
        explain: values.explain,
      });
      setResult(response);
    } catch (err) {
      setApiError(
        err instanceof ApiError ? err.message : "Failed to route request."
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
          AI Model Router
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Submit a prompt for adaptive cost-aware routing across Gemini and
          OpenRouter with automatic fallback.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <form
          onSubmit={handleSubmit(onSubmit)}
          className="space-y-5 rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-6 lg:col-span-5"
        >
          <div>
            <label className="block text-xs font-medium text-zinc-300">
              Prompt
            </label>
            <textarea
              rows={6}
              {...register("prompt")}
              placeholder="Enter your prompt to route..."
              className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 p-3.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-500 focus:outline-none"
            />
            {errors.prompt && (
              <p className="mt-1 text-xs text-rose-400">
                {errors.prompt.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Routing Mode / Provider
              </label>
              <select
                {...register("preferred_provider")}
                className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 focus:border-indigo-500 focus:outline-none"
              >
                <option value="auto">Automatic (Cost-Aware)</option>
                <option value="gemini">Gemini</option>
                <option value="openrouter">OpenRouter</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Max Budget (USD)
              </label>
              <input
                type="number"
                step="0.0001"
                min="0.0001"
                {...register("max_cost_usd")}
                placeholder="Optional (e.g. 0.01)"
                className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-indigo-500 focus:outline-none"
              />
              {errors.max_cost_usd && (
                <p className="mt-1 text-xs text-rose-400">
                  {errors.max_cost_usd.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium text-zinc-300">
                Max Output Tokens
              </label>
              <input
                type="number"
                {...register("max_output_tokens", { valueAsNumber: true })}
                className="mt-1.5 w-full rounded-xl border border-zinc-800 bg-zinc-950 px-3 py-2.5 text-sm text-zinc-100 focus:border-indigo-500 focus:outline-none"
              />
              {errors.max_output_tokens && (
                <p className="mt-1 text-xs text-rose-400">
                  {errors.max_output_tokens.message}
                </p>
              )}
            </div>

            <div className="flex items-end pb-2">
              <label className="flex cursor-pointer items-center gap-2.5 text-xs text-zinc-300">
                <input
                  type="checkbox"
                  {...register("explain")}
                  className="h-4 w-4 rounded border-zinc-700 bg-zinc-950 text-indigo-600 focus:ring-indigo-500"
                />
                <span>Include routing explanation</span>
              </label>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Routing prompt...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Route Request</span>
              </>
            )}
          </button>
        </form>

        <div className="space-y-5 lg:col-span-7">
          {apiError && <ErrorAlert message={apiError} />}

          {isSubmitting && (
            <div className="flex min-h-72 items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-8">
              <div className="flex flex-col items-center gap-3 text-sm text-zinc-400">
                <Loader2 className="h-6 w-6 animate-spin text-indigo-400" />
                <span>Evaluating models, budget, and executing request...</span>
              </div>
            </div>
          )}

          {!isSubmitting && !result && !apiError && (
            <div className="flex min-h-72 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/20 p-8 text-center">
              <Sparkles className="h-8 w-8 text-zinc-600" />
              <p className="mt-3 text-sm font-medium text-zinc-300">
                Ready to route
              </p>
              <p className="mt-1 max-w-sm text-xs text-zinc-500">
                Submit a prompt on the left to inspect the selected provider,
                model, token consumption, cost, latency, and routing decision.
              </p>
            </div>
          )}

          {!isSubmitting && result && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                    <Cpu className="h-3.5 w-3.5 text-indigo-400" />
                    <span>Provider / Model</span>
                  </div>
                  <p className="mt-1.5 truncate text-xs font-semibold capitalize text-zinc-100">
                    {result.selected_provider ?? "—"}
                  </p>
                  <p className="truncate font-mono text-[11px] text-zinc-400">
                    {result.selected_model ?? "—"}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Tokens</span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-zinc-100">
                    {formatNumber(result.total_tokens)} total
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    {formatNumber(result.input_tokens)} in /{" "}
                    {formatNumber(result.output_tokens)} out
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                    <Coins className="h-3.5 w-3.5 text-amber-400" />
                    <span>Estimated Cost</span>
                  </div>
                  <p className="mt-1.5 font-mono text-xs font-semibold text-zinc-100">
                    {formatUsd(result.estimated_cost_usd)}
                  </p>
                  <p className="font-mono text-[11px] text-zinc-400">
                    {formatInr(result.estimated_cost_inr)}
                  </p>
                </div>

                <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                    <Clock className="h-3.5 w-3.5 text-sky-400" />
                    <span>Latency</span>
                  </div>
                  <p className="mt-1.5 text-xs font-semibold text-zinc-100">
                    {formatLatency(result.latency_ms)}
                  </p>
                  <p className="truncate font-mono text-[11px] text-zinc-500">
                    {result.request_id ?? "—"}
                  </p>
                </div>
              </div>

              {result.explanation && (
                <div className="rounded-xl border border-indigo-500/25 bg-indigo-500/10 p-4">
                  <div className="flex items-center gap-2 text-xs font-semibold text-indigo-300">
                    <Info className="h-4 w-4" />
                    <span>Routing Explanation</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-indigo-100/90">
                    {result.explanation}
                  </p>
                </div>
              )}

              <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-5">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  Model Response
                </h2>
                <div className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-zinc-200">
                  {result.response ?? "No response text returned."}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
