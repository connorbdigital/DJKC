// @ts-nocheck
import { useState } from "react";
import { Alert } from "react-native";
import { chatbotResponses } from "../data/chatbotResponses";

export const useChatbot = () => {
  const [showChatbot, setShowChatbot] = useState(false);
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [conversationId, setConversationId] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const createConversation = async () => {
    try {
      setIsLoading(true);
      const response = await fetch("/api/chatbot/conversations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: "AI Chat Session" }),
      });
      if (!response.ok) throw new Error("Failed to create conversation");
      const data = await response.json();
      if (data.success) {
        setConversationId(data.conversation.id);
        return data.conversation.id;
      } else {
        throw new Error(data.error || "Failed to create conversation");
      }
    } catch (error) {
      console.error("Error creating conversation:", error);
      Alert.alert(
        "Error",
        "Failed to start chat session. Continuing in offline mode.",
      );
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const loadMessages = async (convId) => {
    try {
      const response = await fetch(
        `/api/chatbot/conversations/${convId}/messages`,
      );
      if (!response.ok) throw new Error("Failed to load messages");
      const data = await response.json();
      if (data.success) setMessages(data.messages);
    } catch (error) {
      console.error("Error loading messages:", error);
    }
  };

  const saveMessage = async (convId, content, isBot = false, email = null) => {
    if (!convId) return null;
    try {
      const response = await fetch(
        `/api/chatbot/conversations/${convId}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content, isBot, messageType: "text", email }),
        },
      );
      if (!response.ok) throw new Error("Failed to save message");
      const data = await response.json();
      return data.success ? data.message : null;
    } catch (error) {
      console.error("Error saving message:", error);
      return null;
    }
  };

  const detectEmail = (text) => {
    const emailRegex = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/;
    const match = text.match(emailRegex);
    return match ? match[0] : null;
  };

  const getResponse = (userMessage, detectedEmail = null) => {
    const message = userMessage.toLowerCase();

    // If email was detected, acknowledge it
    if (detectedEmail) {
      return `Perfect! I've saved your email: ${detectedEmail} 📧\n\nNow I can keep you updated on your project. What specific service are you interested in?\n\n🌐 Website Design\n📱 Mobile Apps\n🤖 AI Automation\n📈 SEO & Marketing\n🛒 E-commerce\n⚙️ Business Automation`;
    }

    if (
      message.includes("hello") ||
      message.includes("hi") ||
      message.includes("hey")
    ) {
      return chatbotResponses.greeting[1];
    } else if (
      message.includes("service") ||
      message.includes("what do you do")
    ) {
      return chatbotResponses.services;
    } else if (
      message.includes("price") ||
      message.includes("cost") ||
      message.includes("pricing")
    ) {
      return chatbotResponses.pricing;
    } else if (
      message.includes("ai") ||
      message.includes("automation") ||
      message.includes("chatbot")
    ) {
      return chatbotResponses.ai;
    } else if (
      message.includes("contact") ||
      message.includes("call") ||
      message.includes("phone") ||
      message.includes("email")
    ) {
      return "I'd be happy to help you get in touch! 📞\n\nTo provide you with the best service and keep you updated, could you please share your email address? This way I can:\n\n✅ Send you detailed project information\n✅ Schedule your consultation\n✅ Provide personalized quotes\n✅ Keep you updated on progress\n\nJust type your email address and I'll take care of the rest!";
    } else if (
      message.includes("time") ||
      message.includes("hours") ||
      message.includes("open")
    ) {
      return chatbotResponses.time;
    } else if (
      message.includes("demo") ||
      message.includes("how does this work") ||
      message.includes("capabilities")
    ) {
      return chatbotResponses.demo;
    } else if (
      message.includes("book") ||
      message.includes("appointment") ||
      message.includes("consultation")
    ) {
      return "Excellent! I'd love to help you book a consultation. 📅\n\nTo get started, I'll need your email address so I can send you the booking link and confirmation details.\n\nCould you please share your email? Then I can connect you with our booking system!";
    } else {
      return chatbotResponses.default;
    }
  };

  const sendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    // Detect email in user message
    const detectedEmail = detectEmail(inputText);

    const userMessage = {
      id: Date.now(),
      text: inputText,
      isBot: false,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);
    const currentInput = inputText;
    setInputText("");
    setIsTyping(true);

    // Save user message with email if detected
    await saveMessage(conversationId, userMessage.text, false, detectedEmail);

    setTimeout(async () => {
      const botResponseText = getResponse(currentInput, detectedEmail);
      const botResponse = {
        id: Date.now() + 1,
        text: botResponseText,
        isBot: true,
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, botResponse]);
      setIsTyping(false);
      await saveMessage(conversationId, botResponse.text, true);
    }, 1500);
  };

  const initializeChatbot = async () => {
    setShowChatbot(true);
    setIsLoading(true);
    const convId = await createConversation();
    if (convId) {
      await loadMessages(convId);
      if (messages.length === 0) {
        const welcomeMessage = {
          id: Date.now(),
          text: chatbotResponses.greeting[0],
          isBot: true,
          timestamp: new Date(),
        };
        setMessages([welcomeMessage]);
        await saveMessage(convId, welcomeMessage.text, true);
      }
    } else {
      const welcomeMessage = {
        id: Date.now(),
        text:
          chatbotResponses.greeting[0] +
          "\n\n⚠️ Running in offline mode - messages won't be saved.",
        isBot: true,
        timestamp: new Date(),
      };
      setMessages([welcomeMessage]);
    }
    setIsLoading(false);
  };

  const closeChatbot = () => {
    setShowChatbot(false);
  };

  return {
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
  };
};
