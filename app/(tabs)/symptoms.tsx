import { useCallback, useMemo, useState } from "react";
import {
  Text,
  View,
  Pressable,
  StyleSheet,
  TextInput,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { DText, DHeading } from "@/components/dyslexic-text";
import { useColors } from "@/hooks/use-colors";
import {
  useStore,
  SymptomLog,
  SymptomCategory,
  SymptomSeverity,
  SYMPTOM_CATEGORIES,
  SEVERITY_CONFIG,
} from "@/lib/store";

// ─── Log Symptom Modal ───────────────────────────────────────────────

function LogSymptomModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const colors = useColors();
  const { addSymptomLog } = useStore();
  const [category, setCategory] = useState<SymptomCategory>("sensory");
  const [symptom, setSymptom] = useState("");
  const [customSymptom, setCustomSymptom] = useState("");
  const [severity, setSeverity] = useState<SymptomSeverity>("moderate");
  const [notes, setNotes] = useState("");

  const currentCategory = SYMPTOM_CATEGORIES.find((c) => c.key === category)!;

  const handleSave = useCallback(() => {
    if (!symptom) return;
    addSymptomLog({ category, symptom, severity, notes: notes.trim() });
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setSymptom("");
    setCustomSymptom("");
    setNotes("");
    setSeverity("moderate");
    onClose();
  }, [category, symptom, severity, notes, addSymptomLog, onClose]);

  const handleCancel = useCallback(() => {
    setSymptom("");
    setCustomSymptom("");
    setNotes("");
    setSeverity("moderate");
    onClose();
  }, [onClose]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.flex1}
        >
          <ScrollView contentContainerStyle={styles.modalScroll} showsVerticalScrollIndicator={false}>
            {/* Header */}
            <View style={styles.modalHeader}>
              <Pressable
                onPress={handleCancel}
                style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
              >
                <DText style={{ color: colors.muted, fontSize: 16 }}>Cancel</DText>
              </Pressable>
              <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
                Log Symptom
              </DText>
              <View style={{ width: 50 }} />
            </View>

            {/* Category Selector */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              Category
            </DText>
            <View style={styles.categoryRow}>
              {SYMPTOM_CATEGORIES.map((cat) => (
                <Pressable
                  key={cat.key}
                  onPress={() => { setCategory(cat.key); setSymptom(""); }}
                  style={({ pressed }) => [
                    styles.categoryButton,
                    {
                      backgroundColor: category === cat.key ? colors.primary : colors.surface,
                      borderColor: category === cat.key ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text style={styles.categoryIcon}>{cat.icon}</Text>
                  <DText
                    style={{
                      color: category === cat.key ? "#FFFFFF" : colors.foreground,
                      fontSize: 12,
                      marginTop: 4,
                    }}
                  >
                    {cat.label}
                  </DText>
                </Pressable>
              ))}
            </View>

            {/* Symptom Picker */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              What are you experiencing?
            </DText>
            <View style={styles.symptomGrid}>
              {currentCategory.symptoms.map((s) => (
                <Pressable
                  key={s}
                  onPress={() => { setSymptom(s); setCustomSymptom(""); }}
                  style={({ pressed }) => [
                    styles.symptomChip,
                    {
                      backgroundColor: symptom === s && !customSymptom ? colors.primary : colors.surface,
                      borderColor: symptom === s && !customSymptom ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <DText
                    style={{
                      color: symptom === s && !customSymptom ? "#FFFFFF" : colors.foreground,
                      fontSize: 14,
                    }}
                  >
                    {s}
                  </DText>
                </Pressable>
              ))}
            </View>

            {/* Custom Symptom Input */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              Or describe your own
            </DText>
            <TextInput
              value={customSymptom}
              onChangeText={(text) => {
                setCustomSymptom(text);
                if (text.trim()) setSymptom(text.trim());
              }}
              placeholder="Type your own symptom..."
              placeholderTextColor={colors.muted}
              returnKeyType="done"
              style={[
                styles.customSymptomInput,
                {
                  backgroundColor: customSymptom ? colors.primary + "10" : colors.surface,
                  borderColor: customSymptom ? colors.primary : colors.border,
                  color: colors.foreground,
                  fontFamily: "OpenDyslexic-Regular",
                  fontSize: 16,
                  letterSpacing: 0.5,
                },
              ]}
            />

            {/* Severity */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              How intense is it?
            </DText>
            <View style={styles.severityRow}>
              {SEVERITY_CONFIG.map((sev) => (
                <Pressable
                  key={sev.key}
                  onPress={() => setSeverity(sev.key)}
                  style={({ pressed }) => [
                    styles.severityButton,
                    {
                      backgroundColor: severity === sev.key ? sev.color : colors.surface,
                      borderColor: severity === sev.key ? sev.color : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <DText
                    bold
                    style={{
                      color: severity === sev.key ? "#FFFFFF" : colors.foreground,
                      fontSize: 15,
                    }}
                  >
                    {sev.label}
                  </DText>
                </Pressable>
              ))}
            </View>

            {/* Notes */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              Notes (optional)
            </DText>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder="Any context? What were you doing?"
              placeholderTextColor={colors.muted}
              multiline
              textAlignVertical="top"
              style={[
                styles.notesInput,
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

            <Pressable
              onPress={handleSave}
              style={({ pressed }) => [
                styles.saveButton,
                {
                  backgroundColor: symptom ? colors.primary : colors.border,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <DText bold style={styles.saveButtonText}>Log Symptom</DText>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── Symptom Log Item ────────────────────────────────────────────────

function SymptomLogItem({ log, onDelete }: { log: SymptomLog; onDelete: () => void }) {
  const colors = useColors();
  const cat = SYMPTOM_CATEGORIES.find((c) => c.key === log.category);
  const sev = SEVERITY_CONFIG.find((s) => s.key === log.severity);

  const timeStr = useMemo(() => {
    const now = Date.now();
    const diff = now - log.timestamp;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return "Just now";
    if (mins < 60) return `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return `${days}d ago`;
  }, [log.timestamp]);

  return (
    <View
      style={[
        styles.logCard,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderLeftColor: sev?.color || colors.border,
          borderLeftWidth: 4,
        },
      ]}
    >
      <View style={styles.logHeader}>
        <Text style={styles.logCatIcon}>{cat?.icon}</Text>
        <View style={styles.logHeaderInfo}>
          <DText bold style={{ color: colors.foreground, fontSize: 15 }}>
            {log.symptom}
          </DText>
          <DText style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
            {cat?.label} {"\u2022"} {timeStr}
          </DText>
        </View>
        <View style={styles.logActions}>
          <View
            style={[styles.severityBadge, { backgroundColor: (sev?.color || colors.muted) + "20" }]}
          >
            <DText bold style={{ color: sev?.color || colors.muted, fontSize: 11 }}>
              {sev?.label}
            </DText>
          </View>
          <Pressable
            onPress={onDelete}
            style={({ pressed }) => [
              styles.deleteButton,
              { borderColor: colors.border, opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Text style={{ color: colors.error, fontSize: 12 }}>{"\u2715"}</Text>
          </Pressable>
        </View>
      </View>
      {log.notes.length > 0 && (
        <DText style={{ color: colors.muted, fontSize: 13, marginTop: 10, lineHeight: 22 }}>
          {log.notes}
        </DText>
      )}
    </View>
  );
}

// ─── Patterns Summary ────────────────────────────────────────────────

function PatternsSummary({ logs }: { logs: SymptomLog[] }) {
  const colors = useColors();

  const recentLogs = useMemo(() => {
    const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
    return logs.filter((l) => l.timestamp >= sevenDaysAgo);
  }, [logs]);

  const topSymptoms = useMemo(() => {
    const counts: Record<string, number> = {};
    recentLogs.forEach((l) => {
      counts[l.symptom] = (counts[l.symptom] || 0) + 1;
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);
  }, [recentLogs]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    recentLogs.forEach((l) => {
      counts[l.category] = (counts[l.category] || 0) + 1;
    });
    return counts;
  }, [recentLogs]);

  const severityCounts = useMemo(() => {
    const counts: Record<string, number> = { mild: 0, moderate: 0, severe: 0 };
    recentLogs.forEach((l) => {
      counts[l.severity] = (counts[l.severity] || 0) + 1;
    });
    return counts;
  }, [recentLogs]);

  if (recentLogs.length === 0) return null;

  const maxCount = Math.max(...topSymptoms.map(([, c]) => c), 1);

  return (
    <View className="bg-surface rounded-2xl p-5 mb-5 border border-border">
      <DText bold style={[styles.sectionLabel, { color: colors.muted }]}>
        Last 7 Days
      </DText>

      {/* Category breakdown */}
      <View style={styles.categoryBreakdown}>
        {SYMPTOM_CATEGORIES.map((cat) => {
          const count = categoryCounts[cat.key] || 0;
          return (
            <View key={cat.key} style={styles.catBreakdownItem}>
              <Text style={{ fontSize: 20 }}>{cat.icon}</Text>
              <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
                {count}
              </DText>
              <DText style={{ color: colors.muted, fontSize: 11 }}>{cat.label}</DText>
            </View>
          );
        })}
      </View>

      {/* Severity breakdown */}
      <View style={styles.severityBreakdown}>
        {SEVERITY_CONFIG.map((sev) => {
          const count = severityCounts[sev.key] || 0;
          const pct = recentLogs.length > 0 ? (count / recentLogs.length) * 100 : 0;
          return (
            <View key={sev.key} style={styles.sevBreakdownItem}>
              <View style={styles.sevBarContainer}>
                <View
                  style={[
                    styles.sevBar,
                    { backgroundColor: sev.color, width: `${Math.max(pct, 4)}%` },
                  ]}
                />
              </View>
              <DText style={{ color: colors.muted, fontSize: 12, width: 80 }}>
                {sev.label}: {count}
              </DText>
            </View>
          );
        })}
      </View>

      {/* Top symptoms */}
      {topSymptoms.length > 0 && (
        <>
          <DText bold style={[styles.sectionLabel, { color: colors.muted, marginTop: 16 }]}>
            Most Frequent
          </DText>
          {topSymptoms.map(([name, count]) => (
            <View key={name} style={styles.topSymptomRow}>
              <DText style={{ color: colors.foreground, fontSize: 14, flex: 1 }}>
                {name}
              </DText>
              <View style={styles.topSymptomBarContainer}>
                <View
                  style={[
                    styles.topSymptomBar,
                    { backgroundColor: colors.primary, width: `${(count / maxCount) * 100}%` },
                  ]}
                />
              </View>
              <DText bold style={{ color: colors.muted, fontSize: 14, width: 24, textAlign: "right" }}>
                {count}
              </DText>
            </View>
          ))}
        </>
      )}
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────

export default function SymptomsScreen() {
  const colors = useColors();
  const { state, deleteSymptomLog } = useStore();
  const [showLogModal, setShowLogModal] = useState(false);
  const [showPatterns, setShowPatterns] = useState(false);

  const logs = useMemo(
    () => [...state.symptomLogs].sort((a, b) => b.timestamp - a.timestamp),
    [state.symptomLogs]
  );

  const renderLog = useCallback(
    ({ item }: { item: SymptomLog }) => (
      <SymptomLogItem log={item} onDelete={() => deleteSymptomLog(item.id)} />
    ),
    [deleteSymptomLog]
  );

  return (
    <ScreenContainer className="px-5 pt-2">
      <FlatList
        data={logs}
        keyExtractor={(item) => item.id}
        renderItem={renderLog}
        ListHeaderComponent={
          <>
            <View className="mb-4 mt-2">
              <DHeading level={1} style={{ color: colors.foreground }}>
                Symptoms
              </DHeading>
              <DText style={{ color: colors.muted, marginTop: 4 }}>
                Track what you're experiencing
              </DText>
            </View>

            {/* Log Button */}
            <Pressable
              onPress={() => setShowLogModal(true)}
              style={({ pressed }) => [
                styles.logButton,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <DText bold style={{ color: "#FFFFFF", fontSize: 16 }}>
                + Log a Symptom
              </DText>
            </Pressable>

            {/* Patterns Toggle */}
            {logs.length >= 3 && (
              <Pressable
                onPress={() => setShowPatterns((p) => !p)}
                style={({ pressed }) => [
                  styles.patternsToggle,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text style={{ fontSize: 20 }}>{"\u{1F4CA}"}</Text>
                <View style={{ flex: 1 }}>
                  <DText bold style={{ color: colors.foreground, fontSize: 15 }}>
                    {showPatterns ? "Hide Patterns" : "View Patterns"}
                  </DText>
                  <DText style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
                    See your symptom trends
                  </DText>
                </View>
                <DText style={{ color: colors.muted, fontSize: 20 }}>
                  {showPatterns ? "\u25B2" : "\u25BC"}
                </DText>
              </Pressable>
            )}

            {/* Patterns */}
            {showPatterns && <PatternsSummary logs={logs} />}

            {/* History Header */}
            {logs.length > 0 && (
              <DText bold style={[styles.sectionLabel, { color: colors.muted, marginTop: 8 }]}>
                History ({logs.length})
              </DText>
            )}
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>{"\u{1F4CB}"}</Text>
            <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
              No symptoms logged yet
            </DText>
            <DText style={{ color: colors.muted, textAlign: "center", lineHeight: 24, marginTop: 8 }}>
              Tap "Log a Symptom" to start tracking what you're experiencing
            </DText>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      />

      <LogSymptomModal visible={showLogModal} onClose={() => setShowLogModal(false)} />
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex1: { flex: 1 },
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
  fieldLabel: {
    fontSize: 13,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 10,
    marginTop: 16,
  },
  categoryRow: {
    flexDirection: "row",
    gap: 8,
  },
  categoryButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
  },
  categoryIcon: {
    fontSize: 22,
  },
  symptomGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  symptomChip: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 20,
    borderWidth: 1,
  },
  severityRow: {
    flexDirection: "row",
    gap: 10,
  },
  severityButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
  },
  notesInput: {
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
  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  logButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 16,
  },
  patternsToggle: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  sectionLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  logCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 10,
  },
  logHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  logCatIcon: {
    fontSize: 24,
  },
  logHeaderInfo: {
    flex: 1,
  },
  logActions: {
    alignItems: "flex-end",
    gap: 6,
  },
  severityBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  deleteButton: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  categoryBreakdown: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: 16,
  },
  catBreakdownItem: {
    alignItems: "center",
    gap: 4,
  },
  severityBreakdown: {
    gap: 8,
  },
  sevBreakdownItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  sevBarContainer: {
    flex: 1,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#E5E7EB20",
    overflow: "hidden",
  },
  sevBar: {
    height: "100%",
    borderRadius: 5,
  },
  topSymptomRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 8,
  },
  topSymptomBarContainer: {
    width: 80,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E5E7EB20",
    overflow: "hidden",
  },
  topSymptomBar: {
    height: "100%",
    borderRadius: 4,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
  customSymptomInput: {
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 14,
    lineHeight: 24,
  },
});
