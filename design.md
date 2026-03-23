# CalmPath — Design Document

## App Purpose

CalmPath is a sensory-friendly mobile app for ADHD and Autistic individuals. It helps users track when they become overstimulated or overwhelmed, provides tools to decompress and reduce stimulation, and offers a task prioritizer to help them return to a functional state.

## Screen List

| Screen | Tab | Description |
|--------|-----|-------------|
| Home / Check-In | Home | Central hub showing current stimulation level, quick check-in, and suggested actions |
| Calm Down | Calm | Breathing exercises, grounding techniques, and sensory tools to reduce stimulation |
| Journal | Journal | Log feelings, triggers, and overwhelm episodes with timestamps |
| Tasks | Tasks | Simple task prioritizer to break down overwhelming lists into manageable next steps |

## Primary Content and Functionality

### 1. Home / Check-In Screen
- **Stimulation Level Meter**: A simple visual slider (1–5 scale) showing current overwhelm level with calming color gradient (green → amber → red)
- **Quick Check-In Card**: "How are you feeling right now?" with emoji-based options (Calm, Okay, Stressed, Overwhelmed, Shutdown)
- **Suggested Action**: Based on the check-in level, suggest either "You're doing great", "Try a breathing exercise", or "Let's prioritize one thing"
- **Recent Journal Entries**: Last 2–3 journal entries as small preview cards
- **Stimulation History**: Simple weekly sparkline showing patterns over time

### 2. Calm Down Screen
- **Breathing Exercise**: Animated circle that expands/contracts for box breathing (4-4-4-4 pattern). Minimal, gentle animation
- **Grounding 5-4-3-2-1**: Guided walkthrough of the 5-4-3-2-1 grounding technique (5 things you see, 4 you touch, etc.)
- **Sensory Checklist**: Quick toggles — "Too loud?", "Too bright?", "Too crowded?", "Too much info?" with actionable suggestions for each
- **Timer**: A simple "take a break" countdown timer (5, 10, 15 min options) with gentle haptic pulse when done

### 3. Journal Screen
- **New Entry Button**: Prominent FAB-style button to start a new journal entry
- **Entry List**: FlatList of past entries showing date, mood emoji, and first line preview
- **Entry Detail**: Full text entry with mood tag, stimulation level at time of writing, and optional trigger tags (noise, social, tasks, sensory, change)
- **Entry Form**: Simple text input with mood selector and trigger tag chips

### 4. Tasks Screen
- **Task Input**: Add tasks quickly with a text field + add button
- **Task List**: All current tasks displayed as cards
- **Priority Sorter**: "What's the ONE thing?" — tap a task to mark it as the priority. It moves to the top with visual emphasis
- **Brain Dump Mode**: A freeform text area to dump everything on your mind, then convert lines into individual tasks
- **Done Section**: Completed tasks with satisfying checkmark animation

## Key User Flows

### Flow 1: "I'm overwhelmed right now"
1. User opens app → Home screen
2. Taps check-in → selects "Overwhelmed"
3. App suggests "Let's calm down first" → navigates to Calm Down tab
4. User does breathing exercise (60 seconds)
5. App suggests "Ready to tackle one thing?" → navigates to Tasks tab
6. User picks ONE priority task → focuses on it

### Flow 2: "I need to journal / decompress"
1. User opens app → taps Journal tab
2. Taps "New Entry" FAB
3. Selects mood, writes thoughts, tags triggers
4. Saves entry → returns to journal list
5. Feels lighter, can review patterns over time

### Flow 3: "My task list is overwhelming"
1. User opens app → taps Tasks tab
2. Uses Brain Dump to write everything down
3. Converts dump into individual tasks
4. Taps "What's the ONE thing?" to pick priority
5. Focuses on single task, marks done when complete

## Color Choices

The palette is intentionally soft, muted, and low-contrast to avoid sensory overload. No harsh neons or high-saturation colors.

| Token | Light | Dark | Purpose |
|-------|-------|------|---------|
| primary | #6B8F9E | #7BA7B8 | Muted teal — calming, not stimulating |
| background | #FAF9F7 | #1A1D1E | Warm off-white / soft dark — easy on eyes |
| surface | #F0EEEB | #242728 | Slightly warm card backgrounds |
| foreground | #2D3436 | #E8E6E3 | Soft near-black / warm near-white text |
| muted | #8B9DA4 | #7B8D94 | Subdued secondary text |
| border | #DDD9D4 | #3A3D3F | Gentle warm borders |
| success | #6BBF8A | #7DD09E | Soft green for completed states |
| warning | #D4A843 | #E0BD5E | Warm amber for caution |
| error | #C97070 | #D98B8B | Muted rose for alerts |
| calm | #A8C5D6 | #6B9BB5 | Light blue for calm states |
| stressed | #D4A843 | #E0BD5E | Amber for stressed states |
| overwhelmed | #C97070 | #D98B8B | Rose for overwhelmed states |

## Typography

- Large, readable font sizes (minimum 16px body text)
- Generous line height (1.5x) for readability
- Limited font weights to reduce visual noise (Regular + Semibold only)

## Interaction Design Principles

- **Minimal cognitive load**: Every screen has one primary action
- **No time pressure**: No countdowns, no urgency cues (except optional break timer)
- **Gentle feedback**: Soft haptics, no jarring sounds or vibrations
- **Predictable layout**: Consistent placement of elements across screens
- **Escape hatches**: Easy to dismiss any modal or go back at any time
- **Low stimulation defaults**: Muted colors, ample whitespace, rounded corners

## Data Model (Local AsyncStorage)

All data stored locally on device. No accounts, no cloud sync.

```
CheckIn {
  id: string (uuid)
  timestamp: number
  level: 1-5
  mood: "calm" | "okay" | "stressed" | "overwhelmed" | "shutdown"
}

JournalEntry {
  id: string (uuid)
  timestamp: number
  mood: "calm" | "okay" | "stressed" | "overwhelmed" | "shutdown"
  stimulationLevel: 1-5
  text: string
  triggers: string[] (from predefined set)
}

Task {
  id: string (uuid)
  text: string
  isPriority: boolean
  isDone: boolean
  createdAt: number
  completedAt?: number
}
```
