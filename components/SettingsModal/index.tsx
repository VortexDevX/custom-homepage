"use client";

import { memo } from "react";

import { AppSettings, ClockSettings, VisualSettings } from "@/lib/storage";
import { X, Layout, Palette, Command } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";

// Sub-components (we'll implement these next)
import VisualsTab from "./VisualsTab";
import LayoutTab from "./LayoutTab";
import ShortcutsTab from "./ShortcutsTab";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  settings: AppSettings;
  onSettingsChange: (settings: AppSettings) => void;
}

type Tab = "visuals" | "layout" | "shortcuts";

const SettingsModal = memo(function SettingsModal({
  isOpen,
  onClose,
  settings,
  onSettingsChange,
}: SettingsModalProps) {
  const [activeTab, setActiveTab] = useState<Tab>("visuals");

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-4xl h-[70vh] bg-zinc-900/95 border border-zinc-800/80 rounded-2xl shadow-2xl overflow-hidden text-zinc-100 flex shadow-black/50"
      >
        {/* Sidebar */}
        <aside className="w-64 bg-zinc-950/50 border-r border-zinc-800/50 flex flex-col p-4">
          <div className="mb-8 px-2">
            <h2 className="font-semibold text-lg tracking-tight">
              Zen Settings
            </h2>
            <p className="text-xs text-zinc-500">Customize your space</p>
          </div>

          <nav className="flex-1 space-y-1">
            <SidebarButton
              active={activeTab === "visuals"}
              onClick={() => setActiveTab("visuals")}
              icon={<Palette size={18} />}
              label="Visuals"
            />
            <SidebarButton
              active={activeTab === "layout"}
              onClick={() => setActiveTab("layout")}
              icon={<Layout size={18} />}
              label="Layout & Clock"
            />
            <SidebarButton
              active={activeTab === "shortcuts"}
              onClick={() => setActiveTab("shortcuts")}
              icon={<Command size={18} />}
              label="Shortcuts"
            />
          </nav>

          <button
            onClick={onClose}
            className="mt-auto flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-red-500/10 hover:text-red-400 text-zinc-400 transition-colors text-sm font-medium"
          >
            <X size={18} />
            Close
          </button>
        </aside>

        {/* Content Area */}
        <main className="flex-1 bg-zinc-900/30 relative overflow-hidden">
          <div className="absolute inset-0 overflow-y-auto custom-scrollbar p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={activeTab}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.2 }}
              >
                {activeTab === "visuals" && (
                  <VisualsTab
                    settings={settings.visuals}
                    onChange={(s) =>
                      onSettingsChange({ ...settings, visuals: s })
                    }
                  />
                )}
                {activeTab === "layout" && (
                  <LayoutTab
                    settings={settings.clock}
                    onChange={(s) =>
                      onSettingsChange({ ...settings, clock: s })
                    }
                  />
                )}
                {activeTab === "shortcuts" && (
                  <ShortcutsTab
                    shortcuts={settings.shortcuts || []}
                    onChange={(s) =>
                      onSettingsChange({ ...settings, shortcuts: s })
                    }
                  />
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </main>
      </motion.div>
    </div>
  );
});

export default SettingsModal;

interface SidebarButtonProps {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}

function SidebarButton({ active, onClick, icon, label }: SidebarButtonProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
        active
          ? "bg-zinc-800 text-white shadow-sm ring-1 ring-zinc-700"
          : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
      }`}
    >
      {icon}
      {label}
    </button>
  );
}
