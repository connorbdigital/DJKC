// @ts-nocheck
import React from "react";
import { View, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { useChatbot } from "../hooks/useChatbot";

import Header from "../components/homepage/Header";
import HeroSection from "../components/homepage/HeroSection";
import AiDemoBanner from "../components/homepage/AiDemoBanner";
import ServicesGrid from "../components/homepage/ServicesGrid";
import ContactSection from "../components/homepage/ContactSection";
import StatsSection from "../components/homepage/StatsSection";
import FloatingChatButton from "../components/homepage/FloatingChatButton";
import ChatbotModal from "../components/chatbot/ChatbotModal";

export default function Homepage() {
  const insets = useSafeAreaInsets();
  const {
    showChatbot,
    messages,
    inputText,
    setInputText,
    isTyping,
    conversationId,
    isLoading,
    initializeChatbot,
    sendMessage,
    closeChatbot,
  } = useChatbot();

  return (
    <View style={{ flex: 1, backgroundColor: "#0f0f25" }}>
      <StatusBar style="light" />

      {/* Fixed Header - not floating */}
      <View style={{ backgroundColor: "#0f0f25" }}>
        <Header />
      </View>

      <ScrollView
        style={{ flex: 1, backgroundColor: "#0f0f25" }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 100 }}
        showsVerticalScrollIndicator={false}
      >
        <HeroSection />
        <AiDemoBanner onPress={initializeChatbot} />
        <ServicesGrid />
        <ContactSection />
        <StatsSection />
      </ScrollView>

      <FloatingChatButton onPress={initializeChatbot} />

      <ChatbotModal
        visible={showChatbot}
        onClose={closeChatbot}
        messages={messages}
        isTyping={isTyping}
        conversationId={conversationId}
        isLoading={isLoading}
        inputText={inputText}
        setInputText={setInputText}
        onSend={sendMessage}
      />
    </View>
  );
}
