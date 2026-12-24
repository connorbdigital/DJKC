// @ts-nocheck
import { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { 
  User, 
  Settings, 
  Bell,
  Shield,
  HelpCircle,
  LogOut,
  Edit,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  ChevronRight
} from 'lucide-react-native';
import useUser from '@/utils/auth/useUser';
import { useAuth } from '@/utils/auth/useAuth';

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { data: user, loading: userLoading } = useUser();
  const { signIn, signOut, isAuthenticated, isReady } = useAuth();

  const profileSections = [
    {
      title: 'Account',
      items: [
        {
          icon: Edit,
          label: 'Edit Profile',
          color: '#9333EA',
          onPress: () => Alert.alert('Edit Profile', 'Profile editing feature coming soon!')
        },
        {
          icon: Bell,
          label: 'Notifications',
          color: '#4F46E5',
          onPress: () => Alert.alert('Notifications', 'Notification settings coming soon!')
        },
        {
          icon: Shield,
          label: 'Privacy & Security',
          color: '#10B981',
          onPress: () => Alert.alert('Privacy', 'Privacy settings coming soon!')
        }
      ]
    },
    {
      title: 'Support',
      items: [
        {
          icon: HelpCircle,
          label: 'Help & Support',
          color: '#F59E0B',
          onPress: () => Alert.alert('Help', 'Contact support at support@example.com')
        },
        {
          icon: Settings,
          label: 'App Settings',
          color: '#6B7280',
          onPress: () => Alert.alert('Settings', 'App settings coming soon!')
        }
      ]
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
        <User size={80} color="#9333EA" />
        <Text style={{ 
          fontSize: 24, 
          fontWeight: 'bold', 
          color: 'white',
          textAlign: 'center',
          marginTop: 20,
          marginBottom: 10
        }}>
          Your Profile
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: '#ffffff80',
          textAlign: 'center',
          marginBottom: 30
        }}>
          Manage your account and preferences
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
            Sign In to View Profile
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (userLoading) {
    return (
      <View style={{ 
        flex: 1, 
        backgroundColor: '#0f0f25', 
        paddingTop: insets.top,
        justifyContent: 'center',
        alignItems: 'center'
      }}>
        <StatusBar style="light" />
        <View style={{
          width: 40,
          height: 40,
          borderWidth: 3,
          borderColor: '#9333EA',
          borderTopColor: 'transparent',
          borderRadius: 20,
        }} />
        <Text style={{ color: '#ffffff80', marginTop: 20, fontSize: 16 }}>
          Loading profile...
        </Text>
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
        paddingBottom: 30,
        backgroundColor: '#1a1a3e'
      }}>
        <Text style={{ 
          fontSize: 28, 
          fontWeight: 'bold', 
          color: 'white',
          marginBottom: 20
        }}>
          Profile
        </Text>

        {/* User Info Card */}
        <View style={{
          backgroundColor: '#ffffff10',
          borderRadius: 20,
          padding: 20,
          borderWidth: 1,
          borderColor: '#ffffff20'
        }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            {/* Avatar */}
            <View style={{
              width: 80,
              height: 80,
              backgroundColor: '#9333EA',
              borderRadius: 40,
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 16
            }}>
              {user?.image ? (
                <Image
                  source={{ uri: user.image }}
                  style={{
                    width: 80,
                    height: 80,
                    borderRadius: 40
                  }}
                  contentFit="cover"
                />
              ) : (
                <Text style={{ 
                  fontSize: 32, 
                  fontWeight: 'bold', 
                  color: 'white' 
                }}>
                  {user?.name?.charAt(0) || 'U'}
                </Text>
              )}
            </View>

            {/* User Details */}
            <View style={{ flex: 1 }}>
              <Text style={{ 
                fontSize: 22, 
                fontWeight: 'bold', 
                color: 'white',
                marginBottom: 6
              }}>
                {user?.name || 'User'}
              </Text>
              
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                <Mail size={14} color="#9333EA" />
                <Text style={{ 
                  color: '#ffffff80', 
                  fontSize: 14,
                  marginLeft: 6
                }}>
                  {user?.email || 'email@example.com'}
                </Text>
              </View>
              
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Calendar size={14} color="#9333EA" />
                <Text style={{ 
                  color: '#ffffff80', 
                  fontSize: 14,
                  marginLeft: 6
                }}>
                  Member since 2024
                </Text>
              </View>
            </View>
          </View>
        </View>
      </View>

      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Profile Sections */}
        <View style={{ paddingHorizontal: 20, paddingTop: 20 }}>
          {profileSections.map((section, sectionIndex) => (
            <View key={sectionIndex} style={{ marginBottom: 24 }}>
              <Text style={{ 
                fontSize: 18, 
                fontWeight: '600', 
                color: 'white',
                marginBottom: 16,
                marginLeft: 4
              }}>
                {section.title}
              </Text>
              
              <View style={{
                backgroundColor: '#ffffff10',
                borderRadius: 16,
                borderWidth: 1,
                borderColor: '#ffffff20',
                overflow: 'hidden'
              }}>
                {section.items.map((item, itemIndex) => {
                  const IconComponent = item.icon;
                  return (
                    <TouchableOpacity
                      key={itemIndex}
                      onPress={item.onPress}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        padding: 16,
                        borderBottomWidth: itemIndex < section.items.length - 1 ? 1 : 0,
                        borderBottomColor: '#ffffff10'
                      }}
                    >
                      <View style={{
                        width: 40,
                        height: 40,
                        backgroundColor: item.color + '20',
                        borderRadius: 20,
                        justifyContent: 'center',
                        alignItems: 'center',
                        marginRight: 16
                      }}>
                        <IconComponent size={20} color={item.color} />
                      </View>
                      
                      <Text style={{ 
                        flex: 1,
                        fontSize: 16, 
                        fontWeight: '500', 
                        color: 'white'
                      }}>
                        {item.label}
                      </Text>
                      
                      <ChevronRight size={20} color="#ffffff40" />
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>
          ))}

          {/* Quick Stats */}
          <View style={{ marginBottom: 24 }}>
            <Text style={{ 
              fontSize: 18, 
              fontWeight: '600', 
              color: 'white',
              marginBottom: 16,
              marginLeft: 4
            }}>
              Quick Stats
            </Text>
            
            <View style={{ 
              flexDirection: 'row',
              gap: 12
            }}>
              <View style={{
                flex: 1,
                backgroundColor: '#ffffff10',
                borderRadius: 16,
                padding: 16,
                borderWidth: 1,
                borderColor: '#ffffff20',
                alignItems: 'center'
              }}>
                <Briefcase size={24} color="#9333EA" />
                <Text style={{ 
                  color: 'white', 
                  fontSize: 20,
                  fontWeight: 'bold',
                  marginTop: 8
                }}>
                  3
                </Text>
                <Text style={{ 
                  color: '#ffffff80', 
                  fontSize: 12,
                  textAlign: 'center'
                }}>
                  Active Projects
                </Text>
              </View>

              <View style={{
                flex: 1,
                backgroundColor: '#ffffff10',
                borderRadius: 16,
                padding: 16,
                borderWidth: 1,
                borderColor: '#ffffff20',
                alignItems: 'center'
              }}>
                <Calendar size={24} color="#10B981" />
                <Text style={{ 
                  color: 'white', 
                  fontSize: 20,
                  fontWeight: 'bold',
                  marginTop: 8
                }}>
                  12
                </Text>
                <Text style={{ 
                  color: '#ffffff80', 
                  fontSize: 12,
                  textAlign: 'center'
                }}>
                  Months Active
                </Text>
              </View>
            </View>
          </View>

          {/* Sign Out Button */}
          <TouchableOpacity
            onPress={() => {
              Alert.alert(
                'Sign Out',
                'Are you sure you want to sign out?',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { 
                    text: 'Sign Out', 
                    style: 'destructive',
                    onPress: () => signOut()
                  }
                ]
              );
            }}
            style={{
              backgroundColor: '#EF444420',
              borderRadius: 16,
              padding: 16,
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'center',
              borderWidth: 1,
              borderColor: '#EF444430'
            }}
          >
            <LogOut size={20} color="#EF4444" />
            <Text style={{ 
              color: '#EF4444', 
              fontSize: 16,
              fontWeight: '600',
              marginLeft: 8
            }}>
              Sign Out
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}