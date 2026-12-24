// @ts-nocheck
import { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Animated,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  MessageCircle,
  Send,
  Bot,
  X,
  Minimize2,
  Maximize2,
  RefreshCw,
  Copy,
  ThumbsUp,
  ThumbsDown,
  Sparkles,
  Zap,
} from 'lucide-react-native';
import useHandleStreamResponse from '@/utils/useHandleStreamResponse';

const { width, height } = Dimensions.get('window');

export default function MobileAIChatbot({ isVisible, onToggle }) {
  const insets = useSafeAreaInsets();
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content: 'Hello! I\'m your AI assistant. I can help you with:\n\n• Web development questions\n• Digital marketing strategies\n• Business automation ideas\n• Technical support\n• Project planning\n\nHow can I assist you today?',
      timestamp: Date.now()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [streamingMessage, setStreamingMessage] = useState('');
  const [isMinimized, setIsMinimized] = useState(false);
  const [showTyping, setShowTyping] = useState(false);
  
  const scrollViewRef = useRef(null);
  const slideAnim = useRef(new Animated.Value(height)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;

  // Handle streaming responses
  const handleFinish = useCallback((message) => {
    setMessages(prev => [...prev, { 
      role: 'assistant', 
      content: message,
      timestamp: Date.now()
    }]);
    setStreamingMessage('');
    setIsLoading(false);
    setShowTyping(false);
    scrollToBottom();
  }, []);

  const handleStreamResponse = useHandleStreamResponse({ 
    onChunk: setStreamingMessage, 
    onFinish: handleFinish 
  });

  useEffect(() => {
    if (isVisible) {
      Animated.parallel([
        Animated.spring(slideAnim, {
          toValue: 0,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
        Animated.spring(scaleAnim, {
          toValue: 1,
          useNativeDriver: true,
          tension: 100,
          friction: 8,
        }),
      ]).start();
    } else {
      Animated.parallel([
        Animated.timing(slideAnim, {
          toValue: height,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(scaleAnim, {
          toValue: 0.8,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [isVisible]);

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  };

  const handleSubmit = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage = {
      role: 'user',
      content: inputValue.trim(),
      timestamp: Date.now()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setShowTyping(true);
    scrollToBottom();

    try {
      // Create conversation context for AI
      const conversationMessages = [
        {
          role: 'system',
          content: `You are an expert AI assistant for Pro Web Services, a digital solutions company specializing in:

- Web Development & Design
- Mobile App Development  
- AI & Business Automation
- Digital Marketing & SEO
- E-commerce Solutions

Your personality:
- Professional yet friendly and approachable
- Technical expertise with clear explanations
- Solution-oriented and helpful
- Knowledgeable about latest tech trends
- Focused on business growth and ROI

Guidelines:
- Provide actionable, specific advice
- Ask clarifying questions when needed
- Suggest relevant services when appropriate
- Keep responses concise but comprehensive
- Use bullet points and formatting for clarity
- Include examples when helpful

Current context: You're helping potential clients and existing customers with their digital transformation needs.`
        },
        ...messages,
        userMessage
      ];

      const response = await fetch("/integrations/chat-gpt/conversationgpt4", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: conversationMessages,
          stream: true,
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to get AI response');
      }

      handleStreamResponse(response);
    } catch (error) {
      console.error('AI Chat Error:', error);
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: 'I apologize, but I\'m experiencing technical difficulties. Please try again in a moment, or contact our support team for immediate assistance.',
        timestamp: Date.now(),
        isError: true
      }]);
      setIsLoading(false);
      setShowTyping(false);
    }
  };

  const handleQuickAction = (action) => {
    const quickActions = {
      'pricing': 'What are your pricing options for web development?',
      'services': 'What services do you offer?',
      'portfolio': 'Can you show me examples of your work?',
      'consultation': 'How can I schedule a consultation?',
      'timeline': 'What\'s the typical timeline for a web project?',
      'support': 'What kind of ongoing support do you provide?'
    };

    if (quickActions[action]) {
      setInputValue(quickActions[action]);
    }
  };

  const copyMessage = (content) => {
    // In a real app, you'd use @react-native-clipboard/clipboard
    Alert.alert('Copied', 'Message copied to clipboard');
  };

  const clearChat = () => {
    setMessages([{
      role: 'assistant',
      content: 'Chat cleared! How can I help you today?',
      timestamp: Date.now()
    }]);
  };

  const MessageBubble = ({ message }) => {
    const isUser = message.role === 'user';
    
    return (
      <View style={{
        alignItems: isUser ? 'flex-end' : 'flex-start',
        marginBottom: 16,
        paddingHorizontal: 16,
      }}>
        <View style={{
          maxWidth: '80%',
          backgroundColor: isUser ? '#9333EA' : '#ffffff15',
          borderRadius: 20,
          borderBottomRightRadius: isUser ? 4 : 20,
          borderBottomLeftRadius: isUser ? 20 : 4,
          paddingHorizontal: 16,
          paddingVertical: 12,
          ...(message.isError && {
            backgroundColor: '#EF444420',
            borderWidth: 1,
            borderColor: '#EF444450',
          }),
        }}>
          {!isUser && (
            <View style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 8,
            }}>
              <Bot size={16} color="#9333EA" />
              <Text style={{
                color: '#9333EA',
                fontSize: 12,
                fontWeight: '600',
                marginLeft: 6,
              }}>
                AI Assistant
              </Text>
            </View>
          )}
          
          <Text style={{
            color: isUser ? 'white' : message.isError ? '#EF4444' : '#ffffff90',
            fontSize: 16,
            lineHeight: 22,
          }}>
            {message.content}
          </Text>
          
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: 8,
          }}>
            <Text style={{
              color: isUser ? '#ffffff80' : '#ffffff60',
              fontSize: 11,
            }}>
              {new Date(message.timestamp).toLocaleTimeString()}
            </Text>
            
            {!isUser && !message.isError && (
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  onPress={() => copyMessage(message.content)}
                  style={{ padding: 4 }}
                >
                  <Copy size={12} color="#ffffff60" />
                </TouchableOpacity>
                <TouchableOpacity style={{ padding: 4 }}>
                  <ThumbsUp size={12} color="#ffffff60" />
                </TouchableOpacity>
                <TouchableOpacity style={{ padding: 4 }}>
                  <ThumbsDown size={12} color="#ffffff60" />
                </TouchableOpacity>
              </View>
            )}
          </View>
        </View>
      </View>
    );
  };

  if (!isVisible) return null;

  return (
    <Animated.View
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        transform: [{ translateY: slideAnim }],
        zIndex: 1000,
      }}
    >
      <TouchableOpacity
        style={{ flex: 1 }}
        onPress={onToggle}
        activeOpacity={1}
      />
      
      <Animated.View
        style={{
          height: isMinimized ? 100 : height * 0.85,
          backgroundColor: '#0f0f25',
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          transform: [{ scale: scaleAnim }],
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.3,
          shadowRadius: 16,
          elevation: 16,
        }}
      >
        {/* Header */}
        <View style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingHorizontal: 20,
          paddingVertical: 16,
          paddingTop: 20,
          borderBottomWidth: 1,
          borderBottomColor: '#ffffff15',
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <View style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: '#9333EA',
              alignItems: 'center',
              justifyContent: 'center',
              marginRight: 12,
            }}>
              <Bot size={20} color="white" />
            </View>
            <View>
              <Text style={{
                color: 'white',
                fontSize: 18,
                fontWeight: '600',
              }}>
                AI Assistant
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <View style={{
                  width: 6,
                  height: 6,
                  borderRadius: 3,
                  backgroundColor: '#10B981',
                  marginRight: 6,
                }} />
                <Text style={{
                  color: '#ffffff60',
                  fontSize: 12,
                }}>
                  Online
                </Text>
              </View>
            </View>
          </View>
          
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <TouchableOpacity
              onPress={() => setIsMinimized(!isMinimized)}
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: '#ffffff15',
              }}
            >
              {isMinimized ? 
                <Maximize2 size={16} color="#ffffff80" /> : 
                <Minimize2 size={16} color="#ffffff80" />
              }
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={clearChat}
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: '#ffffff15',
              }}
            >
              <RefreshCw size={16} color="#ffffff80" />
            </TouchableOpacity>
            
            <TouchableOpacity
              onPress={onToggle}
              style={{
                padding: 8,
                borderRadius: 8,
                backgroundColor: '#ffffff15',
              }}
            >
              <X size={16} color="#ffffff80" />
            </TouchableOpacity>
          </View>
        </View>

        {!isMinimized && (
          <>
            {/* Quick Actions */}
            <View style={{
              paddingHorizontal: 20,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: '#ffffff15',
            }}>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
              >
                {[
                  { key: 'services', label: 'Services', icon: Zap },
                  { key: 'pricing', label: 'Pricing', icon: Sparkles },
                  { key: 'consultation', label: 'Consult', icon: MessageCircle }
                ].map(({ key, label, icon: Icon }) => (
                  <TouchableOpacity
                    key={key}
                    onPress={() => handleQuickAction(key)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      backgroundColor: '#ffffff15',
                      paddingHorizontal: 12,
                      paddingVertical: 8,
                      borderRadius: 16,
                      borderWidth: 1,
                      borderColor: '#ffffff20',
                    }}
                  >
                    <Icon size={14} color="#9333EA" />
                    <Text style={{
                      color: '#ffffff80',
                      fontSize: 12,
                      fontWeight: '500',
                      marginLeft: 6,
                    }}>
                      {label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Messages */}
            <ScrollView
              ref={scrollViewRef}
              style={{ flex: 1 }}
              contentContainerStyle={{ 
                paddingVertical: 16,
                paddingBottom: 20,
              }}
              showsVerticalScrollIndicator={false}
            >
              {messages.map((message, index) => (
                <MessageBubble key={index} message={message} />
              ))}

              {/* Streaming message */}
              {streamingMessage && (
                <View style={{
                  alignItems: 'flex-start',
                  marginBottom: 16,
                  paddingHorizontal: 16,
                }}>
                  <View style={{
                    maxWidth: '80%',
                    backgroundColor: '#ffffff15',
                    borderRadius: 20,
                    borderBottomLeftRadius: 4,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                  }}>
                    <View style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginBottom: 8,
                    }}>
                      <Bot size={16} color="#9333EA" />
                      <Text style={{
                        color: '#9333EA',
                        fontSize: 12,
                        fontWeight: '600',
                        marginLeft: 6,
                      }}>
                        AI Assistant
                      </Text>
                    </View>
                    
                    <Text style={{
                      color: '#ffffff90',
                      fontSize: 16,
                      lineHeight: 22,
                    }}>
                      {streamingMessage}
                      <Text style={{ color: '#9333EA' }}>|</Text>
                    </Text>
                  </View>
                </View>
              )}

              {/* Typing indicator */}
              {showTyping && !streamingMessage && (
                <View style={{
                  alignItems: 'flex-start',
                  paddingHorizontal: 16,
                }}>
                  <View style={{
                    backgroundColor: '#ffffff15',
                    borderRadius: 20,
                    borderBottomLeftRadius: 4,
                    paddingHorizontal: 16,
                    paddingVertical: 12,
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}>
                    <Bot size={16} color="#9333EA" />
                    <View style={{
                      flexDirection: 'row',
                      marginLeft: 12,
                      gap: 4,
                    }}>
                      <View style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: '#ffffff60',
                      }} />
                      <View style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: '#ffffff60',
                      }} />
                      <View style={{
                        width: 6,
                        height: 6,
                        borderRadius: 3,
                        backgroundColor: '#ffffff60',
                      }} />
                    </View>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* Input */}
            <KeyboardAvoidingView
              behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
              style={{
                paddingHorizontal: 20,
                paddingVertical: 16,
                paddingBottom: insets.bottom + 16,
                borderTopWidth: 1,
                borderTopColor: '#ffffff15',
              }}
            >
              <View style={{
                flexDirection: 'row',
                alignItems: 'flex-end',
                backgroundColor: '#ffffff15',
                borderRadius: 24,
                paddingHorizontal: 16,
                paddingVertical: 8,
                borderWidth: 1,
                borderColor: '#ffffff20',
              }}>
                <TextInput
                  style={{
                    flex: 1,
                    color: 'white',
                    fontSize: 16,
                    paddingVertical: 8,
                    maxHeight: 100,
                  }}
                  placeholder="Ask me anything..."
                  placeholderTextColor="#ffffff50"
                  value={inputValue}
                  onChangeText={setInputValue}
                  multiline
                  editable={!isLoading}
                />
                
                <TouchableOpacity
                  onPress={handleSubmit}
                  disabled={!inputValue.trim() || isLoading}
                  style={{
                    backgroundColor: inputValue.trim() && !isLoading ? '#9333EA' : '#ffffff30',
                    borderRadius: 20,
                    width: 40,
                    height: 40,
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginLeft: 8,
                  }}
                >
                  <Send size={20} color="white" />
                </TouchableOpacity>
              </View>
              
              <Text style={{
                color: '#ffffff40',
                fontSize: 11,
                textAlign: 'center',
                marginTop: 8,
              }}>
                AI responses may contain errors. Always verify important information.
              </Text>
            </KeyboardAvoidingView>
          </>
        )}
      </Animated.View>
    </Animated.View>
  );
}