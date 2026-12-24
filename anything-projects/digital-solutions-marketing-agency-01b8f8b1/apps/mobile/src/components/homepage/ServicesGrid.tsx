// @ts-nocheck
import React from "react";
import { View, Text, TouchableOpacity, Linking } from "react-native";
import { services } from "../../data/services";
import { ArrowRight } from "lucide-react-native";

export default function ServicesGrid() {
  const handleServicePress = (service) => {
    // Navigate to the web services page to view all packages
    Linking.openURL(`${process.env.EXPO_PUBLIC_APP_URL}/services`);
  };

  const handleViewAllPackages = () => {
    // Open the web services page
    Linking.openURL(`${process.env.EXPO_PUBLIC_APP_URL}/services`);
  };

  return (
    <View style={{ padding: 20 }}>
      <Text
        style={{
          color: "white",
          fontSize: 20,
          fontWeight: "bold",
          marginBottom: 16,
        }}
      >
        Our Services
      </Text>

      <View style={{ gap: 12 }}>
        {services.map((service) => {
          const IconComponent = service.icon;
          return (
            <TouchableOpacity
              key={service.id}
              onPress={() => handleServicePress(service)}
              style={{
                backgroundColor: "#ffffff05",
                borderRadius: 16,
                padding: 20,
                borderWidth: 1,
                borderColor: "#ffffff10",
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
                <View
                  style={{
                    width: 48,
                    height: 48,
                    backgroundColor: service.bgColor,
                    borderRadius: 12,
                    justifyContent: "center",
                    alignItems: "center",
                    marginRight: 16,
                  }}
                >
                  <IconComponent size={24} color={service.color} />
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={{
                      color: "white",
                      fontSize: 16,
                      fontWeight: "600",
                      marginBottom: 4,
                    }}
                  >
                    {service.title}
                  </Text>
                  <Text
                    style={{
                      color: "#ffffff70",
                      fontSize: 14,
                      lineHeight: 20,
                      marginBottom: 8,
                    }}
                  >
                    {service.description}
                  </Text>
                  {service.price && (
                    <Text
                      style={{
                        color: "#9333EA",
                        fontSize: 16,
                        fontWeight: "600",
                      }}
                    >
                      Starting at £{service.price}
                    </Text>
                  )}
                </View>

                {/* View All Packages Button inside each service card */}
                <View
                  style={{ justifyContent: "center", alignItems: "center" }}
                >
                  <Text
                    style={{
                      color: "#9333EA",
                      fontSize: 12,
                      fontWeight: "600",
                    }}
                  >
                    View Packages
                  </Text>
                  <ArrowRight size={16} color="#9333EA" />
                </View>
              </View>
            </TouchableOpacity>
          );
        })}
      </View>

      {/* View All Packages Button */}
      <TouchableOpacity
        onPress={handleViewAllPackages}
        style={{
          backgroundColor: "rgba(147, 51, 234, 0.2)",
          borderRadius: 12,
          padding: 16,
          marginTop: 16,
          borderWidth: 1,
          borderColor: "#9333EA",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            color: "#9333EA",
            fontSize: 16,
            fontWeight: "600",
            marginRight: 8,
          }}
        >
          View All Packages
        </Text>
        <ArrowRight size={20} color="#9333EA" />
      </TouchableOpacity>
    </View>
  );
}
