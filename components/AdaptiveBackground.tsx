"use client";

import { getMedia } from "@/lib/db";
import {
  BackgroundSettings,
  resolveForeground,
} from "@/lib/settings";
import { CSSProperties, memo, useEffect, useMemo, useState } from "react";

interface AdaptiveBackgroundProps {
  settings: BackgroundSettings;
  onErrorChange?: (message: string | null) => void;
}

interface BackgroundStyle extends CSSProperties {
  "--background-x": string;
  "--background-y": string;
  "--background-brightness": string;
  "--background-saturation": string;
  "--background-blur": string;
  "--veil-strength": string;
}

export default memo(function AdaptiveBackground({
  settings,
  onErrorChange,
}: AdaptiveBackgroundProps) {
  const [localSource, setLocalSource] = useState<string | null>(null);
  const mediaKey = `${settings.kind}:${settings.source}:${settings.localMedia}:${settings.mediaVersion}`;
  const [failedKey, setFailedKey] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let active = true;

    async function loadLocalMedia() {
      if (!settings.localMedia) {
        setLocalSource(null);
        return;
      }

      try {
        const stored = await getMedia();
        if (!stored) {
          if (active) {
            setLocalSource(null);
            setFailedKey(mediaKey);
            onErrorChange?.(
              "Saved background file is missing. Fallback theme is active.",
            );
          }
          return;
        }

        objectUrl = URL.createObjectURL(stored.blob);
        if (active) {
          setLocalSource(objectUrl);
          setFailedKey(null);
          onErrorChange?.(null);
        }
      } catch {
        if (active) {
          setFailedKey(mediaKey);
          onErrorChange?.(
            "Background file could not be read. Fallback theme is active.",
          );
        }
      }
    }

    void loadLocalMedia();

    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [
    onErrorChange,
    mediaKey,
    settings.localMedia,
    settings.mediaVersion,
  ]);

  useEffect(() => {
    onErrorChange?.(null);
  }, [
    onErrorChange,
    settings.kind,
    settings.preset,
    settings.source,
  ]);

  const source = settings.localMedia ? localSource : settings.source;
  const failed = failedKey === mediaKey;
  const showMedia =
    !failed && Boolean(source) && settings.kind !== "preset";
  const scheme = resolveForeground(settings);

  const style = useMemo<BackgroundStyle>(
    () => ({
      "--background-x": `${settings.focalX}%`,
      "--background-y": `${settings.focalY}%`,
      "--background-brightness": `${settings.brightness}%`,
      "--background-saturation": `${settings.saturation}%`,
      "--background-blur": `${settings.blur}px`,
      "--veil-strength": String(settings.veilStrength / 100),
    }),
    [
      settings.blur,
      settings.brightness,
      settings.focalX,
      settings.focalY,
      settings.saturation,
      settings.veilStrength,
    ],
  );

  const handleMediaError = () => {
    setFailedKey(mediaKey);
    onErrorChange?.(
      "Background stopped loading. Fallback theme is active.",
    );
  };

  const handleMediaLoad = () => {
    setFailedKey(null);
    onErrorChange?.(null);
  };

  return (
    <div
      className={`adaptive-background preset-${settings.preset}`}
      data-scheme={scheme}
      data-veil={settings.veilProfile}
      style={style}
      aria-hidden="true"
    >
      {showMedia && settings.kind === "image" && (
        // User-selected images may be blob URLs or arbitrary validated hosts.
        // Native img avoids turning the Next image optimizer into a proxy.
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="background-media"
          src={source ?? ""}
          alt=""
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={handleMediaLoad}
          onError={handleMediaError}
        />
      )}

      {showMedia && settings.kind === "video" && (
        <video
          className="background-media"
          src={source ?? ""}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onLoadedData={handleMediaLoad}
          onError={handleMediaError}
        />
      )}

      <div className="background-scrim" />
      <div className="contrast-canopy" />
      <div className="background-vignette" />
      <div className="background-grain" />
    </div>
  );
});
