// @ts-nocheck
import React from "react";
import { View, Text, TouchableOpacity, Linking } from "react-native";
import { Phone, Mail } from "lucide-react-native";

const callUs = () => Linking.openURL("tel:+1234567890");
const emailUs = () => Linking.openURL("mailto:hello@digitalsolutions.com");

export default function ContactSection() {
  return (
    <View style={{ padding: 20, marginTop: 20 }}>
      <Text
        style={{
          color: "white",
          fontSize: 20,
          fontWeight: "bold",
          marginBottom: 16,
        }}
      >
        Get In Touch
      </Text>

      <View style={{ gap: 12 }}>
        <TouchableOpacity
          onPress={callUs}
          style={{
            backgroundColor: "#ffffff05",
            borderRadius: 12,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#ffffff10",
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              backgroundColor: "#059669",
              borderRadius: 10,
              justifyContent: "center",
              alignItems: "center",
              marginRight: 12,
            }}
          >
            <Phone size={20} color="white" />
          </View>
          <View>
            <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
              Call Us
            </Text>
            <Text style={{ color: "#ffffff70", fontSize: 14 }}>
              Get instant support
            </Text>
          </View>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={emailUs}
          style={{
            backgroundColor: "#ffffff05",
            borderRadius: 12,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            borderWidth: 1,
            borderColor: "#ffffff10",
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              backgroundColor: "#DC2626",
              borderRadius: 10,
              justifyContent: "center",
              alignItems: "center",
              marginRight: 12,
            }}
          >
            <Mail size={20} color="white" />
          </View>
          <View>
            <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
              Email Us
            </Text>
            <Text style={{ color: "#ffffff70", fontSize: 14 }}>
              Send us a message
            </Text>
          </View>
        </TouchableOpacity>
      </View>
    </View>
  );
}
