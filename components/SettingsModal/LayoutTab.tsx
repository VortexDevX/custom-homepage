"use client";

import { ClockSettings } from "@/lib/storage";

interface LayoutTabProps {
  settings: ClockSettings;
  onChange: (s: ClockSettings) => void;
}

export default function LayoutTab({ settings, onChange }: LayoutTabProps) {
  const positions = [
    "top-left",
    "center",
    "top-right",
    "bottom-left",
    "custom",
    "bottom-right",
  ];

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-light mb-2">Layout & Clock</h3>
        <p className="text-zinc-400 text-sm">
          Customize the typography and positioning.
        </p>
      </div>

      {/* Position Grid */}
      <section className="space-y-4">
        <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
          Position
        </label>
        <div className="grid grid-cols-3 gap-3 h-48">
          {positions.map((pos) => {
            if (pos === "custom")
              return <div key={pos} className="pointer-events-none" />;
            const isActive = settings.position === pos;

            return (
              <button
                key={pos}
                onClick={() => onChange({ ...settings, position: pos as any })}
                className={`rounded-xl border transition-all duration-200 ${
                  isActive
                    ? "bg-white text-black border-white shadow-lg scale-105"
                    : "bg-zinc-900/50 border-zinc-800 hover:bg-zinc-800 hover:border-zinc-700 text-zinc-500"
                }`}
              >
                <div
                  className={`w-8 h-1 bg-current rounded-full mx-auto opacity-50 ${isActive ? "opacity-100" : ""}`}
                />
              </button>
            );
          })}
        </div>
      </section>

      {/* Typography Controls */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <section className="space-y-4">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
            Font Family
          </label>
          <div className="space-y-2">
            {(["inter", "roboto", "sans"] as const).map((f) => (
              <button
                key={f}
                onClick={() => onChange({ ...settings, font: f })}
                className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border text-sm transition-all ${
                  settings.font === f
                    ? "bg-zinc-800 border-zinc-600 text-white"
                    : "bg-zinc-900/30 border-zinc-800 text-zinc-400 hover:bg-zinc-800/50"
                }`}
              >
                <span className="capitalize">{f}</span>
                {settings.font === f && (
                  <div className="w-2 h-2 rounded-full bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
                )}
              </button>
            ))}
          </div>
        </section>

        <section className="space-y-4">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
            Display Options
          </label>
          <div className="space-y-2">
            <Toggle
              label="Show Seconds"
              checked={settings.showSeconds}
              onChange={() =>
                onChange({ ...settings, showSeconds: !settings.showSeconds })
              }
            />
            <Toggle
              label="Show Date"
              checked={settings.showDate}
              onChange={() =>
                onChange({ ...settings, showDate: !settings.showDate })
              }
            />
            <div className="pt-2">
              <div className="flex bg-zinc-900 p-1 rounded-lg border border-zinc-800">
                {["12h", "24h"].map((fmt) => (
                  <button
                    key={fmt}
                    onClick={() =>
                      onChange({ ...settings, format: fmt as any })
                    }
                    className={`flex-1 py-1.5 text-xs font-medium rounded-md transition-all ${
                      settings.format === fmt
                        ? "bg-zinc-700 text-white shadow-sm"
                        : "text-zinc-500 hover:text-zinc-300"
                    }`}
                  >
                    {fmt.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="pt-4">
            <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider mb-2 block">
              Size
            </label>
            <input
              type="range"
              min="0"
              max="4"
              step="1"
              value={["sm", "md", "lg", "xl", "xxl"].indexOf(settings.size)}
              onChange={(e) =>
                onChange({
                  ...settings,
                  size: ["sm", "md", "lg", "xl", "xxl"][
                    parseInt(e.target.value)
                  ] as any,
                })
              }
              className="w-full accent-white h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-zinc-600 mt-1 font-mono uppercase">
              <span>sm</span>
              <span>xxl</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

function Toggle({ label, checked, onChange }: any) {
  return (
    <button
      onClick={onChange}
      className="w-full flex items-center justify-between px-4 py-3 rounded-xl border border-zinc-800 bg-zinc-900/30 hover:bg-zinc-800/50 transition-all group"
    >
      <span
        className={`text-sm ${checked ? "text-zinc-200" : "text-zinc-500"}`}
      >
        {label}
      </span>
      <div
        className={`w-10 h-6 rounded-full p-1 transition-colors ${checked ? "bg-blue-600" : "bg-zinc-700"}`}
      >
        <div
          className={`w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${checked ? "translate-x-4" : ""}`}
        />
      </div>
    </button>
  );
}
