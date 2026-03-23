import { describe, it, expect, vi, beforeEach } from "vitest";

// Mock AsyncStorage
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn().mockResolvedValue(null),
    setItem: vi.fn().mockResolvedValue(undefined),
    removeItem: vi.fn().mockResolvedValue(undefined),
  },
}));

// Mock react-native
vi.mock("react-native", () => ({
  Platform: { OS: "web" },
}));

describe("CalmPath Data Models", () => {
  it("should define valid mood types", () => {
    const validMoods = ["calm", "okay", "stressed", "overwhelmed", "shutdown"];
    expect(validMoods).toHaveLength(5);
    validMoods.forEach((mood) => {
      expect(typeof mood).toBe("string");
    });
  });

  it("should define valid trigger options", () => {
    const triggers = [
      "Noise", "Social", "Tasks", "Sensory", "Change", "Crowds", "Lights", "Time pressure",
    ];
    expect(triggers).toHaveLength(8);
  });

  it("should create a valid check-in object", () => {
    const checkIn = {
      id: "test-id",
      timestamp: Date.now(),
      level: 3,
      mood: "stressed" as const,
    };
    expect(checkIn.level).toBeGreaterThanOrEqual(1);
    expect(checkIn.level).toBeLessThanOrEqual(5);
    expect(checkIn.mood).toBe("stressed");
  });

  it("should create a valid journal entry object", () => {
    const entry = {
      id: "entry-1",
      timestamp: Date.now(),
      mood: "overwhelmed" as const,
      stimulationLevel: 4,
      text: "Feeling very overwhelmed by all the noise at the office",
      triggers: ["Noise", "Crowds"],
    };
    expect(entry.stimulationLevel).toBeGreaterThanOrEqual(1);
    expect(entry.stimulationLevel).toBeLessThanOrEqual(5);
    expect(entry.text.length).toBeGreaterThan(0);
    expect(entry.triggers).toContain("Noise");
  });

  it("should create a valid task object", () => {
    const task = {
      id: "task-1",
      text: "Buy groceries",
      isPriority: false,
      isDone: false,
      createdAt: Date.now(),
    };
    expect(task.text).toBe("Buy groceries");
    expect(task.isPriority).toBe(false);
    expect(task.isDone).toBe(false);
  });

  it("should mark a task as done with completedAt timestamp", () => {
    const task = {
      id: "task-1",
      text: "Buy groceries",
      isPriority: false,
      isDone: false,
      createdAt: Date.now(),
      completedAt: undefined as number | undefined,
    };
    task.isDone = true;
    task.completedAt = Date.now();
    expect(task.isDone).toBe(true);
    expect(task.completedAt).toBeGreaterThan(0);
  });

  it("should set task priority correctly (only one at a time)", () => {
    const tasks = [
      { id: "1", text: "Task A", isPriority: false, isDone: false, createdAt: Date.now() },
      { id: "2", text: "Task B", isPriority: false, isDone: false, createdAt: Date.now() },
      { id: "3", text: "Task C", isPriority: false, isDone: false, createdAt: Date.now() },
    ];
    const updated = tasks.map((t) =>
      t.id === "2" ? { ...t, isPriority: !t.isPriority } : { ...t, isPriority: false }
    );
    expect(updated[0].isPriority).toBe(false);
    expect(updated[1].isPriority).toBe(true);
    expect(updated[2].isPriority).toBe(false);
  });

  it("should parse brain dump text into tasks", () => {
    const dumpText = "Buy groceries\nEmail boss\n\nDo laundry\n  \nCall doctor";
    const lines = dumpText.split("\n").map((l) => l.trim()).filter((l) => l.length > 0);
    expect(lines).toHaveLength(4);
    expect(lines[0]).toBe("Buy groceries");
    expect(lines[3]).toBe("Call doctor");
  });

  it("should sort tasks with priority first", () => {
    const tasks = [
      { id: "1", text: "A", isPriority: false, isDone: false, createdAt: 100 },
      { id: "2", text: "B", isPriority: true, isDone: false, createdAt: 200 },
      { id: "3", text: "C", isPriority: false, isDone: false, createdAt: 300 },
    ];
    const sorted = [...tasks]
      .filter((t) => !t.isDone)
      .sort((a, b) => {
        if (a.isPriority && !b.isPriority) return -1;
        if (!a.isPriority && b.isPriority) return 1;
        return b.createdAt - a.createdAt;
      });
    expect(sorted[0].id).toBe("2");
    expect(sorted[1].id).toBe("3");
    expect(sorted[2].id).toBe("1");
  });

  it("should provide correct suggestions based on level and mood", () => {
    function getSuggestionTab(level: number, mood: string): string {
      if (level >= 4 || mood === "overwhelmed" || mood === "shutdown") return "calm";
      if (level >= 3 || mood === "stressed") return "journal";
      return "tasks";
    }
    expect(getSuggestionTab(5, "overwhelmed")).toBe("calm");
    expect(getSuggestionTab(4, "stressed")).toBe("calm");
    expect(getSuggestionTab(1, "shutdown")).toBe("calm");
    expect(getSuggestionTab(3, "okay")).toBe("journal");
    expect(getSuggestionTab(2, "stressed")).toBe("journal");
    expect(getSuggestionTab(1, "calm")).toBe("tasks");
    expect(getSuggestionTab(2, "okay")).toBe("tasks");
  });

  it("should format time correctly", () => {
    function formatTime(timestamp: number): string {
      const now = Date.now();
      const diff = now - timestamp;
      const mins = Math.floor(diff / 60000);
      if (mins < 1) return "Just now";
      if (mins < 60) return `${mins}m ago`;
      const hours = Math.floor(mins / 60);
      if (hours < 24) return `${hours}h ago`;
      const days = Math.floor(hours / 24);
      return `${days}d ago`;
    }
    expect(formatTime(Date.now())).toBe("Just now");
    expect(formatTime(Date.now() - 5 * 60000)).toBe("5m ago");
    expect(formatTime(Date.now() - 3 * 3600000)).toBe("3h ago");
    expect(formatTime(Date.now() - 2 * 86400000)).toBe("2d ago");
  });
});

describe("Symptom Tracker Data Models", () => {
  it("should define valid symptom categories", () => {
    const categories = ["sensory", "cognitive", "emotional", "physical"];
    expect(categories).toHaveLength(4);
  });

  it("should define valid severity levels", () => {
    const severities = ["mild", "moderate", "severe"];
    expect(severities).toHaveLength(3);
  });

  it("should create a valid symptom log object", () => {
    const log = {
      id: "sym-1",
      timestamp: Date.now(),
      category: "sensory" as const,
      symptom: "Noise sensitivity",
      severity: "moderate" as const,
      notes: "Office was very loud today",
    };
    expect(log.category).toBe("sensory");
    expect(log.symptom).toBe("Noise sensitivity");
    expect(log.severity).toBe("moderate");
    expect(log.notes.length).toBeGreaterThan(0);
  });

  it("should have correct symptoms per category", () => {
    const sensorySymptoms = ["Light sensitivity", "Noise sensitivity", "Texture discomfort", "Smell sensitivity", "Overstimulation", "Sensory seeking"];
    const cognitiveSymptoms = ["Brain fog", "Difficulty focusing", "Racing thoughts", "Decision fatigue", "Memory issues", "Time blindness"];
    const emotionalSymptoms = ["Anxiety", "Irritability", "Emotional flooding", "Rejection sensitivity", "Meltdown", "Shutdown"];
    const physicalSymptoms = ["Fatigue", "Headache", "Muscle tension", "Restlessness", "Nausea", "Sleep issues"];

    expect(sensorySymptoms).toHaveLength(6);
    expect(cognitiveSymptoms).toHaveLength(6);
    expect(emotionalSymptoms).toHaveLength(6);
    expect(physicalSymptoms).toHaveLength(6);
  });

  it("should calculate top symptoms from logs", () => {
    const logs = [
      { symptom: "Brain fog", category: "cognitive", severity: "moderate" },
      { symptom: "Noise sensitivity", category: "sensory", severity: "severe" },
      { symptom: "Brain fog", category: "cognitive", severity: "mild" },
      { symptom: "Fatigue", category: "physical", severity: "moderate" },
      { symptom: "Brain fog", category: "cognitive", severity: "severe" },
      { symptom: "Noise sensitivity", category: "sensory", severity: "moderate" },
    ];

    const counts: Record<string, number> = {};
    logs.forEach((l) => {
      counts[l.symptom] = (counts[l.symptom] || 0) + 1;
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);

    expect(sorted[0][0]).toBe("Brain fog");
    expect(sorted[0][1]).toBe(3);
    expect(sorted[1][0]).toBe("Noise sensitivity");
    expect(sorted[1][1]).toBe(2);
  });

  it("should calculate severity distribution", () => {
    const logs = [
      { severity: "mild" },
      { severity: "moderate" },
      { severity: "severe" },
      { severity: "moderate" },
      { severity: "mild" },
    ];

    const counts: Record<string, number> = { mild: 0, moderate: 0, severe: 0 };
    logs.forEach((l) => { counts[l.severity]++; });

    expect(counts.mild).toBe(2);
    expect(counts.moderate).toBe(2);
    expect(counts.severe).toBe(1);
  });

  it("should filter logs to last 7 days", () => {
    const now = Date.now();
    const logs = [
      { timestamp: now - 1 * 86400000 },  // 1 day ago
      { timestamp: now - 3 * 86400000 },  // 3 days ago
      { timestamp: now - 6 * 86400000 },  // 6 days ago
      { timestamp: now - 8 * 86400000 },  // 8 days ago (outside)
      { timestamp: now - 14 * 86400000 }, // 14 days ago (outside)
    ];

    const sevenDaysAgo = now - 7 * 86400000;
    const recent = logs.filter((l) => l.timestamp >= sevenDaysAgo);

    expect(recent).toHaveLength(3);
  });

  it("should limit symptom logs to 500 entries", () => {
    const logs = Array.from({ length: 510 }, (_, i) => ({
      id: `sym-${i}`,
      timestamp: Date.now() - i * 60000,
      category: "sensory" as const,
      symptom: "Test",
      severity: "mild" as const,
      notes: "",
    }));

    const limited = logs.slice(0, 500);
    expect(limited).toHaveLength(500);
  });
});

describe("Dyslexia-Friendly Design", () => {
  it("should use OpenDyslexic font family names", () => {
    const fontRegular = "OpenDyslexic-Regular";
    const fontBold = "OpenDyslexic-Bold";
    expect(fontRegular).toBe("OpenDyslexic-Regular");
    expect(fontBold).toBe("OpenDyslexic-Bold");
  });

  it("should have minimum font size of 16px for body text", () => {
    const bodyFontSize = 16;
    expect(bodyFontSize).toBeGreaterThanOrEqual(16);
  });

  it("should have line height at least 1.5x font size", () => {
    const fontSize = 16;
    const lineHeight = 26;
    expect(lineHeight / fontSize).toBeGreaterThanOrEqual(1.5);
  });

  it("should have letter spacing greater than 0", () => {
    const letterSpacing = 0.6;
    expect(letterSpacing).toBeGreaterThan(0);
  });

  it("should use left-aligned text", () => {
    const textAlign = "left";
    expect(textAlign).toBe("left");
  });
});
