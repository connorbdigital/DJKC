// @ts-nocheck
import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Bot, Sparkles } from "lucide-react-native";

export default function AiDemoBanner({ onPress }) {
  return (
    <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
      <TouchableOpacity
        onPress={onPress}
        style={{
          backgroundColor: "#059669",
          borderRadius: 16,
          padding: 20,
          flexDirection: "row",
          alignItems: "center",
          shadowColor: "#059669",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 8,
        }}
      >
        <View
          style={{
            width: 48,
            height: 48,
            backgroundColor: "#ffffff20",
            borderRadius: 24,
            justifyContent: "center",
            alignItems: "center",
            marginRight: 16,
          }}
        >
          <Bot size={24} color="white" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={{ color: "white", fontSize: 16, fontWeight: "bold" }}>
            🤖 Try Our AI Chatbot Demo
          </Text>
          <Text style={{ color: "#ffffff80", fontSize: 14 }}>
            See what AI automation can do for your business
          </Text>
        </View>
        <Sparkles size={20} color="#ffffff80" />
      </TouchableOpacity>
    </View>
  );
}
