import { Text as RNText, TextProps, StyleSheet, Platform } from "react-native";
import { useColors } from "@/hooks/use-colors";

/**
 * Dyslexia-friendly text component.
 *
 * Uses OpenDyslexic font with increased letter spacing, line height,
 * and left-aligned text for maximum readability.
 *
 * Guidelines applied:
 * - OpenDyslexic font for letter differentiation
 * - Minimum 16px body text (18px preferred)
 * - 1.6x line height for comfortable reading
 * - Increased letter spacing (0.5px+)
 * - Left-aligned text (never justified)
 * - High contrast but non-harsh colors
 */
export function DText({
  style,
  bold,
  children,
  ...props
}: TextProps & { bold?: boolean }) {
  return (
    <RNText
      style={[
        styles.base,
        bold ? styles.bold : styles.regular,
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
}

/**
 * Heading variant — larger, bold OpenDyslexic
 */
export function DHeading({
  style,
  level = 1,
  children,
  ...props
}: TextProps & { level?: 1 | 2 | 3 }) {
  const headingStyle =
    level === 1
      ? styles.h1
      : level === 2
      ? styles.h2
      : styles.h3;

  return (
    <RNText
      style={[styles.base, styles.bold, headingStyle, style]}
      {...props}
    >
      {children}
    </RNText>
  );
}

const styles = StyleSheet.create({
  base: {
    textAlign: "left",
    letterSpacing: 0.6,
    ...(Platform.OS === "web" ? { wordSpacing: 3 } : {}),
  },
  regular: {
    fontFamily: "OpenDyslexic-Regular",
    fontSize: 16,
    lineHeight: 26,
  },
  bold: {
    fontFamily: "OpenDyslexic-Bold",
    fontWeight: "700",
  },
  h1: {
    fontSize: 26,
    lineHeight: 38,
    letterSpacing: 0.8,
  },
  h2: {
    fontSize: 20,
    lineHeight: 30,
    letterSpacing: 0.7,
  },
  h3: {
    fontSize: 17,
    lineHeight: 26,
    letterSpacing: 0.6,
  },
});
