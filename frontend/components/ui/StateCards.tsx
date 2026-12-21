import React from "react";
import { AlertCircle, Inbox, Loader2, RefreshCw } from "lucide-react";

export function LoadingCard({ message = "Loading data..." }: { message?: string }) {
  return (
    <div className="flex min-h-48 items-center justify-center rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-8">
      <div className="flex items-center gap-3 text-sm text-zinc-400">
        <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
        <span>{message}</span>
      </div>
    </div>
  );
}

export function ErrorAlert({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col justify-between gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-2.5 text-sm text-rose-200">
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
        <span>{message}</span>
      </div>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/20 px-3 py-1.5 text-xs font-medium text-rose-100 hover:bg-rose-500/30"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>Retry</span>
        </button>
      )}
    </div>
  );
}

export function EmptyState({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800 bg-zinc-900/20 p-8 text-center">
      <Inbox className="h-8 w-8 text-zinc-600" />
      <h3 className="mt-3 text-sm font-medium text-zinc-200">{title}</h3>
      <p className="mt-1 max-w-sm text-xs text-zinc-500">{description}</p>
    </div>
  );
}
