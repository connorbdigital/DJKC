// @ts-nocheck
import React, { useRef } from "react";
import { ScrollView, View, Text } from "react-native";

const Message = ({ message }) => (
  <View
    style={{
      alignSelf: message.isBot ? "flex-start" : "flex-end",
      maxWidth: "80%",
      marginBottom: 12,
    }}
  >
    <View
      style={{
        backgroundColor: message.isBot ? "#ffffff10" : "#059669",
        borderRadius: 16,
        padding: 12,
        borderWidth: message.isBot ? 1 : 0,
        borderColor: "#ffffff20",
      }}
    >
      <Text style={{ color: "white", fontSize: 14, lineHeight: 20 }}>
        {message.text}
      </Text>
    </View>
    <Text
      style={{
        color: "#ffffff40",
        fontSize: 10,
        marginTop: 4,
        textAlign: message.isBot ? "left" : "right",
      }}
    >
      {new Date(message.timestamp).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      })}
    </Text>
  </View>
);

const TypingIndicator = () => (
  <View
    style={{
      alignSelf: "flex-start",
      maxWidth: "80%",
      marginBottom: 12,
    }}
  >
    <View
      style={{
        backgroundColor: "#ffffff10",
        borderRadius: 16,
        padding: 12,
        borderWidth: 1,
        borderColor: "#ffffff20",
      }}
    >
      <Text style={{ color: "#ffffff60", fontSize: 14 }}>AI is typing...</Text>
    </View>
  </View>
);

export default function MessageList({ messages, isTyping }) {
  const chatScrollRef = useRef(null);

  return (
    <ScrollView
      ref={chatScrollRef}
      style={{ flex: 1 }}
      contentContainerStyle={{ padding: 16 }}
      onContentSizeChange={() => chatScrollRef.current?.scrollToEnd()}
    >
      {messages.map((msg) => (
        <Message key={msg.id} message={msg} />
      ))}
      {isTyping && <TypingIndicator />}
    </ScrollView>
  );
}
