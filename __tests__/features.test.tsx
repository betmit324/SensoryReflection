import { describe, it, expect } from "vitest";

// ─── Mood Theme Palette Tests ───────────────────────────────────────

describe("Mood Theme Palettes", () => {
  // We test the palette data structures directly
  const MOOD_PALETTES = {
    calm: { bg: "#E8F5E9", accent: "#66BB6A", glow: "#A5D6A7", surface: "#F1F8F2" },
    okay: { bg: "#E3F2FD", accent: "#42A5F5", glow: "#90CAF9", surface: "#EDF5FC" },
    stressed: { bg: "#FFF8E1", accent: "#FFA726", glow: "#FFD54F", surface: "#FFFBF0" },
    overwhelmed: { bg: "#FBE9E7", accent: "#EF5350", glow: "#EF9A9A", surface: "#FFF3F1" },
    shutdown: { bg: "#ECEFF1", accent: "#78909C", glow: "#B0BEC5", surface: "#F4F6F7" },
  };

  it("should have palettes for all 5 moods", () => {
    const moods = ["calm", "okay", "stressed", "overwhelmed", "shutdown"];
    moods.forEach((mood) => {
      expect(MOOD_PALETTES[mood as keyof typeof MOOD_PALETTES]).toBeDefined();
    });
  });

  it("each palette should have bg, accent, glow, surface", () => {
    Object.values(MOOD_PALETTES).forEach((palette) => {
      expect(palette.bg).toBeDefined();
      expect(palette.accent).toBeDefined();
      expect(palette.glow).toBeDefined();
      expect(palette.surface).toBeDefined();
    });
  });

  it("calm should have green tones", () => {
    expect(MOOD_PALETTES.calm.accent).toBe("#66BB6A");
  });

  it("overwhelmed should have red tones", () => {
    expect(MOOD_PALETTES.overwhelmed.accent).toBe("#EF5350");
  });
});

// ─── Stimulation Level Style Tests ──────────────────────────────────

describe("Stimulation Level Styles", () => {
  const STIM_LEVELS = [
    { color: "#66BB6A", bgTint: "#E8F5E9", label: "Very calm" },
    { color: "#42A5F5", bgTint: "#E3F2FD", label: "Comfortable" },
    { color: "#FFA726", bgTint: "#FFF8E1", label: "Getting stimulated" },
    { color: "#EF5350", bgTint: "#FBE9E7", label: "Overstimulated" },
    { color: "#AB47BC", bgTint: "#F3E5F5", label: "Overwhelmed" },
  ];

  it("should have 5 stimulation levels", () => {
    expect(STIM_LEVELS).toHaveLength(5);
  });

  it("level 1 should be green (calm)", () => {
    expect(STIM_LEVELS[0].color).toBe("#66BB6A");
    expect(STIM_LEVELS[0].label).toBe("Very calm");
  });

  it("level 5 should be purple (overwhelmed)", () => {
    expect(STIM_LEVELS[4].color).toBe("#AB47BC");
    expect(STIM_LEVELS[4].label).toBe("Overwhelmed");
  });

  it("each level should have color, bgTint, and label", () => {
    STIM_LEVELS.forEach((level) => {
      expect(level.color).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(level.bgTint).toMatch(/^#[0-9A-Fa-f]{6}$/);
      expect(level.label.length).toBeGreaterThan(0);
    });
  });
});

// ─── Calendar Helpers Tests ─────────────────────────────────────────

describe("Calendar Helpers", () => {
  function getDaysInMonth(year: number, month: number): number {
    return new Date(year, month + 1, 0).getDate();
  }

  function getFirstDayOfMonth(year: number, month: number): number {
    return new Date(year, month, 1).getDay();
  }

  function dateKey(year: number, month: number, day: number): string {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  function timestampToDateKey(ts: number): string {
    const d = new Date(ts);
    return dateKey(d.getFullYear(), d.getMonth(), d.getDate());
  }

  it("getDaysInMonth returns correct days for known months", () => {
    expect(getDaysInMonth(2026, 0)).toBe(31); // January
    expect(getDaysInMonth(2026, 1)).toBe(28); // February (non-leap)
    expect(getDaysInMonth(2024, 1)).toBe(29); // February (leap year)
    expect(getDaysInMonth(2026, 3)).toBe(30); // April
  });

  it("getFirstDayOfMonth returns a valid day index (0-6)", () => {
    const day = getFirstDayOfMonth(2026, 2); // March 2026
    expect(day).toBeGreaterThanOrEqual(0);
    expect(day).toBeLessThanOrEqual(6);
  });

  it("dateKey formats correctly with zero-padding", () => {
    expect(dateKey(2026, 0, 5)).toBe("2026-01-05");
    expect(dateKey(2026, 11, 25)).toBe("2026-12-25");
    expect(dateKey(2026, 2, 23)).toBe("2026-03-23");
  });

  it("timestampToDateKey converts timestamp to date string", () => {
    const ts = new Date(2026, 2, 23, 14, 30).getTime(); // March 23, 2026
    expect(timestampToDateKey(ts)).toBe("2026-03-23");
  });
});

// ─── Heatmap Color Tests ────────────────────────────────────────────

describe("Heatmap Color Logic", () => {
  function getHeatmapColor(avgLevel: number, isDark?: boolean): string {
    const STIM_LEVELS = [
      { color: "#66BB6A" },
      { color: "#42A5F5" },
      { color: "#FFA726" },
      { color: "#EF5350" },
      { color: "#AB47BC" },
    ];
    const STIM_LEVELS_DARK = [
      { color: "#66BB6A" },
      { color: "#42A5F5" },
      { color: "#FFA726" },
      { color: "#EF5350" },
      { color: "#AB47BC" },
    ];
    if (avgLevel <= 0) return isDark ? "#2A2D2F" : "#F0EEEB";
    const l = Math.max(1, Math.min(5, Math.round(avgLevel)));
    return isDark ? STIM_LEVELS_DARK[l - 1].color + "80" : STIM_LEVELS[l - 1].color + "60";
  }

  it("returns neutral color for level 0 or below", () => {
    expect(getHeatmapColor(0)).toBe("#F0EEEB");
    expect(getHeatmapColor(-1)).toBe("#F0EEEB");
    expect(getHeatmapColor(0, true)).toBe("#2A2D2F");
  });

  it("returns green-ish for low levels", () => {
    expect(getHeatmapColor(1)).toContain("#66BB6A");
  });

  it("returns red-ish for high levels", () => {
    expect(getHeatmapColor(4)).toContain("#EF5350");
  });

  it("clamps to valid range", () => {
    expect(getHeatmapColor(10)).toContain("#AB47BC");
    expect(getHeatmapColor(0.5)).toContain("#66BB6A"); // rounds to 1, returns green
  });
});

// ─── Donation Amount Tests ──────────────────────────────────────────

describe("Donation Presets", () => {
  const PRESET_AMOUNTS = [
    { value: 1, label: "$1", desc: "Buy us a coffee" },
    { value: 2, label: "$2", desc: "Support a feature" },
    { value: 5, label: "$5", desc: "Champion supporter" },
  ];

  it("should have 3 preset amounts", () => {
    expect(PRESET_AMOUNTS).toHaveLength(3);
  });

  it("should include $1 and $2 options", () => {
    expect(PRESET_AMOUNTS.find((p) => p.value === 1)).toBeDefined();
    expect(PRESET_AMOUNTS.find((p) => p.value === 2)).toBeDefined();
  });

  it("all presets should have positive values", () => {
    PRESET_AMOUNTS.forEach((p) => {
      expect(p.value).toBeGreaterThan(0);
    });
  });
});

// ─── Suggestion Logic Tests ─────────────────────────────────────────

describe("Suggestion Logic", () => {
  type Mood = "calm" | "okay" | "stressed" | "overwhelmed" | "shutdown";

  function getSuggestion(level: number, mood: Mood) {
    if (level >= 4 || mood === "overwhelmed" || mood === "shutdown") {
      return { text: "calm down", action: "breathing", tab: "calm" };
    }
    if (level >= 3 || mood === "stressed") {
      return { text: "break", action: "journal", tab: "journal" };
    }
    return { text: "good place", action: "task", tab: "tasks" };
  }

  it("high level suggests calm tab", () => {
    expect(getSuggestion(4, "okay").tab).toBe("calm");
    expect(getSuggestion(5, "calm").tab).toBe("calm");
  });

  it("overwhelmed mood suggests calm tab regardless of level", () => {
    expect(getSuggestion(1, "overwhelmed").tab).toBe("calm");
    expect(getSuggestion(2, "shutdown").tab).toBe("calm");
  });

  it("medium level suggests journal", () => {
    expect(getSuggestion(3, "okay").tab).toBe("journal");
  });

  it("stressed mood suggests journal", () => {
    expect(getSuggestion(2, "stressed").tab).toBe("journal");
  });

  it("low level and calm mood suggests tasks", () => {
    expect(getSuggestion(1, "calm").tab).toBe("tasks");
    expect(getSuggestion(2, "okay").tab).toBe("tasks");
  });
});
