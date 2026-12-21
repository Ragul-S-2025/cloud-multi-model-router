"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Cpu, Layers, CheckCircle2, RefreshCw } from "lucide-react";
import { getModels } from "@/services/modelsService";
import { ApiError } from "@/services/apiClient";
import {
  LoadingCard,
  ErrorAlert,
  EmptyState,
} from "@/components/ui/StateCards";
import type { ModelsResponse } from "@/types/api";

export default function ModelsPage() {
  const [data, setData] = useState<ModelsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchModels = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getModels();
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load model catalog."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchModels();
  }, [fetchModels]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Model Management
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Configured AI providers, model identifiers, capabilities, and
            availability.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchModels}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {loading && <LoadingCard message="Loading model catalog..." />}

      {!loading && error && <ErrorAlert message={error} onRetry={fetchModels} />}

      {!loading && !error && data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-4">
              <p className="text-xs text-zinc-400">Total Providers</p>
              <p className="mt-2 text-2xl font-semibold text-zinc-100">
                {data.total_providers}
              </p>
            </div>
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-4">
              <p className="text-xs text-zinc-400">Total Models</p>
              <p className="mt-2 text-2xl font-semibold text-zinc-100">
                {data.total_models}
              </p>
            </div>
            {data.providers.map((p) => (
              <div
                key={p.name}
                className="flex items-center gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-4"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/15 text-indigo-400">
                  <Layers className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-100">{p.name}</p>
                  <p className="text-xs text-zinc-500">{p.provider}</p>
                </div>
              </div>
            ))}
          </div>

          {data.models.length === 0 ? (
            <EmptyState
              title="No models registered"
              description="No models were returned by /api/v1/models."
            />
          ) : (
            <div className="overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/40">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="border-b border-zinc-800 bg-zinc-950/70 text-xs uppercase text-zinc-400">
                    <tr>
                      <th className="px-5 py-3.5 font-medium">Display Name</th>
                      <th className="px-5 py-3.5 font-medium">Model ID</th>
                      <th className="px-5 py-3.5 font-medium">Provider</th>
                      <th className="px-5 py-3.5 font-medium">Capabilities</th>
                      <th className="px-5 py-3.5 font-medium">
                        Token Pricing (1M)
                      </th>
                      <th className="px-5 py-3.5 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-800/70">
                    {data.models.map((m) => (
                      <tr
                        key={m.model_id}
                        className="transition-colors hover:bg-zinc-900/70"
                      >
                        <td className="px-5 py-4 font-medium text-zinc-100">
                          <div className="flex items-center gap-2">
                            <Cpu className="h-4 w-4 text-indigo-400" />
                            <span>{m.display_name}</span>
                          </div>
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-zinc-300">
                          {m.model_id}
                        </td>
                        <td className="px-5 py-4 capitalize text-zinc-300">
                          {m.provider}
                        </td>
                        <td className="px-5 py-4">
                          <div className="flex flex-wrap gap-1.5">
                            {m.capabilities.map((cap) => (
                              <span
                                key={cap}
                                className="rounded-md border border-zinc-700/70 bg-zinc-800/70 px-2 py-0.5 text-[11px] text-zinc-300"
                              >
                                {cap}
                              </span>
                            ))}
                          </div>
                        </td>
                        <td className="px-5 py-4 font-mono text-xs text-zinc-400">
                          {m.input_cost_per_1m !== undefined &&
                          m.output_cost_per_1m !== undefined
                            ? `$${m.input_cost_per_1m} in / $${m.output_cost_per_1m} out`
                            : "Managed by backend"}
                        </td>
                        <td className="px-5 py-4">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-xs font-medium capitalize text-emerald-300">
                            <CheckCircle2 className="h-3 w-3" />
                            {m.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
