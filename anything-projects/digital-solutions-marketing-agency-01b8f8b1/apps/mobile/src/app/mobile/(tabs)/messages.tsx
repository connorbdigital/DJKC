// @ts-nocheck
import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  Search, 
  Plus,
  MessageCircle,
  Clock,
  Send
} from 'lucide-react-native';
import useUser from '@/utils/auth/useUser';
import { useAuth } from '@/utils/auth/useAuth';

export default function MessagesScreen() {
  const insets = useSafeAreaInsets();
  const { data: user, loading: userLoading } = useUser();
  const { signIn, isAuthenticated, isReady } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');

  // Sample messages data
  const conversations = [
    {
      id: 1,
      projectName: 'EcommercePlus Project',
      lastMessage: 'The latest designs have been uploaded for review',
      lastSender: 'Sarah Johnson',
      timestamp: '2 hours ago',
      unreadCount: 2,
      avatar: '👩‍💼'
    },
    {
      id: 2,
      projectName: 'Mobile App Development',
      lastMessage: 'Testing phase is complete, ready for deployment',
      lastSender: 'Mike Chen',
      timestamp: '1 day ago',
      unreadCount: 0,
      avatar: '👨‍💻'
    },
    {
      id: 3,
      projectName: 'Website Redesign',
      lastMessage: 'Can we schedule a call for tomorrow?',
      lastSender: 'You',
      timestamp: '3 days ago',
      unreadCount: 0,
      avatar: '🎨'
    }
  ];

  if (isReady && !isAuthenticated) {
    return (
      <View style={{ 
        flex: 1, 
        backgroundColor: '#0f0f25', 
        paddingTop: insets.top,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20
      }}>
        <StatusBar style="light" />
        <MessageCircle size={80} color="#9333EA" />
        <Text style={{ 
          fontSize: 24, 
          fontWeight: 'bold', 
          color: 'white',
          textAlign: 'center',
          marginTop: 20,
          marginBottom: 10
        }}>
          Messages
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: '#ffffff80',
          textAlign: 'center',
          marginBottom: 30
        }}>
          Stay connected with your project team
        </Text>
        <TouchableOpacity
          onPress={() => signIn()}
          style={{
            backgroundColor: '#9333EA',
            paddingVertical: 16,
            paddingHorizontal: 32,
            borderRadius: 12,
            alignItems: 'center'
          }}
        >
          <Text style={{ color: 'white', fontSize: 18, fontWeight: '600' }}>
            Sign In to View Messages
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={{ flex: 1, backgroundColor: '#0f0f25' }}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={{ 
        paddingTop: insets.top + 20,
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: '#1a1a3e'
      }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <View>
            <Text style={{ 
              fontSize: 28, 
              fontWeight: 'bold', 
              color: 'white',
              marginBottom: 8
            }}>
              Messages
            </Text>
            <Text style={{ 
              fontSize: 16, 
              color: '#ffffff80' 
            }}>
              Stay connected with your team
            </Text>
          </View>
          
          <TouchableOpacity
            style={{
              width: 48,
              height: 48,
              backgroundColor: '#9333EA',
              borderRadius: 24,
              justifyContent: 'center',
              alignItems: 'center'
            }}
          >
            <Plus size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Search */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
        <View style={{
          backgroundColor: '#ffffff10',
          borderRadius: 12,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          borderWidth: 1,
          borderColor: '#ffffff20'
        }}>
          <Search size={20} color="#ffffff60" />
          <TextInput
            style={{
              flex: 1,
              color: 'white',
              fontSize: 16,
              paddingVertical: 12,
              paddingLeft: 12
            }}
            placeholder="Search conversations..."
            placeholderTextColor="#ffffff60"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>
      </View>

      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Conversations List */}
        <View style={{ paddingHorizontal: 20 }}>
          {conversations.map((conversation) => (
            <TouchableOpacity
              key={conversation.id}
              style={{
                backgroundColor: '#ffffff10',
                borderRadius: 16,
                padding: 16,
                marginBottom: 12,
                borderWidth: 1,
                borderColor: '#ffffff20',
                flexDirection: 'row',
                alignItems: 'center'
              }}
            >
              {/* Avatar */}
              <View style={{
                width: 56,
                height: 56,
                backgroundColor: '#9333EA20',
                borderRadius: 28,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 16
              }}>
                <Text style={{ fontSize: 24 }}>{conversation.avatar}</Text>
              </View>

              {/* Message Content */}
              <View style={{ flex: 1 }}>
                <View style={{ 
                  flexDirection: 'row', 
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 4
                }}>
                  <Text style={{ 
                    fontSize: 16, 
                    fontWeight: '600', 
                    color: 'white'
                  }}>
                    {conversation.projectName}
                  </Text>
                  
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Clock size={12} color="#ffffff60" />
                    <Text style={{ 
                      color: '#ffffff60', 
                      fontSize: 12,
                      marginLeft: 4
                    }}>
                      {conversation.timestamp}
                    </Text>
                  </View>
                </View>
                
                <Text style={{ 
                  color: '#ffffff80', 
                  fontSize: 14,
                  marginBottom: 4
                }} numberOfLines={1}>
                  {conversation.lastMessage}
                </Text>
                
                <Text style={{ 
                  color: '#9333EA', 
                  fontSize: 12,
                  fontWeight: '500'
                }}>
                  {conversation.lastSender}
                </Text>
              </View>

              {/* Unread Badge */}
              {conversation.unreadCount > 0 && (
                <View style={{
                  backgroundColor: '#EF4444',
                  borderRadius: 12,
                  minWidth: 24,
                  height: 24,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginLeft: 8
                }}>
                  <Text style={{ 
                    color: 'white', 
                    fontSize: 12,
                    fontWeight: '600'
                  }}>
                    {conversation.unreadCount}
                  </Text>
                </View>
              )}
            </TouchableOpacity>
          ))}

          {/* Empty State */}
          {conversations.length === 0 && (
            <View style={{
              backgroundColor: '#ffffff10',
              borderRadius: 16,
              padding: 32,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#ffffff20',
              marginTop: 40
            }}>
              <MessageCircle size={48} color="#ffffff40" />
              <Text style={{ 
                color: '#ffffff80', 
                fontSize: 16,
                fontWeight: '500',
                marginTop: 16,
                marginBottom: 8,
                textAlign: 'center'
              }}>
                No conversations yet
              </Text>
              <Text style={{ 
                color: '#ffffff60', 
                fontSize: 14,
                textAlign: 'center'
              }}>
                Your project conversations will appear here
              </Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}