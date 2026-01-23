"use client";

import { VisualSettings } from "@/lib/storage";
import { getMedia } from "@/lib/db";
import Image from "next/image";
import { memo, useEffect, useRef, useState } from "react";

interface BackgroundLayerProps {
  settings: VisualSettings;
}

export default memo(function BackgroundLayer({
  settings,
}: BackgroundLayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [dbSource, setDbSource] = useState<string | null>(null);

  // Effect: Load from DB if needed
  useEffect(() => {
    let active = true;

    async function loadFromDB() {
      if (settings.bgLocalFileId) {
        try {
          const blob = await getMedia();
          if (blob && active) {
            const url = URL.createObjectURL(blob);
            setDbSource(url);
          }
        } catch (e) {
          console.error("Failed to load bg from DB", e);
        }
      } else {
        if (active) setDbSource(null);
      }
    }

    loadFromDB();

    return () => {
      active = false;
      if (dbSource) URL.revokeObjectURL(dbSource);
    };
  }, [settings.bgLocalFileId]);

  // Determine final source: Explicit URL/BlobKey from settings, or Loaded DB Blob
  // If settings.bgSource is a blob: url (from immediate upload), use it.
  // If settings.bgSource is empty but we have bgLocalFileId, wait for dbSource.
  // Determine final source
  // If settings.bgSource is a blob: URL (from immediate upload), it MUST take precedence for preview.
  // Otherwise, use DB source if available, or fallback to URL.

  const source =
    settings.bgLocalFileId && dbSource ? dbSource : settings.bgSource;

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.load();
    }
  }, [source]);

  if (!source) return <div className="fixed inset-0 bg-zinc-950" />;

  return (
    <div className="fixed inset-0 overflow-hidden z-0 bg-black">
      {settings.bgType === "image" && (
        <Image
          src={source}
          alt="Background"
          fill
          className="object-cover"
          priority
          quality={100}
        />
      )}

      {settings.bgType === "video" && (
        <video
          ref={videoRef}
          autoPlay
          loop
          muted
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
        >
          <source src={source} />
        </video>
      )}

      <div
        className="absolute inset-0 pointer-events-none transition-colors duration-300"
        style={{
          backgroundColor: settings.overlayColor,
          opacity: settings.overlayOpacity / 100,
        }}
      />
    </div>
  );
});
