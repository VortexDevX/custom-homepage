"use client";

import { useEffect, useState } from "react";
import { ClockSettings } from "@/lib/storage";
import { motion } from "framer-motion";

interface ClockWidgetProps {
  settings: ClockSettings;
}

const fonts = {
  sans: "font-sans",
  inter: "var(--font-inter)",
  roboto: "var(--font-roboto)",
};

const weights = {
  light: "font-light",
  normal: "font-normal",
  bold: "font-bold",
};

const sizes = {
  sm: "text-4xl",
  md: "text-6xl",
  lg: "text-8xl",
  xl: "text-9xl",
  xxl: "text-[12rem] leading-none",
};

const dateSizes = {
  sm: "text-base",
  md: "text-lg",
  lg: "text-xl",
  xl: "text-2xl",
  xxl: "text-3xl",
};

export default function ClockWidget({ settings }: ClockWidgetProps) {
  const [time, setTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (date: Date) => {
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const seconds = date.getSeconds();

    if (settings.format === "12h") {
      hours = hours % 12 || 12;
    }

    const pad = (n: number) => n.toString().padStart(2, "0");

    // Date formatting
    const dateStr = date.toLocaleDateString("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
    });

    return {
      time: `${pad(hours)}:${pad(minutes)}`,
      seconds: pad(seconds),
      date: dateStr,
    };
  };

  const { time: timeStr, seconds: secStr, date: dateStr } = formatTime(time);

  // Handle font class vs style variable
  const fontClass =
    settings.font === "inter" || settings.font === "roboto"
      ? "" // handled by style
      : fonts[settings.font];

  const fontStyle =
    settings.font === "inter" || settings.font === "roboto"
      ? { fontFamily: fonts[settings.font] }
      : {};

  return (
    <div className="flex flex-col items-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className={`flex items-baseline gap-4 select-none ${fontClass} ${weights[settings.weight]}`}
        style={{
          textShadow: "0 10px 30px rgba(0,0,0,0.2)",
          ...fontStyle,
        }}
      >
        <span className={sizes[settings.size]}>{timeStr}</span>
        {settings.showSeconds && (
          <span className={`text-3xl opacity-60 font-light`}>{secStr}</span>
        )}
      </motion.div>

      {settings.showDate && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`mt-4 opacity-80 tracking-wide ${fontClass} font-light ${dateSizes[settings.size]}`}
          style={fontStyle}
        >
          {dateStr}
        </motion.div>
      )}
    </div>
  );
}
