// @ts-nocheck
import React from "react";
import { TouchableOpacity, Animated } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MessageCircle } from "lucide-react-native";
import { useFloatingAnimation } from "../../hooks/useFloatingAnimation";

export default function FloatingChatButton({ onPress }) {
  const insets = useSafeAreaInsets();
  const floatTranslateY = useFloatingAnimation();

  return (
    <Animated.View
      style={{
        position: "absolute",
        bottom: insets.bottom + 20,
        right: 20,
        transform: [{ translateY: floatTranslateY }],
      }}
    >
      <TouchableOpacity
        onPress={onPress}
        style={{
          width: 60,
          height: 60,
          backgroundColor: "#059669",
          borderRadius: 30,
          justifyContent: "center",
          alignItems: "center",
          shadowColor: "#059669",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.4,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <MessageCircle size={28} color="white" />
      </TouchableOpacity>
    </Animated.View>
  );
}
