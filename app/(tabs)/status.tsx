import { useCallback, useMemo, useState } from "react";
import {
  ScrollView,
  Text,
  View,
  Pressable,
  StyleSheet,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { DText, DHeading } from "@/components/dyslexic-text";
import {
  useStore,
  MOOD_EMOJIS,
  MOOD_LABELS,
  TRIGGER_OPTIONS,
  CheckIn,
  JournalEntry,
  SymptomLog,
  Mood,
  SYMPTOM_CATEGORIES,
  SEVERITY_CONFIG,
} from "@/lib/store";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useMoodTheme } from "@/lib/mood-theme";

// ─── Helpers ────────────────────────────────────────────────────────

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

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

function formatTimestamp(ts: number): string {
  const d = new Date(ts);
  const h = d.getHours();
  const m = String(d.getMinutes()).padStart(2, "0");
  const ampm = h >= 12 ? "PM" : "AM";
  const h12 = h % 12 || 12;
  return `${h12}:${m} ${ampm}`;
}

function parseDateKey(key: string): { year: number; month: number; day: number } {
  const [y, m, d] = key.split("-").map(Number);
  return { year: y, month: m - 1, day: d };
}

// ─── Types ──────────────────────────────────────────────────────────

interface DayData {
  checkIns: CheckIn[];
  journals: JournalEntry[];
  symptoms: SymptomLog[];
  avgLevel: number;
  count: number;
}

// ─── Retroactive Check-In Modal ─────────────────────────────────────

function RetroactiveModal({
  visible,
  onClose,
  dateStr,
}: {
  visible: boolean;
  onClose: () => void;
  dateStr: string;
}) {
  const colors = useColors();
  const { addCheckIn, addJournalEntry } = useStore();
  const [level, setLevel] = useState(3);
  const [mood, setMood] = useState<Mood>("okay");
  const [journalText, setJournalText] = useState("");
  const [triggers, setTriggers] = useState<string[]>([]);

  const { year, month, day } = parseDateKey(dateStr);
  const displayDate = new Date(year, month, day).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  // Set timestamp to noon of the selected day
  const getTimestamp = () => new Date(year, month, day, 12, 0, 0).getTime();

  const handleSave = useCallback(() => {
    const ts = getTimestamp();
    addCheckIn(level, mood, ts);
    if (journalText.trim()) {
      addJournalEntry(
        { mood, stimulationLevel: level, text: journalText.trim(), triggers },
        ts
      );
    }
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setLevel(3);
    setMood("okay");
    setJournalText("");
    setTriggers([]);
    onClose();
  }, [level, mood, journalText, triggers, addCheckIn, addJournalEntry, onClose, dateStr]);

  const handleCancel = useCallback(() => {
    setLevel(3);
    setMood("okay");
    setJournalText("");
    setTriggers([]);
    onClose();
  }, [onClose]);

  const toggleTrigger = (t: string) => {
    setTriggers((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t]
    );
  };

  const LEVELS = [1, 2, 3, 4, 5];
  const LEVEL_LABELS = ["Calm", "Low", "Getting stimulated", "High", "Overwhelmed"];
  const MOODS: Mood[] = ["calm", "okay", "stressed", "overwhelmed", "shutdown"];

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
        >
          <ScrollView
            contentContainerStyle={styles.modalScroll}
            showsVerticalScrollIndicator={false}
          >
            {/* Header */}
            <View style={styles.modalHeader}>
              <Pressable
                onPress={handleCancel}
                style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
              >
                <DText style={{ color: colors.muted, fontSize: 16 }}>Cancel</DText>
              </Pressable>
              <DText bold style={{ color: colors.foreground, fontSize: 16 }}>
                Add Past Entry
              </DText>
              <View style={{ width: 50 }} />
            </View>

            {/* Date Display */}
            <View style={[styles.dateDisplay, { backgroundColor: colors.primary + "15", borderColor: colors.primary + "30" }]}>
              <Text style={{ fontSize: 20 }}>{"\u{1F4C5}"}</Text>
              <DText bold style={{ color: colors.primary, fontSize: 16 }}>
                {displayDate}
              </DText>
            </View>

            {/* Stimulation Level */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              How stimulated were you?
            </DText>
            <View style={styles.levelRow}>
              {LEVELS.map((l) => (
                <Pressable
                  key={l}
                  onPress={() => setLevel(l)}
                  style={({ pressed }) => [
                    styles.levelButton,
                    {
                      backgroundColor: level === l ? colors.primary : colors.surface,
                      borderColor: level === l ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <DText
                    bold
                    style={{
                      color: level === l ? "#FFFFFF" : colors.foreground,
                      fontSize: 18,
                    }}
                  >
                    {l}
                  </DText>
                </Pressable>
              ))}
            </View>
            <DText style={{ color: colors.muted, fontSize: 13, textAlign: "center", marginTop: 4 }}>
              {LEVEL_LABELS[level - 1]}
            </DText>

            {/* Mood */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              How were you feeling?
            </DText>
            <View style={styles.moodRow}>
              {MOODS.map((m) => (
                <Pressable
                  key={m}
                  onPress={() => setMood(m)}
                  style={({ pressed }) => [
                    styles.moodButton,
                    {
                      backgroundColor: mood === m ? colors.primary + "20" : colors.surface,
                      borderColor: mood === m ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 24 }}>{MOOD_EMOJIS[m]}</Text>
                  <DText
                    style={{
                      color: mood === m ? colors.primary : colors.muted,
                      fontSize: 11,
                      marginTop: 4,
                    }}
                  >
                    {MOOD_LABELS[m]}
                  </DText>
                </Pressable>
              ))}
            </View>

            {/* Triggers */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              Any triggers? (optional)
            </DText>
            <View style={styles.triggerGrid}>
              {TRIGGER_OPTIONS.map((t) => (
                <Pressable
                  key={t}
                  onPress={() => toggleTrigger(t)}
                  style={({ pressed }) => [
                    styles.triggerChip,
                    {
                      backgroundColor: triggers.includes(t) ? colors.primary : colors.surface,
                      borderColor: triggers.includes(t) ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <DText
                    style={{
                      color: triggers.includes(t) ? "#FFFFFF" : colors.foreground,
                      fontSize: 13,
                    }}
                  >
                    {t}
                  </DText>
                </Pressable>
              ))}
            </View>

            {/* Journal Note */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              Journal note (optional)
            </DText>
            <TextInput
              value={journalText}
              onChangeText={setJournalText}
              placeholder="How was your day? What happened?"
              placeholderTextColor={colors.muted}
              multiline
              textAlignVertical="top"
              style={[
                styles.journalInput,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  color: colors.foreground,
                  fontFamily: "OpenDyslexic-Regular",
                  fontSize: 16,
                  lineHeight: 28,
                  letterSpacing: 0.5,
                },
              ]}
            />

            {/* Save */}
            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.saveButton,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <DText bold style={{ color: "#FFFFFF", fontSize: 16 }}>
                Save Reflection
              </DText>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── Main Screen ────────────────────────────────────────────────────

export default function StatusScreen() {
  const { state } = useStore();
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { getHeatmapColor, getStimStyle } = useMoodTheme();

  const today = new Date();
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [retroModalDate, setRetroModalDate] = useState<string | null>(null);

  // Build day data map for current month
  const dayDataMap = useMemo(() => {
    const map: Record<string, DayData> = {};
    const monthStart = new Date(viewYear, viewMonth, 1).getTime();
    const monthEnd = new Date(viewYear, viewMonth + 1, 0, 23, 59, 59).getTime();

    state.checkIns.forEach((ci) => {
      if (ci.timestamp >= monthStart && ci.timestamp <= monthEnd) {
        const key = timestampToDateKey(ci.timestamp);
        if (!map[key]) map[key] = { checkIns: [], journals: [], symptoms: [], avgLevel: 0, count: 0 };
        map[key].checkIns.push(ci);
      }
    });

    state.journalEntries.forEach((je) => {
      if (je.timestamp >= monthStart && je.timestamp <= monthEnd) {
        const key = timestampToDateKey(je.timestamp);
        if (!map[key]) map[key] = { checkIns: [], journals: [], symptoms: [], avgLevel: 0, count: 0 };
        map[key].journals.push(je);
      }
    });

    state.symptomLogs.forEach((sl) => {
      if (sl.timestamp >= monthStart && sl.timestamp <= monthEnd) {
        const key = timestampToDateKey(sl.timestamp);
        if (!map[key]) map[key] = { checkIns: [], journals: [], symptoms: [], avgLevel: 0, count: 0 };
        map[key].symptoms.push(sl);
      }
    });

    // Calculate averages
    Object.keys(map).forEach((key) => {
      const d = map[key];
      if (d.checkIns.length > 0) {
        d.avgLevel = d.checkIns.reduce((sum, ci) => sum + ci.level, 0) / d.checkIns.length;
        d.count = d.checkIns.length;
      }
    });

    return map;
  }, [state.checkIns, state.journalEntries, state.symptomLogs, viewYear, viewMonth]);

  // Calendar grid
  const calendarDays = useMemo(() => {
    const daysInMonth = getDaysInMonth(viewYear, viewMonth);
    const firstDay = getFirstDayOfMonth(viewYear, viewMonth);
    const cells: (number | null)[] = [];
    for (let i = 0; i < firstDay; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(d);
    while (cells.length % 7 !== 0) cells.push(null);
    return cells;
  }, [viewYear, viewMonth]);

  // Month navigation
  const goToPrevMonth = useCallback(() => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
    setSelectedDay(null);
  }, [viewMonth]);

  const goToNextMonth = useCallback(() => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
    setSelectedDay(null);
  }, [viewMonth]);

  // Monthly stats
  const monthStats = useMemo(() => {
    const allCheckIns = Object.values(dayDataMap).flatMap((d) => d.checkIns);
    const daysTracked = Object.keys(dayDataMap).filter((k) => dayDataMap[k].checkIns.length > 0).length;
    const avgLevel = allCheckIns.length > 0
      ? allCheckIns.reduce((sum, ci) => sum + ci.level, 0) / allCheckIns.length
      : 0;
    const moodCounts: Record<string, number> = {};
    allCheckIns.forEach((ci) => {
      moodCounts[ci.mood] = (moodCounts[ci.mood] || 0) + 1;
    });
    const topMood = Object.entries(moodCounts).sort((a, b) => b[1] - a[1])[0];
    const overwhelmedDays = Object.values(dayDataMap).filter((d) => d.avgLevel >= 4).length;

    return { daysTracked, avgLevel, topMood, overwhelmedDays, totalCheckIns: allCheckIns.length };
  }, [dayDataMap]);

  // Selected day data
  const selectedDayData = selectedDay ? dayDataMap[selectedDay] : null;
  const selectedDayHasAnyData = selectedDayData
    ? selectedDayData.checkIns.length > 0 || selectedDayData.journals.length > 0 || selectedDayData.symptoms.length > 0
    : false;

  const isToday = (day: number) => {
    return viewYear === today.getFullYear() && viewMonth === today.getMonth() && day === today.getDate();
  };

  const isFutureDay = (day: number) => {
    const cellDate = new Date(viewYear, viewMonth, day);
    const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    return cellDate > todayDate;
  };

  // Day cell indicators: small dots showing what data types exist
  const getDayIndicators = (data: DayData | undefined) => {
    if (!data) return { hasCheckin: false, hasJournal: false, hasSymptom: false };
    return {
      hasCheckin: data.checkIns.length > 0,
      hasJournal: data.journals.length > 0,
      hasSymptom: data.symptoms.length > 0,
    };
  };

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 20, paddingTop: 8 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerRow}>
          <DHeading level={1} style={{ color: colors.foreground }}>
            Daily Status
          </DHeading>
        </View>
        <DText style={{ color: colors.muted, marginBottom: 20 }}>
          Track your patterns over time. Tap any past day to add a reflection.
        </DText>

        {/* Month Navigation */}
        <View style={[styles.monthNav, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Pressable
            onPress={goToPrevMonth}
            style={({ pressed }) => [styles.navButton, { opacity: pressed ? 0.5 : 1 }]}
          >
            <DText bold style={{ color: colors.primary, fontSize: 20 }}>{"\u2039"}</DText>
          </Pressable>
          <DText bold style={{ color: colors.foreground, fontSize: 17 }}>
            {MONTHS[viewMonth]} {viewYear}
          </DText>
          <Pressable
            onPress={goToNextMonth}
            style={({ pressed }) => [styles.navButton, { opacity: pressed ? 0.5 : 1 }]}
          >
            <DText bold style={{ color: colors.primary, fontSize: 20 }}>{"\u203A"}</DText>
          </Pressable>
        </View>

        {/* Calendar Grid */}
        <View style={[styles.calendarCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {/* Weekday headers */}
          <View style={styles.weekdayRow}>
            {WEEKDAYS.map((wd) => (
              <View key={wd} style={styles.weekdayCell}>
                <DText bold style={{ color: colors.muted, fontSize: 11, textAlign: "center" }}>
                  {wd}
                </DText>
              </View>
            ))}
          </View>

          {/* Day cells */}
          <View style={styles.daysGrid}>
            {calendarDays.map((day, idx) => {
              if (day === null) {
                return <View key={`empty-${idx}`} style={styles.dayCell} />;
              }
              const key = dateKey(viewYear, viewMonth, day);
              const data = dayDataMap[key];
              const hasCheckins = data && data.checkIns.length > 0;
              const heatColor = hasCheckins ? getHeatmapColor(data.avgLevel, isDark) : "transparent";
              const isSelected = selectedDay === key;
              const isTodayCell = isToday(day);
              const isFuture = isFutureDay(day);
              const indicators = getDayIndicators(data);

              return (
                <Pressable
                  key={key}
                  onPress={() => {
                    if (isFuture) return;
                    setSelectedDay(isSelected ? null : key);
                  }}
                  style={({ pressed }) => [
                    styles.dayCell,
                    {
                      backgroundColor: hasCheckins ? heatColor : "transparent",
                      borderColor: isSelected ? colors.primary : isTodayCell ? colors.primary + "60" : "transparent",
                      borderWidth: isSelected ? 2 : isTodayCell ? 1.5 : 0,
                      opacity: isFuture ? 0.3 : pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <DText
                    bold={isTodayCell}
                    style={{
                      color: hasCheckins ? (isDark ? "#FFFFFF" : "#2D3436") : colors.muted,
                      fontSize: 13,
                      textAlign: "center",
                    }}
                  >
                    {day}
                  </DText>
                  {/* Data type indicator dots */}
                  <View style={styles.indicatorRow}>
                    {indicators.hasCheckin && (
                      <View style={[styles.indicatorDot, { backgroundColor: colors.primary }]} />
                    )}
                    {indicators.hasJournal && (
                      <View style={[styles.indicatorDot, { backgroundColor: colors.success }]} />
                    )}
                    {indicators.hasSymptom && (
                      <View style={[styles.indicatorDot, { backgroundColor: colors.warning }]} />
                    )}
                  </View>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Legend */}
        <View style={styles.legendContainer}>
          <View style={styles.legendRow}>
            <DText style={{ color: colors.muted, fontSize: 11, marginRight: 8 }}>Low</DText>
            {[1, 2, 3, 4, 5].map((l) => (
              <View
                key={l}
                style={[styles.legendDot, { backgroundColor: getHeatmapColor(l, isDark) }]}
              />
            ))}
            <DText style={{ color: colors.muted, fontSize: 11, marginLeft: 8 }}>High</DText>
          </View>
          <View style={styles.legendRow}>
            <View style={[styles.indicatorDot, { backgroundColor: colors.primary }]} />
            <DText style={{ color: colors.muted, fontSize: 11, marginRight: 12 }}>Check-in</DText>
            <View style={[styles.indicatorDot, { backgroundColor: colors.success }]} />
            <DText style={{ color: colors.muted, fontSize: 11, marginRight: 12 }}>Journal</DText>
            <View style={[styles.indicatorDot, { backgroundColor: colors.warning }]} />
            <DText style={{ color: colors.muted, fontSize: 11 }}>Symptom</DText>
          </View>
        </View>

        {/* Monthly Summary */}
        <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <DText bold style={[styles.sectionLabel, { color: colors.muted }]}>
            Monthly Summary
          </DText>
          <View style={styles.statsGrid}>
            <View style={styles.statItem}>
              <DText bold style={{ color: colors.primary, fontSize: 24 }}>
                {monthStats.daysTracked}
              </DText>
              <DText style={{ color: colors.muted, fontSize: 12 }}>Days tracked</DText>
            </View>
            <View style={styles.statItem}>
              <DText bold style={{ color: colors.primary, fontSize: 24 }}>
                {monthStats.totalCheckIns}
              </DText>
              <DText style={{ color: colors.muted, fontSize: 12 }}>Check-ins</DText>
            </View>
            <View style={styles.statItem}>
              <DText bold style={{ color: monthStats.avgLevel >= 4 ? colors.error : monthStats.avgLevel >= 3 ? colors.warning : colors.success, fontSize: 24 }}>
                {monthStats.avgLevel > 0 ? monthStats.avgLevel.toFixed(1) : "\u2014"}
              </DText>
              <DText style={{ color: colors.muted, fontSize: 12 }}>Avg level</DText>
            </View>
            <View style={styles.statItem}>
              <DText bold style={{ color: colors.error, fontSize: 24 }}>
                {monthStats.overwhelmedDays}
              </DText>
              <DText style={{ color: colors.muted, fontSize: 12 }}>High days</DText>
            </View>
          </View>
          {monthStats.topMood && (
            <View style={[styles.topMoodRow, { borderTopColor: colors.border }]}>
              <DText style={{ color: colors.muted, fontSize: 13 }}>Most common mood:</DText>
              <Text style={{ fontSize: 20, marginLeft: 8 }}>
                {MOOD_EMOJIS[monthStats.topMood[0] as keyof typeof MOOD_EMOJIS]}
              </Text>
              <DText bold style={{ color: colors.foreground, fontSize: 14, marginLeft: 6 }}>
                {MOOD_LABELS[monthStats.topMood[0] as keyof typeof MOOD_LABELS]}
              </DText>
            </View>
          )}
        </View>

        {/* Selected Day Detail */}
        {selectedDay && (
          <View style={[styles.dayDetailCard, { backgroundColor: colors.surface, borderColor: colors.primary + "40" }]}>
            <DText bold style={[styles.sectionLabel, { color: colors.primary }]}>
              {new Date(selectedDay + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
            </DText>

            {selectedDayHasAnyData ? (
              <>
                {/* Check-ins Section */}
                {selectedDayData!.checkIns.length > 0 && (
                  <View style={styles.daySection}>
                    <View style={styles.daySectionHeader}>
                      <View style={[styles.sectionIcon, { backgroundColor: colors.primary + "20" }]}>
                        <DText style={{ fontSize: 14 }}>{"\u{2764}\u{FE0F}"}</DText>
                      </View>
                      <DText bold style={{ color: colors.foreground, fontSize: 15 }}>
                        Check-ins ({selectedDayData!.checkIns.length})
                      </DText>
                    </View>
                    {selectedDayData!.checkIns.map((ci) => {
                      const stimS = getStimStyle(ci.level, isDark);
                      return (
                        <View key={ci.id} style={[styles.dayItem, { borderLeftColor: stimS.color }]}>
                          <Text style={{ fontSize: 18 }}>{MOOD_EMOJIS[ci.mood]}</Text>
                          <View style={{ flex: 1 }}>
                            <DText style={{ color: colors.foreground, fontSize: 13 }}>
                              {MOOD_LABELS[ci.mood]} {"\u2022"} Level {ci.level}/5
                            </DText>
                            <DText style={{ color: colors.muted, fontSize: 11 }}>
                              {formatTimestamp(ci.timestamp)}
                            </DText>
                          </View>
                          <View style={[styles.levelBadge, { backgroundColor: stimS.color }]}>
                            <DText bold style={{ color: "#FFFFFF", fontSize: 12 }}>{ci.level}</DText>
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )}

                {/* Journal Entries Section */}
                {selectedDayData!.journals.length > 0 && (
                  <View style={styles.daySection}>
                    <View style={styles.daySectionHeader}>
                      <View style={[styles.sectionIcon, { backgroundColor: colors.success + "20" }]}>
                        <DText style={{ fontSize: 14 }}>{"\u{1F4DD}"}</DText>
                      </View>
                      <DText bold style={{ color: colors.foreground, fontSize: 15 }}>
                        Journal ({selectedDayData!.journals.length})
                      </DText>
                    </View>
                    {selectedDayData!.journals.map((je) => (
                      <View key={je.id} style={[styles.dayItem, { borderLeftColor: colors.success }]}>
                        <Text style={{ fontSize: 18 }}>{MOOD_EMOJIS[je.mood]}</Text>
                        <View style={{ flex: 1 }}>
                          <DText style={{ color: colors.foreground, fontSize: 13 }} numberOfLines={3}>
                            {je.text}
                          </DText>
                          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 4, marginTop: 4 }}>
                            {je.triggers.map((t) => (
                              <View key={t} style={[styles.triggerTag, { backgroundColor: colors.primary + "15" }]}>
                                <DText style={{ color: colors.primary, fontSize: 10 }}>{t}</DText>
                              </View>
                            ))}
                          </View>
                          <DText style={{ color: colors.muted, fontSize: 11, marginTop: 4 }}>
                            {formatTimestamp(je.timestamp)}
                          </DText>
                        </View>
                      </View>
                    ))}
                  </View>
                )}

                {/* Symptoms Section */}
                {selectedDayData!.symptoms.length > 0 && (
                  <View style={styles.daySection}>
                    <View style={styles.daySectionHeader}>
                      <View style={[styles.sectionIcon, { backgroundColor: colors.warning + "20" }]}>
                        <DText style={{ fontSize: 14 }}>{"\u{1F4CB}"}</DText>
                      </View>
                      <DText bold style={{ color: colors.foreground, fontSize: 15 }}>
                        Symptoms ({selectedDayData!.symptoms.length})
                      </DText>
                    </View>
                    {selectedDayData!.symptoms.map((sl) => {
                      const sev = SEVERITY_CONFIG.find((s) => s.key === sl.severity);
                      const cat = SYMPTOM_CATEGORIES.find((c) => c.key === sl.category);
                      return (
                        <View key={sl.id} style={[styles.dayItem, { borderLeftColor: sev?.color || colors.warning }]}>
                          <Text style={{ fontSize: 18 }}>{cat?.icon || "\u{1F4CB}"}</Text>
                          <View style={{ flex: 1 }}>
                            <DText style={{ color: colors.foreground, fontSize: 13 }}>
                              {sl.symptom}
                            </DText>
                            <DText style={{ color: colors.muted, fontSize: 11 }}>
                              {sev?.label} {"\u2022"} {cat?.label} {"\u2022"} {formatTimestamp(sl.timestamp)}
                            </DText>
                            {sl.notes.length > 0 && (
                              <DText style={{ color: colors.muted, fontSize: 12, marginTop: 4, fontStyle: "italic" }}>
                                {sl.notes}
                              </DText>
                            )}
                          </View>
                        </View>
                      );
                    })}
                  </View>
                )}

                {/* Add more to this day */}
                <Pressable
                  onPress={() => setRetroModalDate(selectedDay)}
                  style={({ pressed }) => [
                    styles.addMoreButton,
                    {
                      borderColor: colors.primary + "40",
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <DText style={{ color: colors.primary, fontSize: 14 }}>
                    + Add another reflection for this day
                  </DText>
                </Pressable>
              </>
            ) : (
              <View style={styles.emptyDay}>
                <Text style={{ fontSize: 32, marginBottom: 8 }}>{"\u{1F4AD}"}</Text>
                <DText style={{ color: colors.muted, textAlign: "center", marginBottom: 16 }}>
                  No data recorded for this day.
                </DText>
                <Pressable
                  onPress={() => setRetroModalDate(selectedDay)}
                  style={({ pressed }) => [
                    styles.retroButton,
                    {
                      backgroundColor: colors.primary,
                      opacity: pressed ? 0.9 : 1,
                      transform: [{ scale: pressed ? 0.97 : 1 }],
                    },
                  ]}
                >
                  <DText bold style={{ color: "#FFFFFF", fontSize: 15 }}>
                    Add Reflection for This Day
                  </DText>
                </Pressable>
                <DText style={{ color: colors.muted, fontSize: 12, textAlign: "center", marginTop: 10 }}>
                  Forgot to check in? No worries, add it now.
                </DText>
              </View>
            )}
          </View>
        )}
      </ScrollView>

      {/* Retroactive Modal */}
      {retroModalDate && (
        <RetroactiveModal
          visible={true}
          onClose={() => setRetroModalDate(null)}
          dateStr={retroModalDate}
        />
      )}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 8,
  },
  monthNav: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  navButton: {
    padding: 8,
  },
  calendarCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    marginBottom: 8,
  },
  weekdayRow: {
    flexDirection: "row",
    marginBottom: 8,
  },
  weekdayCell: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 4,
  },
  daysGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  dayCell: {
    width: "14.28%",
    aspectRatio: 1,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 10,
    position: "relative",
  },
  indicatorRow: {
    flexDirection: "row",
    position: "absolute",
    bottom: 3,
    gap: 2,
  },
  indicatorDot: {
    width: 4,
    height: 4,
    borderRadius: 2,
  },
  legendContainer: {
    alignItems: "center",
    marginBottom: 16,
    gap: 8,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  legendDot: {
    width: 18,
    height: 18,
    borderRadius: 4,
  },
  summaryCard: {
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  statsGrid: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  statItem: {
    alignItems: "center",
    flex: 1,
  },
  topMoodRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 0.5,
  },
  dayDetailCard: {
    borderRadius: 18,
    padding: 20,
    borderWidth: 1.5,
    marginBottom: 12,
  },
  daySection: {
    marginBottom: 16,
  },
  daySectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 10,
  },
  sectionIcon: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  dayItem: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderLeftWidth: 3,
    marginBottom: 6,
    borderRadius: 8,
  },
  levelBadge: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  triggerTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 6,
  },
  emptyDay: {
    alignItems: "center",
    paddingVertical: 24,
  },
  retroButton: {
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 14,
    alignItems: "center",
  },
  addMoreButton: {
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    borderStyle: "dashed",
    alignItems: "center",
    marginTop: 4,
  },
  // ─── Modal Styles ─────────────────────────────────────────────────
  modalContainer: {
    flex: 1,
    paddingTop: Platform.OS === "ios" ? 12 : 0,
  },
  modalScroll: {
    padding: 20,
    paddingBottom: 40,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  dateDisplay: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 14,
    paddingHorizontal: 18,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
  },
  fieldLabel: {
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 16,
  },
  levelRow: {
    flexDirection: "row",
    gap: 10,
  },
  levelButton: {
    flex: 1,
    aspectRatio: 1,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    maxHeight: 56,
  },
  moodRow: {
    flexDirection: "row",
    gap: 6,
  },
  moodButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
  },
  triggerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  triggerChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  journalInput: {
    minHeight: 100,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 20,
  },
});
