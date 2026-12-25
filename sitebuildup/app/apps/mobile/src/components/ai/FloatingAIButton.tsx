// @ts-nocheck
import { useState, useEffect, useRef } from "react";
import {
  View,
  TouchableOpacity,
  Animated,
  Text,
  Dimensions,
  Platform,
} from "react-native";
import { MessageCircle, Sparkles, Bot, X } from "lucide-react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import MobileAIChatbot from "./MobileAIChatbot";

const { width } = Dimensions.get("window");

export default function FloatingAIButton() {
  const insets = useSafeAreaInsets();
  const [isChatVisible, setIsChatVisible] = useState(false);
  const [isVisible, setIsVisible] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const welcomeAnim = useRef(new Animated.Value(0)).current;

  // Calculate bottom position accounting for tab bar
  // Tab bar height: 88px on iOS, 68px on Android (from _layout.jsx)
  const tabBarHeight = Platform.OS === "ios" ? 88 : 68;
  const buttonBottom = tabBarHeight + 20; // Tab bar height + spacing

  useEffect(() => {
    // Show button after a delay
    const timer = setTimeout(() => {
      setIsVisible(true);

      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
      ]).start(() => {
        // Show welcome message for first-time users
        if (!hasInteracted) {
          setTimeout(() => {
            setShowWelcome(true);
            Animated.spring(welcomeAnim, {
              toValue: 1,
              useNativeDriver: true,
              tension: 100,
              friction: 8,
            }).start();
          }, 1000);
        }
      });
    }, 2000);

    // Start pulse animation for first-time users
    if (!hasInteracted) {
      const pulse = Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ]),
      );
      pulse.start();

      return () => {
        pulse.stop();
        clearTimeout(timer);
      };
    }

    return () => clearTimeout(timer);
  }, [hasInteracted]);

  const handleToggleChat = () => {
    if (!hasInteracted) {
      setHasInteracted(true);
      setShowWelcome(false);

      Animated.timing(welcomeAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }

    setIsChatVisible(!isChatVisible);
  };

  const handleCloseWelcome = () => {
    setShowWelcome(false);
    Animated.timing(welcomeAnim, {
      toValue: 0,
      duration: 300,
      useNativeDriver: true,
    }).start();
  };

  if (!isVisible) return null;

  return (
    <>
      {/* Welcome Message */}
      {showWelcome && (
        <Animated.View
          style={{
            position: "absolute",
            bottom: buttonBottom + 80, // Position above the button
            right: 20,
            maxWidth: width - 80,
            backgroundColor: "#1a1a3e",
            borderRadius: 16,
            padding: 16,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 8,
            transform: [{ scale: welcomeAnim }],
            opacity: welcomeAnim,
            zIndex: 999,
          }}
        >
          {/* Arrow pointing to button */}
          <View
            style={{
              position: "absolute",
              bottom: -8,
              right: 24,
              width: 0,
              height: 0,
              backgroundColor: "transparent",
              borderStyle: "solid",
              borderLeftWidth: 8,
              borderRightWidth: 8,
              borderTopWidth: 8,
              borderLeftColor: "transparent",
              borderRightColor: "transparent",
              borderTopColor: "#1a1a3e",
            }}
          />

          <View style={{ flexDirection: "row", alignItems: "flex-start" }}>
            <View
              style={{
                width: 32,
                height: 32,
                borderRadius: 16,
                backgroundColor: "#9333EA",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 12,
                marginTop: 2,
              }}
            >
              <Bot size={16} color="white" />
            </View>

            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: "white",
                  fontSize: 14,
                  fontWeight: "600",
                  marginBottom: 4,
                }}
              >
                👋 Hi there! Need assistance?
              </Text>
              <Text
                style={{
                  color: "#ffffff80",
                  fontSize: 13,
                  lineHeight: 18,
                }}
              >
                I'm your AI assistant for Pro Web Services. Ask me about web
                development, mobile apps, AI automation, digital marketing, or
                pricing!
              </Text>

              <TouchableOpacity
                onPress={handleToggleChat}
                style={{
                  backgroundColor: "#9333EA",
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 12,
                  alignSelf: "flex-start",
                  marginTop: 8,
                }}
              >
                <Text
                  style={{
                    color: "white",
                    fontSize: 12,
                    fontWeight: "600",
                  }}
                >
                  Start chatting →
                </Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              onPress={handleCloseWelcome}
              style={{
                padding: 4,
                marginLeft: 8,
              }}
            >
              <X size={16} color="#ffffff60" />
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}

      {/* Floating Button */}
      <Animated.View
        style={{
          position: "absolute",
          bottom: buttonBottom,
          right: 20,
          opacity: fadeAnim,
          transform: [
            { scale: scaleAnim },
            { scale: hasInteracted ? 1 : pulseAnim },
          ],
          zIndex: 998,
        }}
      >
        {/* Pulse Ring for First-time Users */}
        {!hasInteracted && (
          <Animated.View
            style={{
              position: "absolute",
              top: -8,
              left: -8,
              right: -8,
              bottom: -8,
              borderRadius: 40,
              backgroundColor: "#9333EA30",
              transform: [{ scale: pulseAnim }],
            }}
          />
        )}

        {/* Notification Badge */}
        {!hasInteracted && (
          <View
            style={{
              position: "absolute",
              top: -4,
              right: -4,
              width: 20,
              height: 20,
              borderRadius: 10,
              backgroundColor: "#EF4444",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1,
              borderWidth: 2,
              borderColor: "#0f0f25",
            }}
          >
            <Text
              style={{
                color: "white",
                fontSize: 10,
                fontWeight: "bold",
              }}
            >
              !
            </Text>
          </View>
        )}

        {/* Main Button */}
        <TouchableOpacity
          onPress={handleToggleChat}
          style={{
            width: 64,
            height: 64,
            borderRadius: 32,
            backgroundColor: "#9333EA",
            alignItems: "center",
            justifyContent: "center",
            shadowColor: "#9333EA",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.4,
            shadowRadius: 8,
            elevation: 8,
            borderWidth: 2,
            borderColor: "#ffffff20",
          }}
          activeOpacity={0.8}
        >
          {isChatVisible ? (
            <X size={24} color="white" />
          ) : (
            <View style={{ position: "relative" }}>
              <MessageCircle size={24} color="white" />

              {/* AI Sparkle Effect */}
              <View
                style={{
                  position: "absolute",
                  top: -4,
                  right: -4,
                }}
              >
                <Sparkles size={12} color="#F59E0B" />
              </View>
            </View>
          )}
        </TouchableOpacity>

        {/* Button Label */}
        <View
          style={{
            position: "absolute",
            bottom: -32,
            left: -20,
            right: -20,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: "#ffffff60",
              fontSize: 11,
              fontWeight: "500",
              textAlign: "center",
            }}
          >
            AI Assistant
          </Text>
        </View>
      </Animated.View>

      {/* AI Chatbot Modal */}
      <MobileAIChatbot isVisible={isChatVisible} onToggle={handleToggleChat} />
    </>
  );
}
