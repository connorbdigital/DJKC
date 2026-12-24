// @ts-nocheck
import React from "react";
import { View, Text } from "react-native";

export default function StatsSection() {
  return (
    <View style={{ padding: 20, marginTop: 20 }}>
      <View
        style={{
          backgroundColor: "#9333EA20",
          borderRadius: 16,
          padding: 20,
          borderWidth: 1,
          borderColor: "#9333EA30",
        }}
      >
        <Text
          style={{
            color: "white",
            fontSize: 18,
            fontWeight: "bold",
            textAlign: "center",
            marginBottom: 16,
          }}
        >
          Why Choose Us?
        </Text>

        <View
          style={{ flexDirection: "row", justifyContent: "space-around" }}
        >
          <View style={{ alignItems: "center" }}>
            <Text
              style={{ color: "#9333EA", fontSize: 24, fontWeight: "bold" }}
            >
              50+
            </Text>
            <Text
              style={{
                color: "#ffffff80",
                fontSize: 12,
                textAlign: "center",
              }}
            >
              Projects
            </Text>
          </View>

          <View style={{ alignItems: "center" }}>
            <Text
              style={{ color: "#9333EA", fontSize: 24, fontWeight: "bold" }}
            >
              98%
            </Text>
            <Text
              style={{
                color: "#ffffff80",
                fontSize: 12,
                textAlign: "center",
              }}
            >
              Satisfaction
            </Text>
          </View>

          <View style={{ alignItems: "center" }}>
            <Text
              style={{ color: "#9333EA", fontSize: 24, fontWeight: "bold" }}
            >
              24/7
            </Text>
            <Text
              style={{
                color: "#ffffff80",
                fontSize: 12,
                textAlign: "center",
              }}
            >
              Support
            </Text>
          </View>
        </View>
      </View>
    </View>
  );
}
