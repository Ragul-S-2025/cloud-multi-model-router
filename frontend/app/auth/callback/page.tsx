"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, AlertCircle } from "lucide-react";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";

export default function AuthCallbackPage() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setError("Supabase is not configured.");
      return;
    }

    const supabase = getSupabaseClient();
    const params = new URLSearchParams(window.location.search);
    const code = params.get("code");
    const errDesc = params.get("error_description");

    if (errDesc) {
      setError(errDesc);
      return;
    }

    const finishAuth = async () => {
      try {
        if (code) {
          const { error: exchangeError } =
            await supabase.auth.exchangeCodeForSession(code);
          if (exchangeError) throw exchangeError;
        } else {
          await supabase.auth.getSession();
        }
        router.replace("/");
      } catch (err) {
        setError(
          err instanceof Error ? err.message : "OAuth callback failed."
        );
      }
    };

    finishAuth();
  }, [router]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-950 p-6 text-zinc-200">
      {error ? (
        <div className="max-w-md rounded-xl border border-rose-500/30 bg-rose-500/10 p-5 text-sm text-rose-200">
          <div className="flex items-center gap-2 font-medium text-rose-300">
            <AlertCircle className="h-4 w-4" />
            <span>Authentication Error</span>
          </div>
          <p className="mt-2 text-xs">{error}</p>
          <button
            type="button"
            onClick={() => router.replace("/login")}
            className="mt-4 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700"
          >
            Back to login
          </button>
        </div>
      ) : (
        <div className="flex items-center gap-3 text-sm text-zinc-300">
          <Loader2 className="h-5 w-5 animate-spin text-indigo-400" />
          <span>Completing sign-in...</span>
        </div>
      )}
    </div>
  );
}
