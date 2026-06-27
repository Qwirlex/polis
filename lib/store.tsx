"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { Report } from "./types";
import { SEED_REPORTS } from "./seed";

export interface LatLng {
  lat: number;
  lng: number;
}

interface PolisState {
  reports: Report[];
  selectedId: string | null;
  pending: LatLng | null;
  addReport: (report: Report) => void;
  select: (id: string | null) => void;
  setPending: (point: LatLng | null) => void;
  dispatchReport: (id: string) => void;
}

const PolisContext = createContext<PolisState | null>(null);

export function PolisProvider({ children }: { children: ReactNode }) {
  const [reports, setReports] = useState<Report[]>(SEED_REPORTS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [pending, setPending] = useState<LatLng | null>(null);

  const value = useMemo<PolisState>(
    () => ({
      reports,
      selectedId,
      pending,
      addReport: (report) => {
        setReports((prev) => [report, ...prev]);
        setSelectedId(report.id);
        setPending(null);
      },
      select: (id) => setSelectedId(id),
      setPending: (point) => setPending(point),
      dispatchReport: (id) =>
        setReports((prev) =>
          prev.map((r) => (r.id === id ? { ...r, dispatched: true } : r)),
        ),
    }),
    [reports, selectedId, pending],
  );

  return <PolisContext.Provider value={value}>{children}</PolisContext.Provider>;
}

export function usePolis(): PolisState {
  const ctx = useContext(PolisContext);
  if (!ctx) throw new Error("usePolis must be used within PolisProvider");
  return ctx;
}
