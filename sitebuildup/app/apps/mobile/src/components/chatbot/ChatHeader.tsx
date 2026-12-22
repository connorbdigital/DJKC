// @ts-nocheck
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Bot, X, Database } from "lucide-react-native";

export default function ChatHeader({ conversationId, isLoading, onClose }) {
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        paddingTop: insets.top,
        paddingHorizontal: 16,
        paddingBottom: 12,
        backgroundColor: "#9333EA",
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <View
        style={{
          width: 40,
          height: 40,
          backgroundColor: "#ffffff20",
          borderRadius: 20,
          justifyContent: "center",
          alignItems: "center",
          marginRight: 12,
        }}
      >
        <Bot size={20} color="white" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
          Pro Web Services AI
        </Text>
        <Text style={{ color: "#ffffff80", fontSize: 12 }}>
          {conversationId
            ? "💾 Your messages are saved • Online"
            : "🤖 Ready to help you build"}
        </Text>
      </View>
      {isLoading && (
        <View
          style={{
            padding: 6,
            borderRadius: 6,
            backgroundColor: "#ffffff20",
            marginRight: 8,
          }}
        >
          <Text style={{ color: "#ffffff80", fontSize: 10 }}>Saving...</Text>
        </View>
      )}
      <TouchableOpacity
        onPress={onClose}
        style={{
          padding: 8,
          borderRadius: 8,
          backgroundColor: "#ffffff20",
        }}
      >
        <X size={20} color="white" />
      </TouchableOpacity>
    </View>
  );
}
