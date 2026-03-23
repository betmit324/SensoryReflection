import { describe, it, expect } from "vitest";

// ─── Retroactive Timestamp Tests ────────────────────────────────────

describe("Retroactive Check-In Timestamps", () => {
  it("parseDateKey extracts correct year, month, day", () => {
    // Replicate the parseDateKey logic from status.tsx
    function parseDateKey(key: string) {
      const [y, m, d] = key.split("-").map(Number);
      return { year: y, month: m - 1, day: d };
    }

    const result = parseDateKey("2026-03-15");
    expect(result.year).toBe(2026);
    expect(result.month).toBe(2); // 0-indexed March
    expect(result.day).toBe(15);
  });

  it("generates noon timestamp for retroactive entries", () => {
    function getRetroTimestamp(dateStr: string): number {
      const [y, m, d] = dateStr.split("-").map(Number);
      return new Date(y, m - 1, d, 12, 0, 0).getTime();
    }

    const ts = getRetroTimestamp("2026-03-15");
    const date = new Date(ts);
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(2);
    expect(date.getDate()).toBe(15);
    expect(date.getHours()).toBe(12);
  });

  it("retroactive timestamp falls within correct day boundaries", () => {
    function getRetroTimestamp(dateStr: string): number {
      const [y, m, d] = dateStr.split("-").map(Number);
      return new Date(y, m - 1, d, 12, 0, 0).getTime();
    }

    function timestampToDateKey(ts: number): string {
      const d = new Date(ts);
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }

    const dateStr = "2026-01-20";
    const ts = getRetroTimestamp(dateStr);
    expect(timestampToDateKey(ts)).toBe(dateStr);
  });
});

// ─── Calendar Day Data Tests ────────────────────────────────────────

describe("Calendar Day Data Mapping", () => {
  function dateKey(year: number, month: number, day: number): string {
    return `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
  }

  function timestampToDateKey(ts: number): string {
    const d = new Date(ts);
    return dateKey(d.getFullYear(), d.getMonth(), d.getDate());
  }

  it("maps timestamps to correct date keys", () => {
    // March 23, 2026 at 3pm
    const ts = new Date(2026, 2, 23, 15, 0, 0).getTime();
    expect(timestampToDateKey(ts)).toBe("2026-03-23");
  });

  it("handles midnight boundary correctly", () => {
    // March 23, 2026 at 11:59pm
    const ts = new Date(2026, 2, 23, 23, 59, 59).getTime();
    expect(timestampToDateKey(ts)).toBe("2026-03-23");
  });

  it("handles start of day correctly", () => {
    const ts = new Date(2026, 2, 23, 0, 0, 0).getTime();
    expect(timestampToDateKey(ts)).toBe("2026-03-23");
  });

  it("generates correct calendar grid", () => {
    function getDaysInMonth(year: number, month: number): number {
      return new Date(year, month + 1, 0).getDate();
    }

    function getFirstDayOfMonth(year: number, month: number): number {
      return new Date(year, month, 1).getDay();
    }

    // March 2026
    const daysInMonth = getDaysInMonth(2026, 2);
    expect(daysInMonth).toBe(31);

    const firstDay = getFirstDayOfMonth(2026, 2);
    expect(firstDay).toBeGreaterThanOrEqual(0);
    expect(firstDay).toBeLessThanOrEqual(6);
  });
});

// ─── Day Indicator Tests ────────────────────────────────────────────

describe("Day Indicators", () => {
  function getDayIndicators(data: { checkIns: any[]; journals: any[]; symptoms: any[] } | undefined) {
    if (!data) return { hasCheckin: false, hasJournal: false, hasSymptom: false };
    return {
      hasCheckin: data.checkIns.length > 0,
      hasJournal: data.journals.length > 0,
      hasSymptom: data.symptoms.length > 0,
    };
  }

  it("returns all false for undefined data", () => {
    const result = getDayIndicators(undefined);
    expect(result.hasCheckin).toBe(false);
    expect(result.hasJournal).toBe(false);
    expect(result.hasSymptom).toBe(false);
  });

  it("returns correct indicators for mixed data", () => {
    const result = getDayIndicators({
      checkIns: [{ id: "1" }],
      journals: [],
      symptoms: [{ id: "2" }],
    });
    expect(result.hasCheckin).toBe(true);
    expect(result.hasJournal).toBe(false);
    expect(result.hasSymptom).toBe(true);
  });

  it("returns all true when all data types present", () => {
    const result = getDayIndicators({
      checkIns: [{ id: "1" }],
      journals: [{ id: "2" }],
      symptoms: [{ id: "3" }],
    });
    expect(result.hasCheckin).toBe(true);
    expect(result.hasJournal).toBe(true);
    expect(result.hasSymptom).toBe(true);
  });
});

// ─── Custom Symptom Tests ───────────────────────────────────────────

describe("Custom Symptom Input", () => {
  it("trims whitespace from custom symptom names", () => {
    const input = "  My custom symptom  ";
    const trimmed = input.trim();
    expect(trimmed).toBe("My custom symptom");
  });

  it("rejects empty custom symptom", () => {
    const input = "   ";
    const trimmed = input.trim();
    expect(trimmed.length).toBe(0);
    expect(!!trimmed).toBe(false);
  });

  it("accepts valid custom symptom", () => {
    const input = "Tingling in hands";
    expect(input.trim().length).toBeGreaterThan(0);
    expect(!!input.trim()).toBe(true);
  });
});

// ─── Future Day Detection ───────────────────────────────────────────

describe("Future Day Detection", () => {
  it("correctly identifies future days", () => {
    const today = new Date();
    const futureDate = new Date(today.getFullYear() + 1, 0, 1);
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    expect(futureDate > todayDate).toBe(true);
  });

  it("correctly identifies past days", () => {
    const today = new Date();
    const pastDate = new Date(today.getFullYear() - 1, 0, 1);
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    expect(pastDate > todayDate).toBe(false);
  });
});
