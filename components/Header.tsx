export default function Header() {
  return (
    <header className="px-5 pt-5 pb-4 border-b border-white/10">
      <div className="flex items-center gap-2.5">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/polis-icon.svg" alt="Polis" className="h-9 w-9" />
        <div>
          <h1 className="text-lg font-bold tracking-tight text-white leading-none">
            Polis
          </h1>
          <p className="text-[11px] text-indigo-300/80 mt-0.5">
            AI civic nervous system
          </p>
        </div>
      </div>
      <p className="mt-3 text-[13px] leading-snug text-slate-400">
        Report a street problem. The agent triages it, routes it to the right
        department, drafts the official request, and plots it on the city map.
      </p>
    </header>
  );
}
