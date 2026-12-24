// @ts-nocheck
import React from "react";
import {
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import ChatHeader from "./ChatHeader";
import MessageList from "./MessageList";
import ChatInput from "./ChatInput";

export default function ChatbotModal({
  visible,
  onClose,
  messages,
  isTyping,
  conversationId,
  isLoading,
  inputText,
  setInputText,
  onSend,
}) {
  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent={false}
      statusBarTranslucent={true}
    >
      <KeyboardAvoidingView
        style={{ flex: 1, backgroundColor: "#0f0f25" }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <StatusBar style="light" />
        <ChatHeader
          conversationId={conversationId}
          isLoading={isLoading}
          onClose={onClose}
        />
        <MessageList messages={messages} isTyping={isTyping} />
        <ChatInput
          inputText={inputText}
          setInputText={setInputText}
          onSend={onSend}
        />
      </KeyboardAvoidingView>
    </Modal>
  );
}
