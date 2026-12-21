"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  CheckCircle2,
  XCircle,
  Coins,
  IndianRupee,
  Clock,
  AlertTriangle,
  Cpu,
  ArrowRight,
  RefreshCw,
} from "lucide-react";
import { getAnalytics } from "@/services/analyticsService";
import { ApiError } from "@/services/apiClient";
import { MetricCard } from "@/components/dashboard/MetricCard";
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
} from "@/lib/format";
import type { AnalyticsResponse } from "@/types/api";

export default function DashboardPage() {
  const [data, setData] = useState<AnalyticsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchMetrics = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getAnalytics();
      setData(res);
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Failed to load dashboard metrics."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchMetrics();
  }, [fetchMetrics]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-100">
            Overview
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Real-time routing volume, cost efficiency, and latency telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={fetchMetrics}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-zinc-900 px-3.5 py-2 text-xs font-medium text-zinc-300 hover:bg-zinc-800 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <Link
            href="/router"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-medium text-white hover:bg-indigo-500"
          >
            <span>Open AI Router</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>

      {loading && <LoadingCard message="Loading analytics metrics..." />}

      {!loading && error && <ErrorAlert message={error} onRetry={fetchMetrics} />}

      {!loading && !error && data && (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <MetricCard
              label="Total API Requests"
              value={formatNumber(data.metrics.total_requests)}
              subtext={`Tracking: ${data.tracking_status}`}
              icon={Activity}
              tone="accent"
            />
            <MetricCard
              label="Successful Requests"
              value={formatNumber(data.metrics.successful_requests)}
              icon={CheckCircle2}
              tone="success"
            />
            <MetricCard
              label="Failed Requests"
              value={formatNumber(data.metrics.failed_requests)}
              icon={XCircle}
              tone="danger"
            />
            <MetricCard
              label="Failure Rate"
              value={`${data.metrics.failure_rate_percent.toFixed(2)}%`}
              icon={AlertTriangle}
              tone={data.metrics.failure_rate_percent > 5 ? "danger" : "default"}
            />
            <MetricCard
              label="Total Tokens Consumed"
              value={formatNumber(data.metrics.total_tokens)}
              icon={Cpu}
            />
            <MetricCard
              label="Total Cost (USD)"
              value={formatUsd(data.metrics.total_cost_usd)}
              icon={Coins}
              tone="accent"
            />
            <MetricCard
              label="Total Cost (INR)"
              value={formatInr(data.metrics.total_cost_inr)}
              icon={IndianRupee}
            />
            <MetricCard
              label="Average Latency"
              value={formatLatency(data.metrics.average_latency_ms)}
              icon={Clock}
            />
          </div>

          {data.metrics.total_requests === 0 ? (
            <EmptyState
              title="No routing traffic recorded yet"
              description="Send your first prompt from the AI Router page to populate live provider, model, and cost metrics."
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
              <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
                <h2 className="text-sm font-semibold text-zinc-200">
                  Provider Breakdown
                </h2>
                <div className="mt-4 space-y-3">
                  {data.provider_analytics.map((item) => (
                    <div
                      key={item.provider ?? "unknown"}
                      className="flex items-center justify-between rounded-lg border border-zinc-800/70 bg-zinc-950/60 px-4 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium capitalize text-zinc-200">
                          {item.provider ?? "Unknown"}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {formatNumber(item.total_requests)} requests ·{" "}
                          {formatLatency(item.average_latency_ms)} avg
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-mono text-xs text-zinc-200">
                          {formatUsd(item.total_cost_usd)}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {formatNumber(item.total_tokens)} tokens
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-5">
                <h2 className="text-sm font-semibold text-zinc-200">
                  Model Breakdown
                </h2>
                <div className="mt-4 space-y-3">
                  {data.model_analytics.map((item) => (
                    <div
                      key={`${item.provider}-${item.model}`}
                      className="flex items-center justify-between rounded-lg border border-zinc-800/70 bg-zinc-950/60 px-4 py-3 text-sm"
                    >
                      <div className="min-w-0 pr-3">
                        <p className="truncate font-mono text-xs font-medium text-zinc-200">
                          {item.model ?? "Unknown"}
                        </p>
                        <p className="text-xs capitalize text-zinc-500">
                          {item.provider ?? "Unknown"} ·{" "}
                          {formatNumber(item.total_requests)} requests
                        </p>
                      </div>
                      <div className="shrink-0 text-right">
                        <p className="font-mono text-xs text-zinc-200">
                          {formatUsd(item.total_cost_usd)}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {formatLatency(item.average_latency_ms)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
