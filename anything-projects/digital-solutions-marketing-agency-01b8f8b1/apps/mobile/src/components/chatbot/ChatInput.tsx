// @ts-nocheck
import React from "react";
import { View, TextInput, TouchableOpacity } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Send } from "lucide-react-native";

export default function ChatInput({
  inputText,
  setInputText,
  onSend,
}) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        paddingHorizontal: 16,
        paddingVertical: 12,
        paddingBottom: insets.bottom + 12,
        backgroundColor: "#1a1a2e",
        borderTopWidth: 1,
        borderTopColor: "#ffffff10",
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <TextInput
        style={{
          flex: 1,
          backgroundColor: "#ffffff10",
          borderRadius: 20,
          paddingHorizontal: 16,
          paddingVertical: 12,
          color: "white",
          fontSize: 14,
          marginRight: 12,
        }}
        placeholder="Ask me anything..."
        placeholderTextColor="#ffffff60"
        value={inputText}
        onChangeText={setInputText}
        onSubmitEditing={onSend}
        multiline={false}
      />
      <TouchableOpacity
        onPress={onSend}
        style={{
          width: 44,
          height: 44,
          backgroundColor: "#059669",
          borderRadius: 22,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <Send size={20} color="white" />
      </TouchableOpacity>
    </View>
  );
}
