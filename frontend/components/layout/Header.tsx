"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Menu, Activity } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { getHealth } from "@/services/healthService";
import type { HealthResponse } from "@/types/api";

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { user, signOut } = useAuth();
  const router = useRouter();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState(false);

  useEffect(() => {
    let active = true;
    getHealth()
      .then((res) => {
        if (!active) return;
        setHealth(res);
        setHealthError(false);
      })
      .catch(() => {
        if (!active) return;
        setHealthError(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = async () => {
    await signOut();
    router.replace("/login");
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-zinc-800/80 bg-zinc-950/90 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-md p-2 text-zinc-400 hover:bg-zinc-900 hover:text-zinc-200 lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/70 px-3 py-1 text-xs">
          <Activity
            className={`h-3.5 w-3.5 ${
              healthError
                ? "text-rose-400"
                : health
                ? "text-emerald-400"
                : "text-zinc-500"
            }`}
          />
          <span className="text-zinc-300">
            {healthError
              ? "Backend Offline"
              : health
              ? `${health.application} v${health.version}`
              : "Checking API..."}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {user?.email && (
          <span className="hidden text-xs text-zinc-400 sm:inline">
            {user.email}
          </span>
        )}
        <button
          type="button"
          onClick={handleSignOut}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800 hover:text-zinc-100"
        >
          <LogOut className="h-3.5 w-3.5" />
          <span>Sign out</span>
        </button>
      </div>
    </header>
  );
}
