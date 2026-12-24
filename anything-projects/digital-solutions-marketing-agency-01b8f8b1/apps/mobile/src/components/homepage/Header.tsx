// @ts-nocheck
import React from "react";
import { View, Text, TouchableOpacity, Linking } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, ExternalLink } from "lucide-react-native";
import { router } from "expo-router";

export default function Header() {
  const insets = useSafeAreaInsets();
  const goBack = () => router.back();
  const openWebsite = () =>
    Linking.openURL("https://digital-solutions-marketing-700.created.app/");

  return (
    <View
      style={{
        paddingTop: insets.top + 12,
        paddingHorizontal: 16,
        paddingBottom: 12,
        backgroundColor: "#0f0f25",
        borderBottomWidth: 1,
        borderBottomColor: "#ffffff10",
        flexDirection: "row",
        alignItems: "center",
        // Ensure header has solid background with no transparency
        zIndex: 10,
      }}
    >
      <TouchableOpacity
        onPress={goBack}
        style={{
          padding: 8,
          borderRadius: 8,
          backgroundColor: "#ffffff10",
          marginRight: 16,
        }}
      >
        <ArrowLeft size={20} color="white" />
      </TouchableOpacity>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: "white",
            fontSize: 18,
            fontWeight: "600",
          }}
        >
          Digital Solutions
        </Text>
        <Text style={{ color: "#ffffff60", fontSize: 14 }}>
          Transform Your Business
        </Text>
      </View>

      <TouchableOpacity
        onPress={openWebsite}
        style={{
          padding: 8,
          borderRadius: 8,
          backgroundColor: "#9333EA20",
        }}
      >
        <ExternalLink size={20} color="#9333EA" />
      </TouchableOpacity>
    </View>
  );
}
