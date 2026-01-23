"use client";

import { Shortcut } from "@/lib/storage";
import { Plus, Trash2, Keyboard, ExternalLink } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

interface shortcutsTabProps {
  shortcuts: Shortcut[];
  onChange: (shortcuts: Shortcut[]) => void;
}

export default function ShortcutsTab({
  shortcuts,
  onChange,
}: shortcutsTabProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newKey, setNewKey] = useState("");
  const [newUrl, setNewUrl] = useState("");
  const keyInputRef = useRef<HTMLInputElement>(null);

  const handleAdd = () => {
    if (!newKey || !newUrl) return;
    const id = Math.random().toString(36).substr(2, 9);
    onChange([...shortcuts, { id, key: newKey.toUpperCase(), url: newUrl }]);
    setNewKey("");
    setNewUrl("");
    setIsAdding(false);
  };

  const handleDelete = (id: string) => {
    onChange(shortcuts.filter((s) => s.id !== id));
  };

  const handleKeyRecord = (e: React.KeyboardEvent) => {
    e.preventDefault();
    if (["Escape", "Tab", "Enter"].includes(e.key)) return;
    setNewKey(e.key.toUpperCase());
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-light mb-2">Keyboard Shortcuts</h3>
        <p className="text-zinc-400 text-sm">
          Press a key to instantly open a website.
        </p>
      </div>

      <div className="space-y-3">
        {shortcuts.map((shortcut) => (
          <motion.div
            layout
            key={shortcut.id}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="flex items-center gap-4 p-4 bg-zinc-950/40 rounded-xl border border-zinc-800/50 group"
          >
            <div className="w-12 h-12 flex items-center justify-center bg-zinc-800 rounded-lg text-xl font-bold font-mono border border-zinc-700 shadow-inner">
              {shortcut.key}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-zinc-200 font-medium truncate">
                {shortcut.url}
              </div>
              <div className="text-zinc-500 text-xs flex items-center gap-1">
                <ExternalLink size={10} />
                Opens in current tab
              </div>
            </div>
            <button
              onClick={() => handleDelete(shortcut.id)}
              className="p-2 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
            >
              <Trash2 size={18} />
            </button>
          </motion.div>
        ))}

        {isAdding ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 bg-zinc-800/20 rounded-xl border border-zinc-700/50 space-y-4"
          >
            <div className="flex gap-4">
              <div className="w-1/4">
                <label className="text-xs text-zinc-500 mb-1 block">Key</label>
                <input
                  ref={keyInputRef}
                  type="text"
                  value={newKey}
                  readOnly
                  onKeyDown={handleKeyRecord}
                  placeholder="Press..."
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 text-center font-mono focus:border-white focus:outline-none cursor-pointer caret-transparent"
                />
              </div>
              <div className="flex-1">
                <label className="text-xs text-zinc-500 mb-1 block">URL</label>
                <input
                  type="text"
                  value={newUrl}
                  onChange={(e) => setNewUrl(e.target.value)}
                  placeholder="google.com"
                  className="w-full bg-zinc-900 border border-zinc-700 rounded-lg px-3 py-2 focus:border-white focus:outline-none"
                  autoFocus
                />
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsAdding(false)}
                className="px-4 py-2 text-sm text-zinc-400 hover:text-white"
              >
                Cancel
              </button>
              <button
                onClick={handleAdd}
                disabled={!newKey || !newUrl}
                className="px-4 py-2 bg-white text-black rounded-lg text-sm font-medium hover:bg-zinc-200 disabled:opacity-50"
              >
                Save Shortcut
              </button>
            </div>
          </motion.div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full flex items-center justify-center gap-2 py-4 border border-dashed border-zinc-800 rounded-xl text-zinc-500 hover:text-zinc-300 hover:border-zinc-600 hover:bg-zinc-800/20 transition-all"
          >
            <Plus size={20} />
            Add New Shortcut
          </button>
        )}
      </div>
    </div>
  );
}
