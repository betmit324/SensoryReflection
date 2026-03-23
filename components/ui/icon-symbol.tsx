// Fallback for using MaterialIcons on Android and web.

import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { SymbolWeight, SymbolViewProps } from "expo-symbols";
import { ComponentProps } from "react";
import { OpaqueColorValue, type StyleProp, type TextStyle } from "react-native";

type IconMapping = Record<SymbolViewProps["name"], ComponentProps<typeof MaterialIcons>["name"]>;
type IconSymbolName = keyof typeof MAPPING;

const MAPPING = {
  // Tab icons
  "house.fill": "home",
  "leaf.fill": "spa",
  "book.fill": "menu-book",
  "checklist": "checklist",
  // UI icons
  "paperplane.fill": "send",
  "chevron.left.forwardslash.chevron.right": "code",
  "chevron.right": "chevron-right",
  "plus": "add",
  "xmark": "close",
  "checkmark": "check",
  "trash.fill": "delete",
  "pencil": "edit",
  "star.fill": "star",
  "clock.fill": "schedule",
  "heart.fill": "favorite",
  "wind": "air",
  "eye.fill": "visibility",
  "hand.raised.fill": "pan-tool",
  "ear.fill": "hearing",
  "brain.head.profile": "psychology",
  "waveform.path.ecg": "monitor-heart",
  "calendar": "calendar-today",
  "gift.fill": "card-giftcard",
  "arrow.up": "arrow-upward",
  "arrow.down": "arrow-downward",
  "lock.shield.fill": "shield",
} as IconMapping;

export function IconSymbol({
  name,
  size = 24,
  color,
  style,
}: {
  name: IconSymbolName;
  size?: number;
  color: string | OpaqueColorValue;
  style?: StyleProp<TextStyle>;
  weight?: SymbolWeight;
}) {
  return <MaterialIcons color={color} size={size} name={MAPPING[name]} style={style} />;
}
