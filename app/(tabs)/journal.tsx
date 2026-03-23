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
import { useStore, Mood, MOOD_EMOJIS, MOOD_LABELS, JournalEntry } from "@/lib/store";

const MOODS: Mood[] = ["calm", "okay", "stressed", "overwhelmed", "shutdown"];
const TRIGGERS = ["Noise", "Social", "Tasks", "Sensory", "Change", "Crowds", "Lights", "Time pressure"];

// ─── New Entry Modal ─────────────────────────────────────────────────

function NewEntryModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const colors = useColors();
  const { addJournalEntry } = useStore();
  const [text, setText] = useState("");
  const [mood, setMood] = useState<Mood>("okay");
  const [level, setLevel] = useState(3);
  const [selectedTriggers, setSelectedTriggers] = useState<string[]>([]);

  const toggleTrigger = useCallback((trigger: string) => {
    setSelectedTriggers((prev) =>
      prev.includes(trigger) ? prev.filter((t) => t !== trigger) : [...prev, trigger]
    );
  }, []);

  const handleSave = useCallback(() => {
    if (!text.trim()) return;
    addJournalEntry({ text: text.trim(), mood, stimulationLevel: level, triggers: selectedTriggers });
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setText("");
    setMood("okay");
    setLevel(3);
    setSelectedTriggers([]);
    onClose();
  }, [text, mood, level, selectedTriggers, addJournalEntry, onClose]);

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.flex1}
        >
          <ScrollView contentContainerStyle={styles.modalScroll} showsVerticalScrollIndicator={false}>
            <View style={styles.modalHeader}>
              <Pressable
                onPress={() => { setText(""); setMood("okay"); setLevel(3); setSelectedTriggers([]); onClose(); }}
                style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
              >
                <DText style={{ color: colors.muted, fontSize: 16 }}>Cancel</DText>
              </Pressable>
              <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
                New Entry
              </DText>
              <View style={{ width: 50 }} />
            </View>

            {/* Mood */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              How are you feeling?
            </DText>
            <View style={styles.moodRow}>
              {MOODS.map((m) => (
                <Pressable
                  key={m}
                  onPress={() => setMood(m)}
                  style={({ pressed }) => [
                    styles.moodButton,
                    {
                      backgroundColor: mood === m ? colors.primary : colors.surface,
                      borderColor: mood === m ? colors.primary : colors.border,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}
                >
                  <Text style={styles.moodEmoji}>{MOOD_EMOJIS[m]}</Text>
                  <DText style={[styles.moodLabel, { color: mood === m ? "#FFFFFF" : colors.muted }]}>
                    {MOOD_LABELS[m]}
                  </DText>
                </Pressable>
              ))}
            </View>

            {/* Level */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              Stimulation level
            </DText>
            <View style={styles.levelRow}>
              {[1, 2, 3, 4, 5].map((l) => (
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
                  <DText bold style={{ color: level === l ? "#FFFFFF" : colors.foreground, fontSize: 18 }}>
                    {l}
                  </DText>
                </Pressable>
              ))}
            </View>

            {/* Triggers */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              What triggered this?
            </DText>
            <View style={styles.triggerGrid}>
              {TRIGGERS.map((trigger) => {
                const isSelected = selectedTriggers.includes(trigger);
                return (
                  <Pressable
                    key={trigger}
                    onPress={() => toggleTrigger(trigger)}
                    style={({ pressed }) => [
                      styles.triggerChip,
                      {
                        backgroundColor: isSelected ? colors.primary : colors.surface,
                        borderColor: isSelected ? colors.primary : colors.border,
                        opacity: pressed ? 0.7 : 1,
                      },
                    ]}
                  >
                    <DText style={{ color: isSelected ? "#FFFFFF" : colors.foreground, fontSize: 14 }}>
                      {trigger}
                    </DText>
                  </Pressable>
                );
              })}
            </View>

            {/* Text */}
            <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
              Write it out
            </DText>
            <TextInput
              value={text}
              onChangeText={setText}
              placeholder="What's going on? How does it feel? No judgment here..."
              placeholderTextColor={colors.muted}
              multiline
              textAlignVertical="top"
              style={[
                styles.textInput,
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
                  backgroundColor: text.trim() ? colors.primary : colors.border,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <DText bold style={styles.saveButtonText}>Save Entry</DText>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── Entry Detail Modal ──────────────────────────────────────────────

function EntryDetailModal({
  entry,
  onClose,
}: {
  entry: JournalEntry | null;
  onClose: () => void;
}) {
  const colors = useColors();
  if (!entry) return null;

  const date = new Date(entry.timestamp);
  const dateStr = date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });

  return (
    <Modal visible={!!entry} animationType="slide" presentationStyle="pageSheet">
      <View style={[styles.modalContainer, { backgroundColor: colors.background }]}>
        <ScrollView contentContainerStyle={styles.modalScroll} showsVerticalScrollIndicator={false}>
          <View style={styles.modalHeader}>
            <Pressable
              onPress={onClose}
              style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
            >
              <DText style={{ color: colors.muted, fontSize: 16 }}>Close</DText>
            </Pressable>
            <DText bold style={{ color: colors.foreground, fontSize: 18 }}>Entry</DText>
            <View style={{ width: 50 }} />
          </View>

          <DText style={{ color: colors.muted, marginBottom: 16 }}>{dateStr}</DText>

          <View style={[styles.detailMoodRow, { borderColor: colors.border }]}>
            <Text style={{ fontSize: 36 }}>{MOOD_EMOJIS[entry.mood]}</Text>
            <View>
              <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
                {MOOD_LABELS[entry.mood]}
              </DText>
              <DText style={{ color: colors.muted, fontSize: 14 }}>
                Stimulation: {entry.stimulationLevel}/5
              </DText>
            </View>
          </View>

          {entry.triggers.length > 0 && (
            <View style={styles.detailTriggers}>
              <DText bold style={[styles.fieldLabel, { color: colors.muted }]}>
                Triggers
              </DText>
              <View style={styles.triggerGrid}>
                {entry.triggers.map((t) => (
                  <View
                    key={t}
                    style={[styles.triggerChip, { backgroundColor: colors.primary + "15", borderColor: colors.primary }]}
                  >
                    <DText style={{ color: colors.primary, fontSize: 14 }}>{t}</DText>
                  </View>
                ))}
              </View>
            </View>
          )}

          <View style={[styles.detailTextBox, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <DText style={{ color: colors.foreground, fontSize: 16, lineHeight: 28 }}>
              {entry.text}
            </DText>
          </View>
        </ScrollView>
      </View>
    </Modal>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────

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

export default function JournalScreen() {
  const colors = useColors();
  const { state, deleteJournalEntry } = useStore();
  const [showNewEntry, setShowNewEntry] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<JournalEntry | null>(null);

  const entries = useMemo(
    () => [...state.journalEntries].sort((a, b) => b.timestamp - a.timestamp),
    [state.journalEntries]
  );

  const renderEntry = useCallback(
    ({ item }: { item: JournalEntry }) => (
      <Pressable
        onPress={() => setSelectedEntry(item)}
        style={({ pressed }) => [
          styles.entryCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <View style={styles.entryHeader}>
          <Text style={styles.entryEmoji}>{MOOD_EMOJIS[item.mood]}</Text>
          <View style={styles.entryHeaderInfo}>
            <DText bold style={{ color: colors.foreground, fontSize: 15 }}>
              {MOOD_LABELS[item.mood]}
            </DText>
            <DText style={{ color: colors.muted, fontSize: 12 }}>
              {formatTime(item.timestamp)} {"\u2022"} Level {item.stimulationLevel}/5
            </DText>
          </View>
          <Pressable
            onPress={() => deleteJournalEntry(item.id)}
            style={({ pressed }) => [
              styles.deleteButton,
              { borderColor: colors.border, opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <Text style={{ color: colors.error, fontSize: 12 }}>{"\u2715"}</Text>
          </Pressable>
        </View>
        <DText
          numberOfLines={3}
          style={{ color: colors.foreground, fontSize: 14, lineHeight: 24, marginTop: 10 }}
        >
          {item.text}
        </DText>
        {item.triggers.length > 0 && (
          <View style={styles.entryTriggers}>
            {item.triggers.slice(0, 3).map((t) => (
              <View
                key={t}
                style={[styles.entryTriggerChip, { backgroundColor: colors.primary + "12" }]}
              >
                <DText style={{ color: colors.primary, fontSize: 11 }}>{t}</DText>
              </View>
            ))}
          </View>
        )}
      </Pressable>
    ),
    [colors, deleteJournalEntry]
  );

  return (
    <ScreenContainer className="px-5 pt-2">
      <FlatList
        data={entries}
        keyExtractor={(item) => item.id}
        renderItem={renderEntry}
        ListHeaderComponent={
          <>
            <View className="mb-4 mt-2">
              <DHeading level={1} style={{ color: colors.foreground }}>
                Journal
              </DHeading>
              <DText style={{ color: colors.muted, marginTop: 4 }}>
                Write it out. No judgment here.
              </DText>
            </View>
            <Pressable
              onPress={() => setShowNewEntry(true)}
              style={({ pressed }) => [
                styles.newEntryButton,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <DText bold style={{ color: "#FFFFFF", fontSize: 16 }}>
                + New Entry
              </DText>
            </Pressable>
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>{"\u{1F4D3}"}</Text>
            <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
              No entries yet
            </DText>
            <DText style={{ color: colors.muted, textAlign: "center", marginTop: 8, lineHeight: 24 }}>
              Tap "New Entry" to start writing about how you're feeling
            </DText>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      />

      <NewEntryModal visible={showNewEntry} onClose={() => setShowNewEntry(false)} />
      <EntryDetailModal entry={selectedEntry} onClose={() => setSelectedEntry(null)} />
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
    gap: 4,
  },
  moodEmoji: {
    fontSize: 22,
  },
  moodLabel: {
    fontSize: 10,
  },
  levelRow: {
    flexDirection: "row",
    gap: 8,
  },
  levelButton: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  triggerGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  triggerChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
  },
  textInput: {
    minHeight: 160,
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
  newEntryButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
    marginBottom: 20,
  },
  entryCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    marginBottom: 12,
  },
  entryHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  entryEmoji: {
    fontSize: 28,
  },
  entryHeaderInfo: {
    flex: 1,
  },
  deleteButton: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  entryTriggers: {
    flexDirection: "row",
    gap: 6,
    marginTop: 10,
  },
  entryTriggerChip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
  },
  detailMoodRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    paddingBottom: 16,
    borderBottomWidth: 1,
    marginBottom: 16,
  },
  detailTriggers: {
    marginBottom: 16,
  },
  detailTextBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 18,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
});
