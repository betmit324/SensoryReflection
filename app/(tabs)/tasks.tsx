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
import { useStore, Task } from "@/lib/store";

// ─── Brain Dump Modal ────────────────────────────────────────────────

function BrainDumpModal({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const colors = useColors();
  const { addTasksFromDump } = useStore();
  const [dumpText, setDumpText] = useState("");

  const handleConvert = useCallback(() => {
    const lines = dumpText.split("\n").filter((l) => l.trim().length > 0);
    if (lines.length === 0) return;
    addTasksFromDump(lines);
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    setDumpText("");
    onClose();
  }, [dumpText, addTasksFromDump, onClose]);

  const lineCount = dumpText.split("\n").filter((l) => l.trim().length > 0).length;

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
                onPress={() => { setDumpText(""); onClose(); }}
                style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
              >
                <DText style={{ color: colors.muted, fontSize: 16 }}>Cancel</DText>
              </Pressable>
              <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
                Brain Dump
              </DText>
              <View style={{ width: 50 }} />
            </View>

            <DText style={{ color: colors.muted, lineHeight: 26, marginBottom: 16 }}>
              Write everything on your mind, one thing per line. Don't worry about order or importance — just get it out of your head.
            </DText>

            <TextInput
              value={dumpText}
              onChangeText={setDumpText}
              placeholder={"Buy groceries\nEmail boss\nDo laundry\nCall doctor\n..."}
              placeholderTextColor={colors.muted}
              multiline
              textAlignVertical="top"
              style={[
                styles.dumpInput,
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

            {lineCount > 0 && (
              <DText style={{ color: colors.muted, textAlign: "center", marginVertical: 12, fontSize: 14 }}>
                {lineCount} {lineCount === 1 ? "task" : "tasks"} found
              </DText>
            )}

            <Pressable
              onPress={handleConvert}
              style={({ pressed }) => [
                styles.actionButton,
                {
                  backgroundColor: lineCount > 0 ? colors.primary : colors.border,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                },
              ]}
            >
              <DText bold style={styles.actionButtonText}>Convert to Tasks</DText>
            </Pressable>
          </ScrollView>
        </KeyboardAvoidingView>
      </View>
    </Modal>
  );
}

// ─── Task Item ───────────────────────────────────────────────────────

function TaskItem({
  task,
  onToggleDone,
  onSetPriority,
  onDelete,
}: {
  task: Task;
  onToggleDone: () => void;
  onSetPriority: () => void;
  onDelete: () => void;
}) {
  const colors = useColors();

  return (
    <View
      style={[
        styles.taskCard,
        {
          backgroundColor: task.isPriority ? colors.primary + "10" : colors.surface,
          borderColor: task.isPriority ? colors.primary : colors.border,
          borderLeftWidth: task.isPriority ? 4 : 1,
        },
      ]}
    >
      <View style={styles.taskRow}>
        <Pressable
          onPress={onToggleDone}
          style={({ pressed }) => [
            styles.checkbox,
            {
              backgroundColor: task.isDone ? colors.success : "transparent",
              borderColor: task.isDone ? colors.success : colors.border,
              opacity: pressed ? 0.7 : 1,
            },
          ]}
        >
          {task.isDone && <Text style={styles.checkmark}>{"\u2713"}</Text>}
        </Pressable>

        <View style={styles.taskContent}>
          <DText
            style={{
              color: task.isDone ? colors.muted : colors.foreground,
              textDecorationLine: task.isDone ? "line-through" : "none",
              fontSize: 15,
              lineHeight: 24,
            }}
          >
            {task.text}
          </DText>
          {task.isPriority && (
            <DText style={{ color: colors.primary, fontSize: 12, marginTop: 2 }}>
              {"\u2B50"} Priority
            </DText>
          )}
        </View>

        <View style={styles.taskActions}>
          {!task.isDone && (
            <Pressable
              onPress={onSetPriority}
              style={({ pressed }) => [
                styles.taskActionButton,
                {
                  backgroundColor: task.isPriority ? colors.primary : colors.background,
                  borderColor: task.isPriority ? colors.primary : colors.border,
                  opacity: pressed ? 0.7 : 1,
                },
              ]}
            >
              <Text style={{ color: task.isPriority ? "#FFFFFF" : colors.muted, fontSize: 14 }}>
                {"\u2B50"}
              </Text>
            </Pressable>
          )}
          <Pressable
            onPress={onDelete}
            style={({ pressed }) => [
              styles.taskActionButton,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={{ color: colors.error, fontSize: 14 }}>{"\u2715"}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────

export default function TasksScreen() {
  const colors = useColors();
  const { state, addTask, toggleTaskDone, setTaskPriority, deleteTask, clearDoneTasks } =
    useStore();
  const [newTaskText, setNewTaskText] = useState("");
  const [showBrainDump, setShowBrainDump] = useState(false);

  const activeTasks = useMemo(
    () =>
      [...state.tasks]
        .filter((t) => !t.isDone)
        .sort((a, b) => {
          if (a.isPriority && !b.isPriority) return -1;
          if (!a.isPriority && b.isPriority) return 1;
          return b.createdAt - a.createdAt;
        }),
    [state.tasks]
  );

  const doneTasks = useMemo(
    () => state.tasks.filter((t) => t.isDone).sort((a, b) => (b.completedAt || 0) - (a.completedAt || 0)),
    [state.tasks]
  );

  const handleAddTask = useCallback(() => {
    if (!newTaskText.trim()) return;
    addTask(newTaskText.trim());
    setNewTaskText("");
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  }, [newTaskText, addTask]);

  const handleToggleDone = useCallback(
    (id: string) => {
      toggleTaskDone(id);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    },
    [toggleTaskDone]
  );

  const allTasks = useMemo(() => [...activeTasks, ...doneTasks], [activeTasks, doneTasks]);
  const separatorIndex = activeTasks.length;

  return (
    <ScreenContainer className="px-5 pt-2">
      <FlatList
        data={allTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <>
            {index === separatorIndex && doneTasks.length > 0 && (
              <View style={styles.doneSectionHeader}>
                <DText bold style={{ color: colors.muted, fontSize: 13, textTransform: "uppercase", letterSpacing: 0.5 }}>
                  Done ({doneTasks.length})
                </DText>
                <Pressable
                  onPress={clearDoneTasks}
                  style={({ pressed }) => [{ opacity: pressed ? 0.6 : 1 }]}
                >
                  <DText style={{ color: colors.muted, fontSize: 13 }}>Clear</DText>
                </Pressable>
              </View>
            )}
            <TaskItem
              task={item}
              onToggleDone={() => handleToggleDone(item.id)}
              onSetPriority={() => setTaskPriority(item.id)}
              onDelete={() => deleteTask(item.id)}
            />
          </>
        )}
        ListHeaderComponent={
          <>
            <View className="mb-4 mt-2">
              <DHeading level={1} style={{ color: colors.foreground }}>
                Tasks
              </DHeading>
              <DText style={{ color: colors.muted, marginTop: 4 }}>
                One thing at a time. You've got this.
              </DText>
            </View>

            {/* Add Task */}
            <View
              style={[styles.addTaskRow, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <TextInput
                value={newTaskText}
                onChangeText={setNewTaskText}
                placeholder="Add a task..."
                placeholderTextColor={colors.muted}
                returnKeyType="done"
                onSubmitEditing={handleAddTask}
                style={[styles.addTaskInput, {
                  color: colors.foreground,
                  fontFamily: "OpenDyslexic-Regular",
                  fontSize: 16,
                  letterSpacing: 0.5,
                }]}
              />
              <Pressable
                onPress={handleAddTask}
                style={({ pressed }) => [
                  styles.addTaskButton,
                  {
                    backgroundColor: newTaskText.trim() ? colors.primary : colors.border,
                    opacity: pressed ? 0.8 : 1,
                  },
                ]}
              >
                <Text style={styles.addTaskButtonText}>+</Text>
              </Pressable>
            </View>

            {/* Brain Dump */}
            <Pressable
              onPress={() => setShowBrainDump(true)}
              style={({ pressed }) => [
                styles.brainDumpButton,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  opacity: pressed ? 0.8 : 1,
                },
              ]}
            >
              <Text style={styles.brainDumpIcon}>{"\u{1F9E0}"}</Text>
              <View style={styles.brainDumpContent}>
                <DText bold style={{ color: colors.foreground, fontSize: 15 }}>
                  Brain Dump
                </DText>
                <DText style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
                  Get everything out of your head
                </DText>
              </View>
              <Text style={{ color: colors.muted, fontSize: 24, fontWeight: "300" }}>{"\u203A"}</Text>
            </Pressable>

            {/* Priority reminder */}
            {activeTasks.length > 0 && !activeTasks.some((t) => t.isPriority) && (
              <View
                style={[styles.priorityReminder, { backgroundColor: colors.primary + "10", borderColor: colors.primary }]}
              >
                <DText style={{ color: colors.primary, fontSize: 13, lineHeight: 20 }}>
                  {"\u{1F4A1}"} Tap the {"\u2B50"} to pick your ONE priority task
                </DText>
              </View>
            )}

            {activeTasks.length > 0 && (
              <DText bold style={{ color: colors.muted, fontSize: 13, textTransform: "uppercase", letterSpacing: 0.5, marginBottom: 10, marginTop: 4 }}>
                To Do ({activeTasks.length})
              </DText>
            )}
          </>
        }
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>{"\u2705"}</Text>
            <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
              All clear!
            </DText>
            <DText style={{ color: colors.muted, textAlign: "center", lineHeight: 24, marginTop: 8 }}>
              Add tasks above or use Brain Dump to get started
            </DText>
          </View>
        }
        contentContainerStyle={{ paddingBottom: 32 }}
        showsVerticalScrollIndicator={false}
      />

      <BrainDumpModal visible={showBrainDump} onClose={() => setShowBrainDump(false)} />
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
    marginBottom: 16,
  },
  dumpInput: {
    minHeight: 250,
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
  },
  actionButton: {
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: "center",
  },
  actionButtonText: {
    color: "#FFFFFF",
    fontSize: 16,
  },
  addTaskRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    marginBottom: 12,
    gap: 8,
  },
  addTaskInput: {
    flex: 1,
    paddingVertical: 10,
  },
  addTaskButton: {
    width: 42,
    height: 42,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  addTaskButtonText: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "500",
    lineHeight: 24,
  },
  brainDumpButton: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 16,
    gap: 12,
  },
  brainDumpIcon: {
    fontSize: 24,
  },
  brainDumpContent: {
    flex: 1,
  },
  priorityReminder: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  doneSectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
    marginBottom: 10,
  },
  taskCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    marginBottom: 8,
  },
  taskRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  checkbox: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  checkmark: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  taskContent: {
    flex: 1,
  },
  taskActions: {
    flexDirection: "row",
    gap: 6,
  },
  taskActionButton: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyState: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 60,
  },
  emptyEmoji: {
    fontSize: 48,
    marginBottom: 16,
  },
});
