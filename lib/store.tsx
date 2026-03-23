import React, { createContext, useContext, useReducer, useEffect, useCallback, useRef } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

// ─── Types ───────────────────────────────────────────────────────────

export type Mood = "calm" | "okay" | "stressed" | "overwhelmed" | "shutdown";

export const MOOD_EMOJIS: Record<Mood, string> = {
  calm: "\u{1F60C}",
  okay: "\u{1F642}",
  stressed: "\u{1F615}",
  overwhelmed: "\u{1F630}",
  shutdown: "\u{1F636}",
};

export const MOOD_LABELS: Record<Mood, string> = {
  calm: "Calm",
  okay: "Okay",
  stressed: "Stressed",
  overwhelmed: "Overwhelmed",
  shutdown: "Shutdown",
};

export const TRIGGER_OPTIONS = [
  "Noise",
  "Social",
  "Tasks",
  "Sensory",
  "Change",
  "Crowds",
  "Lights",
  "Time pressure",
] as const;

export interface CheckIn {
  id: string;
  timestamp: number;
  level: number; // 1-5
  mood: Mood;
}

export interface JournalEntry {
  id: string;
  timestamp: number;
  mood: Mood;
  stimulationLevel: number;
  text: string;
  triggers: string[];
}

export interface Task {
  id: string;
  text: string;
  isPriority: boolean;
  isDone: boolean;
  createdAt: number;
  completedAt?: number;
}

export type SymptomCategory = "sensory" | "cognitive" | "emotional" | "physical";
export type SymptomSeverity = "mild" | "moderate" | "severe";

export const SYMPTOM_CATEGORIES: { key: SymptomCategory; label: string; icon: string; symptoms: string[] }[] = [
  {
    key: "sensory",
    label: "Sensory",
    icon: "\u{1F50A}",
    symptoms: ["Light sensitivity", "Noise sensitivity", "Texture discomfort", "Smell sensitivity", "Overstimulation", "Sensory seeking"],
  },
  {
    key: "cognitive",
    label: "Cognitive",
    icon: "\u{1F9E0}",
    symptoms: ["Brain fog", "Difficulty focusing", "Racing thoughts", "Decision fatigue", "Memory issues", "Time blindness"],
  },
  {
    key: "emotional",
    label: "Emotional",
    icon: "\u{1F49C}",
    symptoms: ["Anxiety", "Irritability", "Emotional flooding", "Rejection sensitivity", "Meltdown", "Shutdown"],
  },
  {
    key: "physical",
    label: "Physical",
    icon: "\u{1F4AA}",
    symptoms: ["Fatigue", "Headache", "Muscle tension", "Restlessness", "Nausea", "Sleep issues"],
  },
];

export const SEVERITY_CONFIG: { key: SymptomSeverity; label: string; color: string; darkColor: string }[] = [
  { key: "mild", label: "Mild", color: "#22C55E", darkColor: "#4ADE80" },
  { key: "moderate", label: "Moderate", color: "#F59E0B", darkColor: "#FBBF24" },
  { key: "severe", label: "Severe", color: "#EF4444", darkColor: "#F87171" },
];

export interface SymptomLog {
  id: string;
  timestamp: number;
  category: SymptomCategory;
  symptom: string;
  severity: SymptomSeverity;
  notes: string;
}

export interface AppState {
  checkIns: CheckIn[];
  journalEntries: JournalEntry[];
  tasks: Task[];
  symptomLogs: SymptomLog[];
  loaded: boolean;
}

// ─── Actions ─────────────────────────────────────────────────────────

type Action =
  | { type: "LOAD_DATA"; payload: Partial<AppState> }
  | { type: "ADD_CHECKIN"; payload: CheckIn }
  | { type: "ADD_JOURNAL_ENTRY"; payload: JournalEntry }
  | { type: "DELETE_JOURNAL_ENTRY"; payload: string }
  | { type: "ADD_TASK"; payload: Task }
  | { type: "TOGGLE_TASK_DONE"; payload: string }
  | { type: "SET_TASK_PRIORITY"; payload: string }
  | { type: "DELETE_TASK"; payload: string }
  | { type: "ADD_TASKS_FROM_DUMP"; payload: Task[] }
  | { type: "CLEAR_DONE_TASKS" }
  | { type: "ADD_SYMPTOM_LOG"; payload: SymptomLog }
  | { type: "DELETE_SYMPTOM_LOG"; payload: string };

const initialState: AppState = {
  checkIns: [],
  journalEntries: [],
  tasks: [],
  symptomLogs: [],
  loaded: false,
};

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "LOAD_DATA":
      return { ...state, ...action.payload, loaded: true };

    case "ADD_CHECKIN":
      return { ...state, checkIns: [action.payload, ...state.checkIns].slice(0, 100) };

    case "ADD_JOURNAL_ENTRY":
      return { ...state, journalEntries: [action.payload, ...state.journalEntries] };

    case "DELETE_JOURNAL_ENTRY":
      return {
        ...state,
        journalEntries: state.journalEntries.filter((e) => e.id !== action.payload),
      };

    case "ADD_TASK":
      return { ...state, tasks: [...state.tasks, action.payload] };

    case "TOGGLE_TASK_DONE": {
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload
            ? { ...t, isDone: !t.isDone, completedAt: !t.isDone ? Date.now() : undefined }
            : t
        ),
      };
    }

    case "SET_TASK_PRIORITY": {
      return {
        ...state,
        tasks: state.tasks.map((t) =>
          t.id === action.payload
            ? { ...t, isPriority: !t.isPriority }
            : { ...t, isPriority: false }
        ),
      };
    }

    case "DELETE_TASK":
      return { ...state, tasks: state.tasks.filter((t) => t.id !== action.payload) };

    case "ADD_TASKS_FROM_DUMP":
      return { ...state, tasks: [...state.tasks, ...action.payload] };

    case "CLEAR_DONE_TASKS":
      return { ...state, tasks: state.tasks.filter((t) => !t.isDone) };

    case "ADD_SYMPTOM_LOG":
      return { ...state, symptomLogs: [action.payload, ...state.symptomLogs].slice(0, 500) };

    case "DELETE_SYMPTOM_LOG":
      return { ...state, symptomLogs: state.symptomLogs.filter((s) => s.id !== action.payload) };

    default:
      return state;
  }
}

// ─── Context ─────────────────────────────────────────────────────────

interface StoreContextValue {
  state: AppState;
  dispatch: React.Dispatch<Action>;
  addCheckIn: (level: number, mood: Mood, customTimestamp?: number) => void;
  addJournalEntry: (entry: Omit<JournalEntry, "id" | "timestamp">, customTimestamp?: number) => void;
  deleteJournalEntry: (id: string) => void;
  addTask: (text: string) => void;
  toggleTaskDone: (id: string) => void;
  setTaskPriority: (id: string) => void;
  deleteTask: (id: string) => void;
  addTasksFromDump: (texts: string[]) => void;
  clearDoneTasks: () => void;
  addSymptomLog: (log: Omit<SymptomLog, "id" | "timestamp">) => void;
  deleteSymptomLog: (id: string) => void;
  getLatestCheckIn: () => CheckIn | undefined;
  getRecentJournalEntries: (count: number) => JournalEntry[];
}

const StoreContext = createContext<StoreContextValue | null>(null);

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// ─── Storage Keys ────────────────────────────────────────────────────

const STORAGE_KEYS = {
  checkIns: "@calmpath_checkins",
  journalEntries: "@calmpath_journal",
  tasks: "@calmpath_tasks",
  symptomLogs: "@calmpath_symptoms",
};

// ─── Provider ────────────────────────────────────────────────────────

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const stateRef = useRef(state);
  stateRef.current = state;

  // Load data from AsyncStorage on mount
  useEffect(() => {
    (async () => {
      try {
        const [checkInsRaw, journalRaw, tasksRaw, symptomsRaw] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.checkIns),
          AsyncStorage.getItem(STORAGE_KEYS.journalEntries),
          AsyncStorage.getItem(STORAGE_KEYS.tasks),
          AsyncStorage.getItem(STORAGE_KEYS.symptomLogs),
        ]);
        dispatch({
          type: "LOAD_DATA",
          payload: {
            checkIns: checkInsRaw ? JSON.parse(checkInsRaw) : [],
            journalEntries: journalRaw ? JSON.parse(journalRaw) : [],
            tasks: tasksRaw ? JSON.parse(tasksRaw) : [],
            symptomLogs: symptomsRaw ? JSON.parse(symptomsRaw) : [],
          },
        });
      } catch {
        dispatch({ type: "LOAD_DATA", payload: {} });
      }
    })();
  }, []);

  // Persist data whenever state changes
  useEffect(() => {
    if (!state.loaded) return;
    AsyncStorage.setItem(STORAGE_KEYS.checkIns, JSON.stringify(state.checkIns));
    AsyncStorage.setItem(STORAGE_KEYS.journalEntries, JSON.stringify(state.journalEntries));
    AsyncStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(state.tasks));
    AsyncStorage.setItem(STORAGE_KEYS.symptomLogs, JSON.stringify(state.symptomLogs));
  }, [state.checkIns, state.journalEntries, state.tasks, state.symptomLogs, state.loaded]);

  const addCheckIn = useCallback((level: number, mood: Mood, customTimestamp?: number) => {
    dispatch({
      type: "ADD_CHECKIN",
      payload: { id: generateId(), timestamp: customTimestamp ?? Date.now(), level, mood },
    });
  }, []);

  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, "id" | "timestamp">, customTimestamp?: number) => {
      dispatch({
        type: "ADD_JOURNAL_ENTRY",
        payload: { ...entry, id: generateId(), timestamp: customTimestamp ?? Date.now() },
      });
    },
    []
  );

  const deleteJournalEntry = useCallback((id: string) => {
    dispatch({ type: "DELETE_JOURNAL_ENTRY", payload: id });
  }, []);

  const addTask = useCallback((text: string) => {
    dispatch({
      type: "ADD_TASK",
      payload: {
        id: generateId(),
        text,
        isPriority: false,
        isDone: false,
        createdAt: Date.now(),
      },
    });
  }, []);

  const toggleTaskDone = useCallback((id: string) => {
    dispatch({ type: "TOGGLE_TASK_DONE", payload: id });
  }, []);

  const setTaskPriority = useCallback((id: string) => {
    dispatch({ type: "SET_TASK_PRIORITY", payload: id });
  }, []);

  const deleteTask = useCallback((id: string) => {
    dispatch({ type: "DELETE_TASK", payload: id });
  }, []);

  const addTasksFromDump = useCallback((texts: string[]) => {
    const tasks = texts
      .map((t) => t.trim())
      .filter((t) => t.length > 0)
      .map((text) => ({
        id: generateId(),
        text,
        isPriority: false,
        isDone: false,
        createdAt: Date.now(),
      }));
    dispatch({ type: "ADD_TASKS_FROM_DUMP", payload: tasks });
  }, []);

  const clearDoneTasks = useCallback(() => {
    dispatch({ type: "CLEAR_DONE_TASKS" });
  }, []);

  const addSymptomLog = useCallback(
    (log: Omit<SymptomLog, "id" | "timestamp">) => {
      dispatch({
        type: "ADD_SYMPTOM_LOG",
        payload: { ...log, id: generateId(), timestamp: Date.now() },
      });
    },
    []
  );

  const deleteSymptomLog = useCallback((id: string) => {
    dispatch({ type: "DELETE_SYMPTOM_LOG", payload: id });
  }, []);

  const getLatestCheckIn = useCallback(() => {
    return stateRef.current.checkIns[0];
  }, []);

  const getRecentJournalEntries = useCallback((count: number) => {
    return stateRef.current.journalEntries.slice(0, count);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        state,
        dispatch,
        addCheckIn,
        addJournalEntry,
        deleteJournalEntry,
        addTask,
        toggleTaskDone,
        setTaskPriority,
        deleteTask,
        addTasksFromDump,
        clearDoneTasks,
        addSymptomLog,
        deleteSymptomLog,
        getLatestCheckIn,
        getRecentJournalEntries,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}
