import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, Platform } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
  cancelAnimation,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { ScreenContainer } from "@/components/screen-container";
import { DText, DHeading } from "@/components/dyslexic-text";
import { useColors } from "@/hooks/use-colors";
import { useColorScheme } from "@/hooks/use-color-scheme";
import { useMoodTheme } from "@/lib/mood-theme";

// ─── Breathing Exercise ──────────────────────────────────────────────

type BreathPhase = "inhale" | "hold1" | "exhale" | "hold2";

const BREATH_PHASES: { phase: BreathPhase; label: string; duration: number }[] = [
  { phase: "inhale", label: "Breathe in", duration: 4000 },
  { phase: "hold1", label: "Hold", duration: 4000 },
  { phase: "exhale", label: "Breathe out", duration: 4000 },
  { phase: "hold2", label: "Hold", duration: 4000 },
];

function BreathingExercise() {
  const colors = useColors();
  const [isActive, setIsActive] = useState(false);
  const [currentPhaseIdx, setCurrentPhaseIdx] = useState(0);
  const [cycleCount, setCycleCount] = useState(0);
  const scale = useSharedValue(0.6);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentPhase = BREATH_PHASES[currentPhaseIdx];

  const startBreathing = useCallback(() => {
    setIsActive(true);
    setCurrentPhaseIdx(0);
    setCycleCount(0);
  }, []);

  const stopBreathing = useCallback(() => {
    setIsActive(false);
    setCurrentPhaseIdx(0);
    setCycleCount(0);
    cancelAnimation(scale);
    scale.value = withTiming(0.6, { duration: 300 });
    if (timerRef.current) clearTimeout(timerRef.current);
  }, [scale]);

  useEffect(() => {
    if (!isActive) return;
    const phase = BREATH_PHASES[currentPhaseIdx];
    if (phase.phase === "inhale") {
      scale.value = withTiming(1, { duration: phase.duration, easing: Easing.inOut(Easing.ease) });
    } else if (phase.phase === "exhale") {
      scale.value = withTiming(0.6, { duration: phase.duration, easing: Easing.inOut(Easing.ease) });
    }
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    timerRef.current = setTimeout(() => {
      const nextIdx = (currentPhaseIdx + 1) % BREATH_PHASES.length;
      if (nextIdx === 0) setCycleCount((c) => c + 1);
      setCurrentPhaseIdx(nextIdx);
    }, phase.duration);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [isActive, currentPhaseIdx, scale]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <View className="bg-surface rounded-2xl p-5 mb-5 border border-border">
      <DText bold style={[styles.sectionLabel, { color: colors.muted }]}>
        Box Breathing
      </DText>
      <View style={styles.breathContainer}>
        <Animated.View
          style={[
            styles.breathCircle,
            { backgroundColor: colors.primary + "30", borderColor: colors.primary },
            animatedStyle,
          ]}
        >
          <DText bold style={{ color: colors.primary, fontSize: 18 }}>
            {isActive ? currentPhase.label : "Ready"}
          </DText>
          {isActive && (
            <DText style={{ color: colors.muted, fontSize: 12, marginTop: 4 }}>
              Cycle {cycleCount + 1}
            </DText>
          )}
        </Animated.View>
      </View>
      <DText style={{ color: colors.muted, textAlign: "center", fontSize: 13, marginBottom: 16 }}>
        4 seconds in {"\u2022"} 4 hold {"\u2022"} 4 out {"\u2022"} 4 hold
      </DText>
      <Pressable
        onPress={isActive ? stopBreathing : startBreathing}
        style={({ pressed }) => [
          styles.actionButton,
          {
            backgroundColor: isActive ? colors.error : colors.primary,
            opacity: pressed ? 0.9 : 1,
            transform: [{ scale: pressed ? 0.97 : 1 }],
          },
        ]}
      >
        <DText bold style={styles.actionButtonText}>
          {isActive ? "Stop" : "Start Breathing"}
        </DText>
      </Pressable>
    </View>
  );
}

// ─── 5-4-3-2-1 Grounding ────────────────────────────────────────────

const GROUNDING_STEPS = [
  { count: 5, sense: "SEE", prompt: "Name 5 things you can see right now", icon: "\u{1F441}" },
  { count: 4, sense: "TOUCH", prompt: "Name 4 things you can touch", icon: "\u{270B}" },
  { count: 3, sense: "HEAR", prompt: "Name 3 things you can hear", icon: "\u{1F442}" },
  { count: 2, sense: "SMELL", prompt: "Name 2 things you can smell", icon: "\u{1F443}" },
  { count: 1, sense: "TASTE", prompt: "Name 1 thing you can taste", icon: "\u{1F445}" },
];

function GroundingExercise() {
  const colors = useColors();
  const [currentStep, setCurrentStep] = useState(-1);
  const [completed, setCompleted] = useState(false);

  const startGrounding = useCallback(() => {
    setCurrentStep(0);
    setCompleted(false);
  }, []);

  const nextStep = useCallback(() => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    if (currentStep < GROUNDING_STEPS.length - 1) {
      setCurrentStep((s) => s + 1);
    } else {
      setCompleted(true);
      setCurrentStep(-1);
      if (Platform.OS !== "web") {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
    }
  }, [currentStep]);

  const step = currentStep >= 0 ? GROUNDING_STEPS[currentStep] : null;

  return (
    <View className="bg-surface rounded-2xl p-5 mb-5 border border-border">
      <DText bold style={[styles.sectionLabel, { color: colors.muted }]}>
        5-4-3-2-1 Grounding
      </DText>
      {currentStep === -1 && !completed && (
        <>
          <DText style={{ color: colors.muted, marginBottom: 16 }}>
            This technique helps bring you back to the present moment using your five senses.
          </DText>
          <Pressable
            onPress={startGrounding}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}
          >
            <DText bold style={styles.actionButtonText}>Begin</DText>
          </Pressable>
        </>
      )}
      {step && (
        <View style={styles.groundingStep}>
          <Text style={styles.groundingIcon}>{step.icon}</Text>
          <DText bold style={{ color: colors.primary, fontSize: 48, lineHeight: 56 }}>
            {step.count}
          </DText>
          <DText bold style={{ color: colors.foreground, fontSize: 18, letterSpacing: 2, marginBottom: 8 }}>
            {step.sense}
          </DText>
          <DText style={{ color: colors.muted, textAlign: "center", marginBottom: 18 }}>
            {step.prompt}
          </DText>
          <View style={styles.groundingProgress}>
            {GROUNDING_STEPS.map((_, i) => (
              <View
                key={i}
                style={[styles.groundingDot, { backgroundColor: i <= currentStep ? colors.primary : colors.border }]}
              />
            ))}
          </View>
          <Pressable
            onPress={nextStep}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}
          >
            <DText bold style={styles.actionButtonText}>
              {currentStep < GROUNDING_STEPS.length - 1 ? "Next" : "Done"}
            </DText>
          </Pressable>
        </View>
      )}
      {completed && (
        <View style={styles.groundingComplete}>
          <Text style={styles.groundingCompleteEmoji}>{"\u2728"}</Text>
          <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
            Great job! You're grounded.
          </DText>
          <Pressable
            onPress={startGrounding}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1, marginTop: 14 },
            ]}
          >
            <DText bold style={styles.actionButtonText}>Do Again</DText>
          </Pressable>
        </View>
      )}
    </View>
  );
}

// ─── Sensory Checklist ───────────────────────────────────────────────

const SENSORY_ITEMS = [
  { label: "Too loud?", icon: "\u{1F50A}", suggestion: "Try noise-cancelling headphones, earplugs, or move to a quieter space." },
  { label: "Too bright?", icon: "\u{1F4A1}", suggestion: "Dim the lights, wear sunglasses, or close your eyes for a moment." },
  { label: "Too crowded?", icon: "\u{1F465}", suggestion: "Step away to a less populated area. Even a bathroom break helps." },
  { label: "Too much info?", icon: "\u{1F4F1}", suggestion: "Close extra tabs and apps. Focus on one thing at a time." },
  { label: "Body tension?", icon: "\u{1F4AA}", suggestion: "Roll your shoulders, stretch your neck, or shake out your hands." },
];

function SensoryChecklist() {
  const colors = useColors();
  const [checked, setChecked] = useState<Record<number, boolean>>({});

  const toggle = useCallback((idx: number) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setChecked((prev) => ({ ...prev, [idx]: !prev[idx] }));
  }, []);

  return (
    <View className="bg-surface rounded-2xl p-5 mb-5 border border-border">
      <DText bold style={[styles.sectionLabel, { color: colors.muted }]}>
        Sensory Check
      </DText>
      {SENSORY_ITEMS.map((item, idx) => (
        <View key={idx}>
          <Pressable
            onPress={() => toggle(idx)}
            style={({ pressed }) => [
              styles.sensoryItem,
              {
                backgroundColor: checked[idx] ? colors.primary + "15" : "transparent",
                borderColor: checked[idx] ? colors.primary : colors.border,
                opacity: pressed ? 0.7 : 1,
              },
            ]}
          >
            <Text style={styles.sensoryIcon}>{item.icon}</Text>
            <DText style={{ flex: 1, color: colors.foreground, fontSize: 15 }}>
              {item.label}
            </DText>
            <View
              style={[
                styles.sensoryCheck,
                {
                  backgroundColor: checked[idx] ? colors.primary : "transparent",
                  borderColor: checked[idx] ? colors.primary : colors.border,
                },
              ]}
            >
              {checked[idx] && <Text style={styles.sensoryCheckmark}>{"\u2713"}</Text>}
            </View>
          </Pressable>
          {checked[idx] && (
            <View style={[styles.sensorySuggestion, { backgroundColor: colors.primary + "10" }]}>
              <DText style={{ color: colors.primary, fontSize: 13 }}>
                {"\u{1F4A1}"} {item.suggestion}
              </DText>
            </View>
          )}
        </View>
      ))}
    </View>
  );
}

// ─── Break Timer ─────────────────────────────────────────────────────

const TIMER_OPTIONS = [
  { label: "5 min", seconds: 300 },
  { label: "10 min", seconds: 600 },
  { label: "15 min", seconds: 900 },
];

function BreakTimer() {
  const colors = useColors();
  const [selectedTime, setSelectedTime] = useState(300);
  const [remaining, setRemaining] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const startTimer = useCallback(() => {
    setRemaining(selectedTime);
    setIsRunning(true);
  }, [selectedTime]);

  const stopTimer = useCallback(() => {
    setIsRunning(false);
    setRemaining(0);
    if (intervalRef.current) clearInterval(intervalRef.current);
  }, []);

  useEffect(() => {
    if (!isRunning) return;
    intervalRef.current = setInterval(() => {
      setRemaining((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (Platform.OS !== "web") {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => { if (intervalRef.current) clearInterval(intervalRef.current); };
  }, [isRunning]);

  const formatRemaining = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m}:${s.toString().padStart(2, "0")}`;
  };

  const progress = isRunning ? (selectedTime - remaining) / selectedTime : 0;

  return (
    <View className="bg-surface rounded-2xl p-5 mb-5 border border-border">
      <DText bold style={[styles.sectionLabel, { color: colors.muted }]}>
        Take a Break
      </DText>
      {!isRunning && remaining === 0 && (
        <>
          <View style={styles.timerOptions}>
            {TIMER_OPTIONS.map((opt) => (
              <Pressable
                key={opt.seconds}
                onPress={() => setSelectedTime(opt.seconds)}
                style={({ pressed }) => [
                  styles.timerOption,
                  {
                    backgroundColor: selectedTime === opt.seconds ? colors.primary : colors.background,
                    borderColor: selectedTime === opt.seconds ? colors.primary : colors.border,
                    opacity: pressed ? 0.7 : 1,
                  },
                ]}
              >
                <DText bold style={{ color: selectedTime === opt.seconds ? "#FFFFFF" : colors.foreground, fontSize: 15 }}>
                  {opt.label}
                </DText>
              </Pressable>
            ))}
          </View>
          <Pressable
            onPress={startTimer}
            style={({ pressed }) => [
              styles.actionButton,
              { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.97 : 1 }] },
            ]}
          >
            <DText bold style={styles.actionButtonText}>Start Break</DText>
          </Pressable>
        </>
      )}
      {(isRunning || remaining > 0) && (
        <View style={styles.timerActive}>
          <DText style={[styles.timerDisplay, { color: colors.foreground }]}>
            {formatRemaining(remaining)}
          </DText>
          <View style={[styles.timerBar, { backgroundColor: colors.border }]}>
            <View style={[styles.timerBarFill, { backgroundColor: colors.primary, width: `${progress * 100}%` }]} />
          </View>
          {remaining === 0 ? (
            <View style={styles.timerDone}>
              <DText bold style={{ color: colors.success, fontSize: 16 }}>
                {"\u2728"} Break's over! You did great.
              </DText>
              <Pressable
                onPress={stopTimer}
                style={({ pressed }) => [
                  styles.actionButton,
                  { backgroundColor: colors.primary, opacity: pressed ? 0.9 : 1, marginTop: 14 },
                ]}
              >
                <DText bold style={styles.actionButtonText}>Reset</DText>
              </Pressable>
            </View>
          ) : (
            <Pressable
              onPress={stopTimer}
              style={({ pressed }) => [
                styles.actionButton,
                { backgroundColor: colors.error, opacity: pressed ? 0.9 : 1, transform: [{ scale: pressed ? 0.97 : 1 }], marginTop: 14 },
              ]}
            >
              <DText bold style={styles.actionButtonText}>Cancel</DText>
            </Pressable>
          )}
        </View>
      )}
    </View>
  );
}

// ─── Main Screen ─────────────────────────────────────────────────────

export default function CalmScreen() {
  const colors = useColors();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const { currentMood, stimLevel, getMoodPalette, getStimStyle } = useMoodTheme();
  const stimStyle = getStimStyle(stimLevel, isDark);
  const moodPalette = currentMood ? getMoodPalette(currentMood, isDark) : null;

  return (
    <ScreenContainer>
      {/* Dynamic mood tint */}
      {moodPalette && (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: moodPalette.bg, opacity: 0.25 }]} />
      )}
      <ScrollView contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 20, paddingTop: 8 }} showsVerticalScrollIndicator={false}>
        <View className="mb-6 mt-2">
          <DHeading level={1} style={{ color: moodPalette ? moodPalette.accent : colors.foreground }}>
            Calm Down
          </DHeading>
          <DText style={{ color: colors.muted, marginTop: 4 }}>
            {currentMood === "overwhelmed" || currentMood === "shutdown"
              ? "Take it slow. One step at a time."
              : currentMood === "stressed"
              ? "Let\u2019s bring things down a notch."
              : "Tools to help reduce stimulation"}
          </DText>
          {currentMood && (
            <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8, gap: 8 }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: stimStyle.color }} />
              <DText style={{ color: stimStyle.color, fontSize: 13 }}>
                Current level: {stimLevel}/5 {"\u2022"} {stimStyle.label}
              </DText>
            </View>
          )}
        </View>
        <BreathingExercise />
        <GroundingExercise />
        <SensoryChecklist />
        <BreakTimer />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  sectionLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  breathContainer: {
    alignItems: "center",
    justifyContent: "center",
    height: 180,
    marginBottom: 12,
  },
  breathCircle: {
    width: 160,
    height: 160,
    borderRadius: 80,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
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
  groundingStep: {
    alignItems: "center",
    paddingVertical: 8,
  },
  groundingIcon: {
    fontSize: 40,
    marginBottom: 8,
  },
  groundingProgress: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  groundingDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  groundingComplete: {
    alignItems: "center",
    paddingVertical: 16,
  },
  groundingCompleteEmoji: {
    fontSize: 40,
    marginBottom: 8,
  },
  sensoryItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 8,
    gap: 14,
  },
  sensoryIcon: {
    fontSize: 22,
  },
  sensoryCheck: {
    width: 26,
    height: 26,
    borderRadius: 13,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  sensoryCheckmark: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "700",
  },
  sensorySuggestion: {
    marginTop: -4,
    marginBottom: 10,
    marginHorizontal: 8,
    padding: 14,
    borderRadius: 12,
  },
  timerOptions: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 16,
  },
  timerOption: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
    alignItems: "center",
  },
  timerActive: {
    alignItems: "center",
  },
  timerDisplay: {
    fontSize: 48,
    fontFamily: "OpenDyslexic-Regular",
    fontVariant: ["tabular-nums"],
    marginBottom: 16,
  },
  timerBar: {
    width: "100%",
    height: 8,
    borderRadius: 4,
    overflow: "hidden",
  },
  timerBarFill: {
    height: "100%",
    borderRadius: 4,
  },
  timerDone: {
    alignItems: "center",
    marginTop: 16,
  },
});
