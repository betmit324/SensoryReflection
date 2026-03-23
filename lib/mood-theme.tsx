import React, { createContext, useContext, useState, useCallback, useMemo } from "react";
import type { Mood } from "@/lib/store";

// ─── Mood Color Palettes ────────────────────────────────────────────
// Each mood has a gradient-like palette: bg tint, accent, soft glow, text accent
export interface MoodPalette {
  bg: string;        // subtle background tint overlay
  accent: string;    // primary accent for the mood
  glow: string;      // soft glow / highlight color
  surface: string;   // card surface tint
  emoji: string;     // representative emoji
  label: string;     // mood label
}

const MOOD_PALETTES: Record<Mood, MoodPalette> = {
  calm: {
    bg: "#E8F5E9",
    accent: "#66BB6A",
    glow: "#A5D6A7",
    surface: "#F1F8F2",
    emoji: "\u{1F60C}",
    label: "Calm",
  },
  okay: {
    bg: "#E3F2FD",
    accent: "#42A5F5",
    glow: "#90CAF9",
    surface: "#EDF5FC",
    emoji: "\u{1F642}",
    label: "Okay",
  },
  stressed: {
    bg: "#FFF8E1",
    accent: "#FFA726",
    glow: "#FFD54F",
    surface: "#FFFBF0",
    emoji: "\u{1F615}",
    label: "Stressed",
  },
  overwhelmed: {
    bg: "#FBE9E7",
    accent: "#EF5350",
    glow: "#EF9A9A",
    surface: "#FFF3F1",
    emoji: "\u{1F630}",
    label: "Overwhelmed",
  },
  shutdown: {
    bg: "#ECEFF1",
    accent: "#78909C",
    glow: "#B0BEC5",
    surface: "#F4F6F7",
    emoji: "\u{1F636}",
    label: "Shutdown",
  },
};

const MOOD_PALETTES_DARK: Record<Mood, MoodPalette> = {
  calm: {
    bg: "#1B2E1B",
    accent: "#66BB6A",
    glow: "#2E7D32",
    surface: "#1E2E1E",
    emoji: "\u{1F60C}",
    label: "Calm",
  },
  okay: {
    bg: "#1A2533",
    accent: "#42A5F5",
    glow: "#1565C0",
    surface: "#1C2836",
    emoji: "\u{1F642}",
    label: "Okay",
  },
  stressed: {
    bg: "#2E2510",
    accent: "#FFA726",
    glow: "#E65100",
    surface: "#302818",
    emoji: "\u{1F615}",
    label: "Stressed",
  },
  overwhelmed: {
    bg: "#2E1A18",
    accent: "#EF5350",
    glow: "#C62828",
    surface: "#301C1A",
    emoji: "\u{1F630}",
    label: "Overwhelmed",
  },
  shutdown: {
    bg: "#1E2326",
    accent: "#78909C",
    glow: "#455A64",
    surface: "#222729",
    emoji: "\u{1F636}",
    label: "Shutdown",
  },
};

// ─── Stimulation Level Colors ───────────────────────────────────────
export interface StimLevelStyle {
  color: string;
  bgTint: string;
  label: string;
}

const STIM_LEVELS: StimLevelStyle[] = [
  { color: "#66BB6A", bgTint: "#E8F5E9", label: "Very calm" },
  { color: "#42A5F5", bgTint: "#E3F2FD", label: "Comfortable" },
  { color: "#FFA726", bgTint: "#FFF8E1", label: "Getting stimulated" },
  { color: "#EF5350", bgTint: "#FBE9E7", label: "Overstimulated" },
  { color: "#AB47BC", bgTint: "#F3E5F5", label: "Overwhelmed" },
];

const STIM_LEVELS_DARK: StimLevelStyle[] = [
  { color: "#66BB6A", bgTint: "#1B2E1B", label: "Very calm" },
  { color: "#42A5F5", bgTint: "#1A2533", label: "Comfortable" },
  { color: "#FFA726", bgTint: "#2E2510", label: "Getting stimulated" },
  { color: "#EF5350", bgTint: "#2E1A18", label: "Overstimulated" },
  { color: "#AB47BC", bgTint: "#2A1A2E", label: "Overwhelmed" },
];

// ─── Context ────────────────────────────────────────────────────────

interface MoodThemeContextValue {
  currentMood: Mood | null;
  stimLevel: number; // 1-5
  setCurrentMood: (mood: Mood | null) => void;
  setStimLevel: (level: number) => void;
  getMoodPalette: (mood?: Mood | null, isDark?: boolean) => MoodPalette;
  getStimStyle: (level?: number, isDark?: boolean) => StimLevelStyle;
  /** Get a color for the calendar heatmap based on average level */
  getHeatmapColor: (avgLevel: number, isDark?: boolean) => string;
}

const MoodThemeContext = createContext<MoodThemeContextValue | null>(null);

export function MoodThemeProvider({ children }: { children: React.ReactNode }) {
  const [currentMood, setCurrentMood] = useState<Mood | null>(null);
  const [stimLevel, setStimLevel] = useState(3);

  const getMoodPalette = useCallback((mood?: Mood | null, isDark?: boolean): MoodPalette => {
    const m = mood ?? currentMood ?? "okay";
    return isDark ? MOOD_PALETTES_DARK[m] : MOOD_PALETTES[m];
  }, [currentMood]);

  const getStimStyle = useCallback((level?: number, isDark?: boolean): StimLevelStyle => {
    const l = Math.max(1, Math.min(5, level ?? stimLevel));
    return isDark ? STIM_LEVELS_DARK[l - 1] : STIM_LEVELS[l - 1];
  }, [stimLevel]);

  const getHeatmapColor = useCallback((avgLevel: number, isDark?: boolean): string => {
    if (avgLevel <= 0) return isDark ? "#2A2D2F" : "#F0EEEB";
    const l = Math.max(1, Math.min(5, Math.round(avgLevel)));
    return isDark ? STIM_LEVELS_DARK[l - 1].color + "80" : STIM_LEVELS[l - 1].color + "60";
  }, []);

  const value = useMemo(() => ({
    currentMood,
    stimLevel,
    setCurrentMood,
    setStimLevel,
    getMoodPalette,
    getStimStyle,
    getHeatmapColor,
  }), [currentMood, stimLevel, getMoodPalette, getStimStyle, getHeatmapColor]);

  return (
    <MoodThemeContext.Provider value={value}>
      {children}
    </MoodThemeContext.Provider>
  );
}

export function useMoodTheme(): MoodThemeContextValue {
  const ctx = useContext(MoodThemeContext);
  if (!ctx) throw new Error("useMoodTheme must be used within MoodThemeProvider");
  return ctx;
}
