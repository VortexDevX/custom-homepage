"use client";

import { VisualSettings } from "@/lib/storage";
import { saveMedia } from "@/lib/db";
import { Upload, Image as ImageIcon } from "lucide-react";
import { useRef, useState } from "react";

interface VisualsTabProps {
  settings: VisualSettings;
  onChange: (s: VisualSettings) => void;
}

export default function VisualsTab({ settings, onChange }: VisualsTabProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    try {
      await saveMedia(file);
      const url = URL.createObjectURL(file);
      const isVideo = file.type.startsWith("video/");

      onChange({
        ...settings,
        bgType: isVideo ? "video" : "image",
        bgSource: url,
        bgLocalFileId: `custom-bg-${Date.now()}`,
      });
    } catch (err) {
      console.error("Upload failed", err);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-2xl font-light mb-2">Visuals</h3>
        <p className="text-zinc-400 text-sm">
          Set the mood with local videos or images.
        </p>
      </div>

      {/* Upload Area */}
      <section className="space-y-4">
        <div
          onClick={() => fileInputRef.current?.click()}
          className="group relative h-40 border-2 border-dashed border-zinc-800 rounded-2xl flex flex-col items-center justify-center cursor-pointer hover:border-zinc-600 hover:bg-zinc-800/10 transition-all overflow-hidden"
        >
          {settings.bgType === "image" &&
            !settings.bgLocalFileId &&
            settings.bgSource && (
              <img
                src={settings.bgSource}
                className="absolute inset-0 w-full h-full object-cover opacity-30"
              />
            )}

          <div className="relative z-10 flex flex-col items-center gap-3">
            <div className="w-12 h-12 bg-zinc-800 rounded-full flex items-center justify-center text-zinc-400 group-hover:scale-110 transition-transform">
              <Upload size={20} />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-zinc-200">
                {isUploading ? "Uploading..." : "Click to upload media"}
              </p>
              <p className="text-xs text-zinc-500 mt-1">
                Supports MP4, WebM, PNG, JPG
              </p>
            </div>
          </div>
        </div>
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept="image/*,video/*"
          onChange={handleFileUpload}
        />
      </section>

      {/* Image URL Fallback */}
      <section className="space-y-2">
        <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
          External URL
        </label>
        <input
          type="text"
          placeholder="https://source.unsplash.com/..."
          className="w-full bg-zinc-950/50 border border-zinc-800 rounded-xl px-4 py-3 text-sm focus:border-zinc-600 focus:bg-zinc-900 outline-none transition-all"
          value={
            settings.bgType === "image" && !settings.bgLocalFileId
              ? settings.bgSource
              : ""
          }
          onChange={(e) =>
            onChange({
              ...settings,
              bgType: "image",
              bgSource: e.target.value,
              bgLocalFileId: undefined,
            })
          }
        />
      </section>

      {/* Styles */}
      <div className="grid grid-cols-2 gap-8">
        <section className="space-y-4">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
            Overlay ({settings.overlayOpacity}%)
          </label>
          <input
            type="range"
            min="0"
            max="90"
            value={settings.overlayOpacity}
            onChange={(e) =>
              onChange({
                ...settings,
                overlayOpacity: parseInt(e.target.value),
              })
            }
            className="w-full accent-white h-1.5 bg-zinc-800 rounded-lg appearance-none cursor-pointer"
          />
        </section>

        <section className="space-y-4">
          <label className="text-xs font-medium text-zinc-500 uppercase tracking-wider">
            Tint
          </label>
          <div className="flex gap-3">
            {[
              "#000000",
              "#ffffff",
              "#0f172a",
              "#2e1065",
              "#4a044e",
              "#7f1d1d",
            ].map((color) => (
              <button
                key={color}
                onClick={() => onChange({ ...settings, overlayColor: color })}
                className={`w-8 h-8 rounded-full border border-zinc-700/50 transition-transform hover:scale-110 ${settings.overlayColor === color ? "ring-2 ring-white scale-110" : ""}`}
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
