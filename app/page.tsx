"use client";

import { useState, Suspense } from "react";
import { useAppSettings } from "@/lib/storage";
import BackgroundLayer from "@/components/BackgroundLayer";
import ZenLayout from "@/components/ZenLayout";
import ShortcutListener from "@/components/ShortcutListener";
import { Settings } from "lucide-react";
import dynamic from "next/dynamic";

// Lazy load settings to keep initial bundle small
const SettingsModal = dynamic(() => import("@/components/SettingsModal"), {
  ssr: false,
});

export default function Home() {
  const [settings, setSettings] = useAppSettings();
  const [showSettings, setShowSettings] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <main
      className="relative min-h-screen w-full overflow-hidden"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <ShortcutListener />
      <BackgroundLayer settings={settings.visuals} />

      <ZenLayout settings={settings}>
        {/* Hover-reveal settings button in bottom-right */}
        <button
          onClick={() => setShowSettings(true)}
          className={`absolute bottom-6 right-6 p-2 rounded-full bg-black/20 hover:bg-black/50 text-white/50 hover:text-white transition-all duration-300 ${
            isHovered ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
          }`}
          aria-label="Settings"
        >
          <Settings size={20} />
        </button>
      </ZenLayout>

      <Suspense fallback={null}>
        {showSettings && (
          <SettingsModal
            isOpen={showSettings}
            onClose={() => setShowSettings(false)}
            settings={settings}
            onSettingsChange={setSettings}
          />
        )}
      </Suspense>
    </main>
  );
}
