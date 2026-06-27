"use client";

import dynamic from "next/dynamic";
import { PolisProvider, usePolis } from "@/lib/store";
import Header from "@/components/Header";
import ReportForm from "@/components/ReportForm";
import ReportList from "@/components/ReportList";
import ReportDetail from "@/components/ReportDetail";

// Leaflet touches `window`, so it must be client-only.
const MapView = dynamic(() => import("@/components/MapView"), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full grid place-items-center text-slate-500 text-sm">
      Loading city map
    </div>
  ),
});

function Sidebar() {
  const { selectedId } = usePolis();
  return (
    <aside className="w-full md:w-[400px] md:min-w-[400px] h-1/2 md:h-full overflow-y-auto bg-[#0b1020] border-r border-white/10 flex flex-col">
      <Header />
      <ReportForm />
      {selectedId ? <ReportDetail /> : <ReportList />}
    </aside>
  );
}

export default function Home() {
  return (
    <PolisProvider>
      <div className="flex flex-col md:flex-row h-screen w-screen bg-[#0b1020] text-slate-100">
        <Sidebar />
        <main className="flex-1 h-1/2 md:h-full">
          <MapView />
        </main>
      </div>
    </PolisProvider>
  );
}
