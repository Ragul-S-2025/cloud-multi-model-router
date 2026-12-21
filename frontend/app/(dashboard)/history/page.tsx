"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, RefreshCw } from "lucide-react";
import { getRoutingHistory } from "@/services/analyticsService";
import { ApiError } from "@/services/apiClient";
import {
  LoadingCard,
  ErrorAlert,
  EmptyState,
} from "@/components/ui/StateCards";
import {
  formatDateTime,
  formatLatency,
  formatNumber,
  formatUsd,
  toUtcIsoEnd,
  toUtcIsoStart,
} from "@/lib/format";
import type { RoutingHistoryResponse } from "@/types/api";

const PAGE_SIZE = 10;

export default function HistoryPage() {
  const [data, setData] = useState<RoutingHistoryResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [provider, setProvider] = useState("");
  const [status, setStatus] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [offset, setOffset] = useState(0);

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getRoutingHistory({
        limit: PAGE_SIZE,
        offset,
        provider: provider || undefined,
        status: status || undefined,
        start_date: toUtcIsoStart(startDate),
        end_date: toUtcIsoEnd(endDate),
      });
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : "Failed to load routing history."
      );
    } finally {
      setLoading(false);
    }
  }, [offset, provider, status, startDate, endDate]);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  const totalRecords = data?.total_records ?? 0;
  const currentPage = Math.floor(offset / PAGE_SIZE) + 1;
  const totalPages = Math.max(1, Math.ceil(totalRecords / PAGE_SIZE));

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Routing History
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Inspect individual routing decisions, token counts, costs, latency,
            and error logs.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchHistory}
          disabled={loading}
          className="inline-flex items-center gap-2 self-start rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 sm:grid-cols-2 lg:grid-cols-5">
        <div>
          <label className="block text-[11px] text-zinc-400">Provider</label>
          <select
            value={provider}
            onChange={(e) => {
              setProvider(e.target.value);
              setOffset(0);
            }}
            className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Providers</option>
            <option value="gemini">Gemini</option>
            <option value="openrouter">OpenRouter</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] text-zinc-400">Status</label>
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setOffset(0);
            }}
            className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="success">Success</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        <div>
          <label className="block text-[11px] text-zinc-400">
            Start Date (UTC)
          </label>
          <input
            type="date"
            value={startDate}
            onChange={(e) => {
              setStartDate(e.target.value);
              setOffset(0);
            }}
            className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-[11px] text-zinc-400">
            End Date (UTC)
          </label>
          <input
            type="date"
            value={endDate}
            onChange={(e) => {
              setEndDate(e.target.value);
              setOffset(0);
            }}
            className="mt-1 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
          />
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => {
              setProvider("");
              setStatus("");
              setStartDate("");
              setEndDate("");
              setOffset(0);
            }}
            className="w-full rounded-lg border border-zinc-800 bg-zinc-950 px-3 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800"
          >
            Clear Filters
          </button>
        </div>
      </div>

      {loading && <LoadingCard message="Loading routing history..." />}

      {!loading && error && (
        <ErrorAlert message={error} onRetry={fetchHistory} />
      )}

      {!loading && !error && data && data.history.length === 0 && (
        <EmptyState
          title="No routing records found"
          description="No history entries match your current filter criteria."
        />
      )}

      {!loading && !error && data && data.history.length > 0 && (
        <div className="space-y-4">
          <div className="overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/40">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-zinc-800 bg-zinc-950/70 uppercase text-zinc-400">
                  <tr>
                    <th className="px-4 py-3">Request ID</th>
                    <th className="px-4 py-3">Provider</th>
                    <th className="px-4 py-3">Model</th>
                    <th className="px-4 py-3">In / Out / Total</th>
                    <th className="px-4 py-3">Cost (USD)</th>
                    <th className="px-4 py-3">Latency</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Error</th>
                    <th className="px-4 py-3">Created</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {data.history.map((row) => (
                    <tr
                      key={row.id}
                      className="transition-colors hover:bg-zinc-900/70"
                    >
                      <td className="px-4 py-3 font-mono text-zinc-300">
                        {row.request_id}
                      </td>
                      <td className="px-4 py-3 capitalize text-zinc-200">
                        {row.selected_provider ?? "—"}
                      </td>
                      <td className="px-4 py-3 font-mono text-zinc-300">
                        {row.selected_model ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-zinc-300">
                        {formatNumber(row.input_tokens)} /{" "}
                        {formatNumber(row.output_tokens)} /{" "}
                        <span className="font-semibold text-zinc-100">
                          {formatNumber(row.total_tokens)}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-mono text-zinc-200">
                        {formatUsd(row.estimated_cost_usd)}
                      </td>
                      <td className="px-4 py-3 text-zinc-300">
                        {formatLatency(row.latency_ms)}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium capitalize ${
                            row.status.toLowerCase() === "success"
                              ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                              : "border border-rose-500/30 bg-rose-500/10 text-rose-300"
                          }`}
                        >
                          {row.status}
                        </span>
                      </td>
                      <td
                        className="max-w-xs truncate px-4 py-3 text-rose-300"
                        title={row.error_message ?? undefined}
                      >
                        {row.error_message ?? "—"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-zinc-400">
                        {formatDateTime(row.created_at)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex items-center justify-between text-xs text-zinc-400">
            <span>
              Page {currentPage} of {totalPages} ({formatNumber(totalRecords)}{" "}
              total records)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={offset === 0}
                onClick={() => setOffset((prev) => Math.max(0, prev - PAGE_SIZE))}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={offset + PAGE_SIZE >= totalRecords}
                onClick={() => setOffset((prev) => prev + PAGE_SIZE)}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-zinc-300 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <span>Next</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
