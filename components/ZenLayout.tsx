"use client";

import { AppSettings } from "@/lib/storage";
import ClockWidget from "./ClockWidget";
import { ReactNode, memo } from "react";

interface ZenLayoutProps {
  settings: AppSettings;
  children?: ReactNode; // For future widgets or settings button
}

export default memo(function ZenLayout({ settings, children }: ZenLayoutProps) {
  const { position, customX, customY } = settings.clock;

  const getPositionClasses = () => {
    switch (position) {
      case "top-left":
        return "items-start justify-start p-12";
      case "top-right":
        return "items-end justify-start p-12"; // items-end(right), justify-start(top)
      case "bottom-left":
        return "items-start justify-end p-12"; // items-start(left), justify-end(bottom)
      case "bottom-right":
        return "items-end justify-end p-12";
      case "center":
        return "items-center justify-center";
      case "custom":
        return ""; // handled by style
      default:
        return "items-center justify-center";
    }
  };

  const style =
    position === "custom"
      ? {
          position: "absolute" as const,
          left: `${customX || 50}%`,
          top: `${customY || 50}%`,
          transform: "translate(-50%, -50%)",
        }
      : {};

  return (
    <div className="relative z-10 w-full h-screen text-white">
      {/* Clock Container */}
      <div className={`absolute inset-0 flex flex-col ${getPositionClasses()}`}>
        <div style={style}>
          <ClockWidget settings={settings.clock} />
        </div>
      </div>

      {/* Floating Children (Settings Button, etc) */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="w-full h-full pointer-events-auto">{children}</div>
      </div>
    </div>
  );
});
