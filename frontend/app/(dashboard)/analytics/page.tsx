"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import { Filter, RefreshCw } from "lucide-react";
import { getAnalytics } from "@/services/analyticsService";
import { ApiError } from "@/services/apiClient";
import {
  LoadingCard,
  ErrorAlert,
  EmptyState,
} from "@/components/ui/StateCards";
import {
  formatInr,
  formatLatency,
  formatNumber,
  formatUsd,
  toUtcIsoEnd,
  toUtcIsoStart,
} from "@/lib/format";
import type { AnalyticsResponse } from "@/types/api";

const CHART_COLORS = ["#6366f1", "#10b981", "#f59e0b", "#ec4899"];

export default function AnalyticsPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchAnalytics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAnalytics({
        start_date: toUtcIsoStart(startDate),
        end_date: toUtcIsoEnd(endDate),
      });
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load analytics."
      );
    } finally {
      setLoading(false);
    }
  }, [startDate, endDate]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  const successVsFailedData = data
    ? [
        {
          name: "Success",
          value: data.successful_vs_failed.success ?? 0,
        },
        {
          name: "Failed",
          value: data.successful_vs_failed.failed ?? 0,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Analytics
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Provider &amp; model performance, cost analysis, token consumption,
            and failure rates.
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] text-zinc-400">
              Start Date (UTC)
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="mt-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-[11px] text-zinc-400">
              End Date (UTC)
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="mt-1 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs text-zinc-200 focus:border-indigo-500 focus:outline-none"
            />
          </div>
          <button
            type="button"
            onClick={fetchAnalytics}
            disabled={loading}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-medium text-white hover:bg-indigo-500 disabled:opacity-50"
          >
            <Filter className="h-3.5 w-3.5" />
            <span>Apply</span>
          </button>
          {(startDate || endDate) && (
            <button
              type="button"
              onClick={() => {
                setStartDate("");
                setEndDate("");
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs text-zinc-300 hover:bg-zinc-800"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {loading && <LoadingCard message="Loading analytics charts..." />}

      {!loading && error && (
        <ErrorAlert message={error} onRetry={fetchAnalytics} />
      )}

      {!loading && !error && data && data.metrics.total_requests === 0 && (
        <EmptyState
          title="No analytics data for this range"
          description="Try clearing the date filters or routing a request first."
        />
      )}

      {!loading && !error && data && data.metrics.total_requests > 0 && (
        <>
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-5">
              <h2 className="text-sm font-semibold text-zinc-200">
                Successful vs Failed Requests
              </h2>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={successVsFailedData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={95}
                      paddingAngle={4}
                    >
                      <Cell fill="#10b981" />
                      <Cell fill="#f43f5e" />
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#18181b",
                        borderColor: "#27272a",
                        borderRadius: "0.75rem",
                        color: "#f4f4f5",
                      }}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-5">
              <h2 className="text-sm font-semibold text-zinc-200">
                Requests by Provider
              </h2>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.provider_analytics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="provider" stroke="#a1a1aa" fontSize={12} />
                    <YAxis stroke="#a1a1aa" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#18181b",
                        borderColor: "#27272a",
                        borderRadius: "0.75rem",
                        color: "#f4f4f5",
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="successful_requests"
                      name="Successful"
                      fill="#10b981"
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="failed_requests"
                      name="Failed"
                      fill="#f43f5e"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-5">
              <h2 className="text-sm font-semibold text-zinc-200">
                Cost Analysis by Model (USD)
              </h2>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.model_analytics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="model" stroke="#a1a1aa" fontSize={11} />
                    <YAxis stroke="#a1a1aa" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#18181b",
                        borderColor: "#27272a",
                        borderRadius: "0.75rem",
                        color: "#f4f4f5",
                      }}
                    />
                    <Bar
                      dataKey="total_cost_usd"
                      name="Cost (USD)"
                      fill={CHART_COLORS[0]}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/50 p-5">
              <h2 className="text-sm font-semibold text-zinc-200">
                Average Latency &amp; Tokens by Model
              </h2>
              <div className="mt-4 h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data.model_analytics}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                    <XAxis dataKey="model" stroke="#a1a1aa" fontSize={11} />
                    <YAxis stroke="#a1a1aa" fontSize={12} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#18181b",
                        borderColor: "#27272a",
                        borderRadius: "0.75rem",
                        color: "#f4f4f5",
                      }}
                    />
                    <Legend />
                    <Bar
                      dataKey="average_latency_ms"
                      name="Avg Latency (ms)"
                      fill={CHART_COLORS[2]}
                      radius={[4, 4, 0, 0]}
                    />
                    <Bar
                      dataKey="total_tokens"
                      name="Total Tokens"
                      fill={CHART_COLORS[1]}
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          <div className="overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-900/40">
            <div className="border-b border-zinc-800 px-5 py-3.5">
              <h2 className="text-sm font-semibold text-zinc-200">
                Provider Summary
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-zinc-800 bg-zinc-950/70 text-xs uppercase text-zinc-400">
                  <tr>
                    <th className="px-5 py-3">Provider</th>
                    <th className="px-5 py-3">Requests</th>
                    <th className="px-5 py-3">Failure Rate</th>
                    <th className="px-5 py-3">Tokens</th>
                    <th className="px-5 py-3">Cost (USD)</th>
                    <th className="px-5 py-3">Cost (INR)</th>
                    <th className="px-5 py-3">Avg Latency</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/70">
                  {data.provider_analytics.map((p) => (
                    <tr key={p.provider ?? "unknown"}>
                      <td className="px-5 py-3.5 font-medium capitalize text-zinc-200">
                        {p.provider ?? "Unknown"}
                      </td>
                      <td className="px-5 py-3.5 text-zinc-300">
                        {formatNumber(p.total_requests)}
                      </td>
                      <td className="px-5 py-3.5 text-zinc-300">
                        {p.failure_rate_percent.toFixed(2)}%
                      </td>
                      <td className="px-5 py-3.5 text-zinc-300">
                        {formatNumber(p.total_tokens)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-zinc-200">
                        {formatUsd(p.total_cost_usd)}
                      </td>
                      <td className="px-5 py-3.5 font-mono text-xs text-zinc-400">
                        {formatInr(p.total_cost_inr)}
                      </td>
                      <td className="px-5 py-3.5 text-zinc-300">
                        {formatLatency(p.average_latency_ms)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
