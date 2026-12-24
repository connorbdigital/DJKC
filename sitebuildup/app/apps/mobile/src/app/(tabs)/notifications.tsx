// @ts-nocheck
import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { 
  Bell, 
  Settings, 
  CheckCircle,
  FileText,
  MessageSquare,
  Users,
  Calendar,
  AlertCircle
} from 'lucide-react-native';
import { useAuth } from '@/utils/auth/useAuth';

export default function NotificationsScreen() {
  const insets = useSafeAreaInsets();
  const { signIn, isAuthenticated, isReady } = useAuth();
  const [filter, setFilter] = useState('all');

  // Sample notifications data
  const notifications = [
    {
      id: 1,
      type: 'file',
      title: 'New files uploaded',
      message: 'Sarah uploaded 3 design files to EcommercePlus Project',
      timestamp: '2 hours ago',
      read: false,
      icon: FileText,
      color: '#9333EA'
    },
    {
      id: 2,
      type: 'message', 
      title: 'New message',
      message: 'Mike Chen: "The testing phase is now complete"',
      timestamp: '5 hours ago',
      read: false,
      icon: MessageSquare,
      color: '#4F46E5'
    },
    {
      id: 3,
      type: 'project',
      title: 'Project milestone reached',
      message: 'Website Redesign project has reached 75% completion',
      timestamp: '1 day ago',
      read: true,
      icon: CheckCircle,
      color: '#10B981'
    },
    {
      id: 4,
      type: 'team',
      title: 'Team update',
      message: 'You were added to the Mobile App Development team',
      timestamp: '2 days ago',
      read: true,
      icon: Users,
      color: '#F59E0B'
    },
    {
      id: 5,
      type: 'deadline',
      title: 'Upcoming deadline',
      message: 'EcommercePlus Project review is due in 3 days',
      timestamp: '3 days ago',
      read: true,
      icon: Calendar,
      color: '#EF4444'
    }
  ];

  const unreadCount = notifications.filter(n => !n.read).length;

  const filteredNotifications = notifications.filter(notification => {
    if (filter === 'all') return true;
    if (filter === 'unread') return !notification.read;
    return notification.type === filter;
  });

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
        <Bell size={80} color="#9333EA" />
        <Text style={{ 
          fontSize: 24, 
          fontWeight: 'bold', 
          color: 'white',
          textAlign: 'center',
          marginTop: 20,
          marginBottom: 10
        }}>
          Notifications
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: '#ffffff80',
          textAlign: 'center',
          marginBottom: 30
        }}>
          Stay updated on your projects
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
            Sign In to View Notifications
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
              Notifications
            </Text>
            <Text style={{ 
              fontSize: 16, 
              color: '#ffffff80' 
            }}>
              {unreadCount > 0 ? `${unreadCount} unread` : 'All caught up!'}
            </Text>
          </View>
          
          <TouchableOpacity
            style={{
              width: 48,
              height: 48,
              backgroundColor: '#ffffff10',
              borderRadius: 24,
              justifyContent: 'center',
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#ffffff20'
            }}
          >
            <Settings size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      {/* Filter Tabs */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[
              { key: 'all', label: 'All' },
              { key: 'unread', label: 'Unread' },
              { key: 'file', label: 'Files' },
              { key: 'message', label: 'Messages' },
              { key: 'project', label: 'Projects' }
            ].map((filterOption) => (
              <TouchableOpacity
                key={filterOption.key}
                onPress={() => setFilter(filterOption.key)}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: filter === filterOption.key ? '#9333EA' : '#ffffff10',
                  borderWidth: 1,
                  borderColor: filter === filterOption.key ? '#9333EA' : '#ffffff20'
                }}
              >
                <Text style={{
                  color: filter === filterOption.key ? 'white' : '#ffffff80',
                  fontSize: 14,
                  fontWeight: '500'
                }}>
                  {filterOption.label}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </ScrollView>
      </View>

      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Notifications List */}
        <View style={{ paddingHorizontal: 20 }}>
          {filteredNotifications.map((notification) => {
            const IconComponent = notification.icon;
            return (
              <TouchableOpacity
                key={notification.id}
                style={{
                  backgroundColor: notification.read ? '#ffffff08' : '#ffffff15',
                  borderRadius: 16,
                  padding: 16,
                  marginBottom: 12,
                  borderWidth: 1,
                  borderColor: notification.read ? '#ffffff10' : '#9333EA30',
                  flexDirection: 'row',
                  alignItems: 'flex-start'
                }}
              >
                {/* Icon */}
                <View style={{
                  width: 40,
                  height: 40,
                  backgroundColor: notification.color + '20',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                  marginRight: 12,
                  marginTop: 2
                }}>
                  <IconComponent size={20} color={notification.color} />
                </View>

                {/* Content */}
                <View style={{ flex: 1 }}>
                  <View style={{ 
                    flexDirection: 'row', 
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: 6
                  }}>
                    <Text style={{ 
                      fontSize: 16, 
                      fontWeight: '600', 
                      color: 'white',
                      flex: 1,
                      marginRight: 8
                    }}>
                      {notification.title}
                    </Text>
                    
                    <Text style={{ 
                      color: '#ffffff60', 
                      fontSize: 12
                    }}>
                      {notification.timestamp}
                    </Text>
                  </View>
                  
                  <Text style={{ 
                    color: '#ffffff80', 
                    fontSize: 14,
                    lineHeight: 20
                  }}>
                    {notification.message}
                  </Text>
                </View>

                {/* Unread Indicator */}
                {!notification.read && (
                  <View style={{
                    width: 8,
                    height: 8,
                    backgroundColor: '#9333EA',
                    borderRadius: 4,
                    marginLeft: 8,
                    marginTop: 12
                  }} />
                )}
              </TouchableOpacity>
            );
          })}

          {/* Empty State */}
          {filteredNotifications.length === 0 && (
            <View style={{
              backgroundColor: '#ffffff10',
              borderRadius: 16,
              padding: 32,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#ffffff20',
              marginTop: 40
            }}>
              <Bell size={48} color="#ffffff40" />
              <Text style={{ 
                color: '#ffffff80', 
                fontSize: 16,
                fontWeight: '500',
                marginTop: 16,
                marginBottom: 8,
                textAlign: 'center'
              }}>
                {filter === 'unread' ? 'No unread notifications' : 'No notifications'}
              </Text>
              <Text style={{ 
                color: '#ffffff60', 
                fontSize: 14,
                textAlign: 'center'
              }}>
                {filter === 'unread' 
                  ? "You're all caught up!" 
                  : 'Your notifications will appear here'
                }
              </Text>
            </View>
          )}
        </View>

        {/* Quick Actions */}
        {unreadCount > 0 && (
          <View style={{ paddingHorizontal: 20, marginTop: 20 }}>
            <TouchableOpacity
              style={{
                backgroundColor: '#9333EA',
                borderRadius: 12,
                padding: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              <CheckCircle size={20} color="white" style={{ marginRight: 8 }} />
              <Text style={{ 
                color: 'white', 
                fontSize: 16,
                fontWeight: '600'
              }}>
                Mark All as Read
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}