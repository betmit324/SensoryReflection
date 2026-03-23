import { useCallback, useState } from "react";
import { ScrollView, Text, View, Pressable, StyleSheet, TextInput, Linking, Platform } from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { DText, DHeading } from "@/components/dyslexic-text";
import { useColors } from "@/hooks/use-colors";
import * as Haptics from "expo-haptics";

const PRESET_AMOUNTS = [
  { value: 1, label: "$1", emoji: "\u2615" , desc: "Buy us a coffee" },
  { value: 2, label: "$2", emoji: "\u{1F33F}", desc: "Support a feature" },
  { value: 5, label: "$5", emoji: "\u{1F49C}", desc: "Champion supporter" },
];

export default function DonateScreen() {
  const colors = useColors();
  const [selectedAmount, setSelectedAmount] = useState<number | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [isCustom, setIsCustom] = useState(false);
  const [showThankYou, setShowThankYou] = useState(false);

  const handleSelectPreset = useCallback((amount: number) => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setSelectedAmount(amount);
    setIsCustom(false);
    setCustomAmount("");
  }, []);

  const handleSelectCustom = useCallback(() => {
    if (Platform.OS !== "web") {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
    setIsCustom(true);
    setSelectedAmount(null);
  }, []);

  const finalAmount = isCustom ? parseFloat(customAmount) || 0 : (selectedAmount || 0);

  const handleDonate = useCallback(() => {
    if (finalAmount <= 0) return;
    if (Platform.OS !== "web") {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }
    // Show thank you message — in a real app this would open a payment processor
    // For now, we show a heartfelt thank you and note that payment integration is needed
    setShowThankYou(true);
  }, [finalAmount]);

  const handleReset = useCallback(() => {
    setShowThankYou(false);
    setSelectedAmount(null);
    setCustomAmount("");
    setIsCustom(false);
  }, []);

  if (showThankYou) {
    return (
      <ScreenContainer>
        <ScrollView
          contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 20, paddingTop: 8, flexGrow: 1 }}
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.thankYouContainer}>
            <Text style={styles.thankYouEmoji}>{"\u{1F49C}"}</Text>
            <DHeading level={1} style={{ color: colors.foreground, textAlign: "center" }}>
              Thank you!
            </DHeading>
            <DText style={{ color: colors.muted, textAlign: "center", marginTop: 12, fontSize: 16, lineHeight: 26 }}>
              Your support of ${finalAmount.toFixed(2)} means the world to us. Every contribution helps keep this app free and accessible for the neurodivergent community.
            </DText>
            <DText style={{ color: colors.muted, textAlign: "center", marginTop: 16, fontSize: 14, lineHeight: 22 }}>
              To complete your donation, a payment link will be set up soon. For now, your intention to support is deeply appreciated.
            </DText>
            <Pressable
              onPress={handleReset}
              style={({ pressed }) => [
                styles.primaryButton,
                {
                  backgroundColor: colors.primary,
                  opacity: pressed ? 0.9 : 1,
                  transform: [{ scale: pressed ? 0.97 : 1 }],
                  marginTop: 32,
                },
              ]}
            >
              <DText bold style={{ color: "#FFFFFF", fontSize: 16 }}>
                Back to Donate
              </DText>
            </Pressable>
          </View>
        </ScrollView>
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <ScrollView
        contentContainerStyle={{ paddingBottom: 32, paddingHorizontal: 20, paddingTop: 8 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.headerSection}>
          <Text style={styles.headerEmoji}>{"\u{1F49C}"}</Text>
          <DHeading level={1} style={{ color: colors.foreground }}>
            Support Us
          </DHeading>
          <DText style={{ color: colors.muted, marginTop: 8, lineHeight: 26 }}>
            SensoryReflection is built with love for the neurodivergent community. Your donation helps us keep improving and adding new features.
          </DText>
        </View>

        {/* Preset Amounts */}
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <DText bold style={[styles.sectionLabel, { color: colors.muted }]}>
            Choose an amount
          </DText>
          {PRESET_AMOUNTS.map((preset) => {
            const isSelected = selectedAmount === preset.value && !isCustom;
            return (
              <Pressable
                key={preset.value}
                onPress={() => handleSelectPreset(preset.value)}
                style={({ pressed }) => [
                  styles.amountOption,
                  {
                    backgroundColor: isSelected ? colors.primary + "15" : colors.background,
                    borderColor: isSelected ? colors.primary : colors.border,
                    opacity: pressed ? 0.8 : 1,
                    transform: [{ scale: pressed ? 0.98 : 1 }],
                  },
                ]}
              >
                <Text style={styles.amountEmoji}>{preset.emoji}</Text>
                <View style={styles.amountInfo}>
                  <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
                    {preset.label}
                  </DText>
                  <DText style={{ color: colors.muted, fontSize: 13 }}>
                    {preset.desc}
                  </DText>
                </View>
                <View style={[
                  styles.radioOuter,
                  { borderColor: isSelected ? colors.primary : colors.border },
                ]}>
                  {isSelected && (
                    <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />
                  )}
                </View>
              </Pressable>
            );
          })}

          {/* Custom Amount */}
          <Pressable
            onPress={handleSelectCustom}
            style={({ pressed }) => [
              styles.amountOption,
              {
                backgroundColor: isCustom ? colors.primary + "15" : colors.background,
                borderColor: isCustom ? colors.primary : colors.border,
                opacity: pressed ? 0.8 : 1,
              },
            ]}
          >
            <Text style={styles.amountEmoji}>{"\u2728"}</Text>
            <View style={styles.amountInfo}>
              <DText bold style={{ color: colors.foreground, fontSize: 18 }}>
                Custom
              </DText>
              <DText style={{ color: colors.muted, fontSize: 13 }}>
                Any amount helps
              </DText>
            </View>
            <View style={[
              styles.radioOuter,
              { borderColor: isCustom ? colors.primary : colors.border },
            ]}>
              {isCustom && (
                <View style={[styles.radioInner, { backgroundColor: colors.primary }]} />
              )}
            </View>
          </Pressable>

          {/* Custom Amount Input */}
          {isCustom && (
            <View style={[styles.customInput, { borderColor: colors.primary, backgroundColor: colors.background }]}>
              <DText bold style={{ color: colors.foreground, fontSize: 22, marginRight: 4 }}>$</DText>
              <TextInput
                value={customAmount}
                onChangeText={setCustomAmount}
                placeholder="0.00"
                placeholderTextColor={colors.muted}
                keyboardType="decimal-pad"
                returnKeyType="done"
                style={[
                  styles.customInputField,
                  {
                    color: colors.foreground,
                    fontFamily: "OpenDyslexic-Regular",
                  },
                ]}
                autoFocus
              />
            </View>
          )}
        </View>

        {/* Donate Button */}
        <Pressable
          onPress={handleDonate}
          style={({ pressed }) => [
            styles.primaryButton,
            {
              backgroundColor: finalAmount > 0 ? colors.primary : colors.border,
              opacity: pressed ? 0.9 : 1,
              transform: [{ scale: pressed ? 0.97 : 1 }],
            },
          ]}
        >
          <DText bold style={{ color: "#FFFFFF", fontSize: 18 }}>
            {finalAmount > 0 ? `Donate $${finalAmount.toFixed(2)}` : "Select an amount"}
          </DText>
        </Pressable>

        {/* Info section */}
        <View style={[styles.infoCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <DText bold style={{ color: colors.foreground, fontSize: 15, marginBottom: 10 }}>
            Where does your donation go?
          </DText>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>{"\u{1F6E0}"}</Text>
            <DText style={{ color: colors.muted, flex: 1, fontSize: 14 }}>
              New features and improvements
            </DText>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>{"\u267F"}</Text>
            <DText style={{ color: colors.muted, flex: 1, fontSize: 14 }}>
              Accessibility research and testing
            </DText>
          </View>
          <View style={styles.infoItem}>
            <Text style={styles.infoIcon}>{"\u{1F30D}"}</Text>
            <DText style={{ color: colors.muted, flex: 1, fontSize: 14 }}>
              Keeping the app free for everyone
            </DText>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  headerSection: {
    alignItems: "center",
    marginTop: 8,
    marginBottom: 24,
  },
  headerEmoji: {
    fontSize: 48,
    marginBottom: 12,
  },
  card: {
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  sectionLabel: {
    fontSize: 12,
    textTransform: "uppercase",
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  amountOption: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    marginBottom: 10,
    gap: 14,
  },
  amountEmoji: {
    fontSize: 28,
  },
  amountInfo: {
    flex: 1,
  },
  radioOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  radioInner: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  customInput: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1.5,
    paddingHorizontal: 16,
    paddingVertical: 14,
    marginTop: 4,
  },
  customInputField: {
    flex: 1,
    fontSize: 22,
    padding: 0,
  },
  primaryButton: {
    paddingVertical: 18,
    borderRadius: 16,
    alignItems: "center",
    marginBottom: 20,
  },
  thankYouContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  thankYouEmoji: {
    fontSize: 64,
    marginBottom: 20,
  },
  infoCard: {
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    marginBottom: 12,
  },
  infoItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 10,
  },
  infoIcon: {
    fontSize: 20,
  },
});
