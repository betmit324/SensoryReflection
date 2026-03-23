import { useCallback, useMemo, useState, useEffect } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  interpolateColor,
} from "react-native-reanimated";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { DText, DHeading } from "@/components/dyslexic-text";
import { useStore, Mood, MOOD_EMOJIS, MOOD_LABELS } from "@/lib/store";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useMoodTheme } from "@/lib/mood-theme";

const LEVELS = [1, 2, 3, 4, 5] as const;
const MOODS: Mood[] = ["calm", "okay", "stressed", "overwhelmed", "shutdown"];

function getSuggestion(level: number, mood: Mood): { text: string; action: string; tab: string } {
  if (level >= 4 || mood === "overwhelmed" || mood === "shutdown") {
    return {
      text: "Let\u2019s take a moment to calm down first. You\u2019ve got this.",
      action: "Try a breathing exercise",
      tab: "calm",
    };
  }
  if (level >= 3 || mood === "stressed") {
    return {
      text: "You\u2019re doing okay. A quick break might help reset.",
      action: "Write it out in your journal",
      tab: "journal",
    };
  }
  return {
    text: "You\u2019re in a good place. Ready to tackle something?",
    action: "Pick one task to focus on",
    tab: "tasks",
  };
}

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

export default function HomeScreen() {
  const { state, addCheckIn } = useStore();
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const router = useRouter();
  const { setCurrentMood, setStimLevel, getMoodPalette, getStimStyle } = useMoodTheme();
  const [selectedLevel, setSelectedLevel] = useState(3);
  const [selectedMood, setSelectedMood] = useState<Mood | null>(null);
  const [checkedIn, setCheckedIn] = useState(false);

  const latestCheckIn = state.checkIns[0];
  const recentEntries = useMemo(() => state.journalEntries.slice(0, 3), [state.journalEntries]);

  // Dynamic theme values
  const stimStyle = getStimStyle(selectedLevel, isDark);
  const moodPalette = getMoodPalette(selectedMood, isDark);

  // Animated background tint
  const bgProgress = useSharedValue(0);

  useEffect(() => {
    bgProgress.value = withTiming(selectedMood ? 1 : 0, { duration: 400, easing: Easing.out(Easing.ease) });
  }, [selectedMood, bgProgress]);

  // Update mood theme context when selections change
  useEffect(() => {
    setStimLevel(selectedLevel);
  }, [selectedLevel, setStimLevel]);

  useEffect(() => {
    setCurrentMood(selectedMood);
  }, [selectedMood, setCurrentMood]);

  const animatedBgStyle = useAnimatedStyle(() => {
    return { opacity: bgProgress.value * 0.35 };
  });

  const handleCheckIn = useCallback(() => {
    if (!selectedMood) return;
    addCheckIn(selectedLevel, selectedMood);
    setCheckedIn(true);
  }, [selectedLevel, selectedMood, addCheckIn]);

  const suggestion = useMemo(() => {
    if (checkedIn && selectedMood) {
      return getSuggestion(selectedLevel, selectedMood);
    }
    if (latestCheckIn) {
      return getSuggestion(latestCheckIn.level, latestCheckIn.mood);
    }
    return null;
  }, [checkedIn, selectedLevel, selectedMood, latestCheckIn]);

  const handleSuggestionPress = useCallback(() => {
    if (!suggestion) return;
    if (suggestion.tab === "calm") {
      router.push("/(tabs)/calm");
    } else if (suggestion.tab === "journal") {
      router.push("/(tabs)/journal");
    } else {
      router.push("/(tabs)/tasks");
    }
  }, [suggestion, router]);

  // Greeting based on time of day
  const greeting = useMemo(() => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }, []);

  return (
    <ScreenContainer>
      {/* Dynamic mood background overlay */}
      {selectedMood && (
        <Animated.View
          style={[
            StyleSheet.absoluteFill,
            { backgroundColor: moodPalette.bg },
            animatedBgStyle,
          ]}
        />
      )}

      <ScrollView
        contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 20, paddingTop: 8 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header with mood-reactive emoji */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <DHeading level={1} style={{ color: colors.foreground }}>
              {greeting}
            </DHeading>
            <DText style={{ color: colors.muted, marginTop: 4 }}>
              How are you feeling right now?
            </DText>
          </View>
          {selectedMood && (
            <Animated.View style={[styles.headerEmoji]}>
              <Text style={styles.headerEmojiText}>{MOOD_EMOJIS[selectedMood]}</Text>
            </Animated.View>
          )}
        </View>

        {/* Stimulation Level — dynamic colors */}
        <View style={[styles.card, { backgroundColor: isDark ? colors.surface : stimStyle.bgTint + "40", borderColor: stimStyle.color + "30" }]}>
          <DText bold style={[styles.sectionLabel, { color: stimStyle.color }]}>
            Stimulation Level
          </DText>
          <View style={styles.levelRow}>
            {LEVELS.map((level) => {
              const isSelected = selectedLevel === level;
              const lvlStyle = getStimStyle(level, isDark);
              return (
                <Pressable
                  key={level}
                  onPress={() => { setSelectedLevel(level); setCheckedIn(false); }}
                  style={({ pressed }) => [
                    styles.levelButton,
                    {
                      backgroundColor: isSelected ? lvlStyle.color : colors.background,
                      borderColor: isSelected ? lvlStyle.color : colors.border,
                      opacity: pressed ? 0.7 : 1,
                      transform: [{ scale: pressed ? 0.95 : 1 }],
                    },
                  ]}
                >
                  <DText
                    bold
                    style={[
                      styles.levelText,
                      { color: isSelected ? "#FFFFFF" : colors.foreground },
                    ]}
                  >
                    {level}
                  </DText>
                </Pressable>
              );
            })}
          </View>
          <DText style={[styles.levelLabel, { color: stimStyle.color }]}>
            {stimStyle.label}
          </DText>
        </View>

        {/* Mood Selector — dynamic card tint */}
        <View style={[styles.card, { backgroundColor: selectedMood ? (isDark ? moodPalette.surface : moodPalette.surface) : colors.surface, borderColor: selectedMood ? moodPalette.accent + "40" : colors.border }]}>
          <DText bold style={[styles.sectionLabel, { color: selectedMood ? moodPalette.accent : colors.muted }]}>
            Current Mood
          </DText>
          <View style={styles.moodRow}>
            {MOODS.map((mood) => {
              const isSelected = selectedMood === mood;
              const mp = getMoodPalette(mood, isDark);
              return (
                <Pressable
                  key={mood}
                  onPress={() => { setSelectedMood(mood); setCheckedIn(false); }}
                  style={({ pressed }) => [
                    styles.moodButton,
                    {
                      backgroundColor: isSelected ? mp.accent : colors.background,
                      borderColor: isSelected ? mp.accent : colors.border,
                      opacity: pressed ? 0.7 : 1,
                      transform: [{ scale: pressed ? 0.93 : isSelected ? 1.05 : 1 }],
                    },
                  ]}
                >
                  <Text style={styles.moodEmoji}>{MOOD_EMOJIS[mood]}</Text>
                  <DText
                    style={[
                      styles.moodLabel,
                      { color: isSelected ? "#FFFFFF" : colors.muted },
                    ]}
                  >
                    {MOOD_LABELS[mood]}
                  </DText>
                </Pressable>
              );
            })}
          </View>
        </View>

        {/* Check-In Button — mood-colored */}
        <Pressable
          onPress={handleCheckIn}
          style={({ pressed }) => [
            styles.checkInButton,
            {
              backgroundColor: selectedMood ? moodPalette.accent : colors.border,
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          <DText bold style={styles.checkInText}>
            {checkedIn ? "Checked in \u2713" : "Check In"}
          </DText>
        </Pressable>

        {/* Suggestion Card — mood-reactive border */}
        {suggestion && (checkedIn || latestCheckIn) && (
          <Pressable
            onPress={handleSuggestionPress}
            style={({ pressed }) => [
              styles.suggestionCard,
              {
                backgroundColor: selectedMood ? moodPalette.surface : colors.surface,
                borderColor: selectedMood ? moodPalette.accent : colors.primary,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <DText style={{ color: colors.foreground, marginBottom: 14 }}>
              {suggestion.text}
            </DText>
            <View style={[styles.suggestionAction, { backgroundColor: selectedMood ? moodPalette.accent : colors.primary }]}>
              <DText bold style={styles.suggestionActionText}>
                {suggestion.action} {"\u2192"}
              </DText>
            </View>
          </Pressable>
        )}

        {/* Last Check-In */}
        {latestCheckIn && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border, marginTop: 4 }]}>
            <DText bold style={[styles.sectionLabel, { color: colors.muted }]}>
              Last Check-In
            </DText>
            <View style={styles.lastCheckInRow}>
              <Text style={styles.lastCheckInEmoji}>{MOOD_EMOJIS[latestCheckIn.mood]}</Text>
              <View style={styles.lastCheckInInfo}>
                <DText bold style={{ color: colors.foreground, fontSize: 15 }}>
                  {MOOD_LABELS[latestCheckIn.mood]} {"\u2022"} Level {latestCheckIn.level}/5
                </DText>
                <DText style={{ color: colors.muted, fontSize: 13, marginTop: 2 }}>
                  {formatTime(latestCheckIn.timestamp)}
                </DText>
              </View>
            </View>
          </View>
        )}

        {/* Recent Journal Entries */}
        {recentEntries.length > 0 && (
          <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <DText bold style={[styles.sectionLabel, { color: colors.muted }]}>
              Recent Journal
            </DText>
            {recentEntries.map((entry) => (
              <Pressable
                key={entry.id}
                onPress={() => router.push("/(tabs)/journal")}
                style={({ pressed }) => [
                  styles.journalPreview,
                  {
                    borderBottomColor: colors.border,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <Text style={styles.journalPreviewEmoji}>{MOOD_EMOJIS[entry.mood]}</Text>
                <View style={styles.journalPreviewContent}>
                  <DText
                    style={{ color: colors.foreground, fontSize: 14 }}
                    numberOfLines={1}
                  >
                    {entry.text}
                  </DText>
                  <DText style={{ color: colors.muted, fontSize: 12, marginTop: 2 }}>
                    {formatTime(entry.timestamp)}
                  </DText>
                </View>
              </Pressable>
            ))}
          </View>
        )}

        {/* Footer links */}
        <View style={styles.footerLinks}>
          <Pressable
            onPress={() => router.push("/(tabs)/donate" as any)}
            style={({ pressed }) => [
              styles.donateLink,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <DText style={{ color: colors.muted, fontSize: 13, textAlign: "center" }}>
              {"\u2764\uFE0F"} Support this app
            </DText>
          </Pressable>
          <Pressable
            onPress={() => router.push("/(tabs)/privacy" as any)}
            style={({ pressed }) => [
              styles.donateLink,
              { opacity: pressed ? 0.6 : 1 },
            ]}
          >
            <DText style={{ color: colors.muted, fontSize: 13, textAlign: "center" }}>
              {"\u{1F6E1}\uFE0F"} Privacy Policy
            </DText>
          </Pressable>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
    marginTop: 8,
  },
  headerLeft: {
    flex: 1,
  },
  headerEmoji: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  headerEmojiText: {
    fontSize: 40,
  },
  card: {
    borderRadius: 18,
    padding: 20,
    marginBottom: 12,
    borderWidth: 1,
  },
  sectionLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  levelRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 8,
  },
  levelButton: {
    flex: 1,
    height: 52,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
  },
  levelText: {
    fontSize: 20,
  },
  levelLabel: {
    textAlign: "center",
    marginTop: 10,
    fontSize: 14,
    fontWeight: "600",
  },
  moodRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 6,
  },
  moodButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  moodEmoji: {
    fontSize: 24,
  },
  moodLabel: {
    fontSize: 10,
  },
  checkInButton: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 16,
  },
  checkInText: {
    color: "#FFFFFF",
    fontSize: 18,
  },
  suggestionCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1.5,
    borderLeftWidth: 4,
    marginBottom: 4,
  },
  suggestionAction: {
    alignSelf: "flex-start",
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 12,
  },
  suggestionActionText: {
    color: "#FFFFFF",
    fontSize: 14,
  },
  lastCheckInRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  lastCheckInEmoji: {
    fontSize: 34,
  },
  lastCheckInInfo: {
    flex: 1,
  },
  journalPreview: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 0.5,
    gap: 12,
  },
  journalPreviewEmoji: {
    fontSize: 22,
  },
  journalPreviewContent: {
    flex: 1,
  },
  footerLinks: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 24,
    marginTop: 16,
  },
  donateLink: {
    paddingVertical: 12,
    alignItems: "center",
  },
});
