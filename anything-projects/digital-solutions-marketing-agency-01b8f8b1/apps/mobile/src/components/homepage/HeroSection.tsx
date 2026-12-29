// @ts-nocheck
import React from "react";
import { View, Text, TouchableOpacity, Linking } from "react-native";

const openWebsite = () =>
  Linking.openURL("https://digital-solutions-marketing-700.created.app/");
const bookConsultation = () =>
  Linking.openURL(
    "https://digital-solutions-marketing-700.created.app/book-consultation",
  );

export default function HeroSection() {
  return (
    <View style={{ padding: 20, alignItems: "center" }}>
      <View
        style={{
          width: 80,
          height: 80,
          backgroundColor: "#9333EA",
          borderRadius: 40,
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <Text style={{ color: "white", fontSize: 32, fontWeight: "bold" }}>
          DS
        </Text>
      </View>

      <Text
        style={{
          color: "white",
          fontSize: 24,
          fontWeight: "bold",
          textAlign: "center",
          marginBottom: 8,
        }}
      >
        Welcome to Digital Solutions
      </Text>

      <Text
        style={{
          color: "#ffffff80",
          fontSize: 16,
          textAlign: "center",
          lineHeight: 24,
          marginBottom: 24,
        }}
      >
        We help businesses grow with custom digital solutions that drive real
        results
      </Text>

      <View style={{ flexDirection: "row", gap: 12, width: "100%" }}>
        <TouchableOpacity
          onPress={bookConsultation}
          style={{
            flex: 1,
            backgroundColor: "#9333EA",
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 12,
            alignItems: "center",
          }}
        >
          <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
            Book Consultation
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={openWebsite}
          style={{
            flex: 1,
            backgroundColor: "#ffffff10",
            paddingVertical: 12,
            paddingHorizontal: 20,
            borderRadius: 12,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#ffffff20",
          }}
        >
          <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
            View Portfolio
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
