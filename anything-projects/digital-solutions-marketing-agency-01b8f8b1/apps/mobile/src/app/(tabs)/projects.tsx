// @ts-nocheck
import { useState, useCallback } from 'react';
import { View, Text, ScrollView, RefreshControl, TouchableOpacity, Alert, TextInput } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { 
  Search, 
  Filter, 
  Calendar, 
  Users, 
  Briefcase,
  CheckCircle,
  Clock,
  AlertCircle,
  FileText,
  MessageSquare,
  Plus
} from 'lucide-react-native';
import useUser from '@/utils/auth/useUser';
import { useAuth } from '@/utils/auth/useAuth';

export default function ProjectsScreen() {
  const insets = useSafeAreaInsets();
  const { data: user, loading: userLoading } = useUser();
  const { signIn, isAuthenticated, isReady } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  // Fetch projects data
  const { data: projectsData, isLoading, refetch } = useQuery({
    queryKey: ['client-projects'],
    queryFn: async () => {
      const response = await fetch('/api/client-portal/projects');
      if (!response.ok) {
        throw new Error('Failed to fetch projects');
      }
      return response.json();
    },
    enabled: isAuthenticated,
  });

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  }, [refetch]);

  // Show auth prompt if not authenticated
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
            Sign In to View Projects
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (userLoading || isLoading) {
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
          Loading projects...
        </Text>
      </View>
    );
  }

  const projects = projectsData?.projects || [];
  
  // Filter projects based on search and status
  const filteredProjects = projects.filter(project => {
    const matchesSearch = !searchTerm || 
      project.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (project.description && project.description.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = filterStatus === 'all' || project.status === filterStatus;
    
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'active':
        return <Clock size={16} color="#F59E0B" />;
      case 'completed':
        return <CheckCircle size={16} color="#10B981" />;
      case 'planning':
        return <AlertCircle size={16} color="#6366F1" />;
      default:
        return <Clock size={16} color="#6B7280" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return '#F59E0B';
      case 'completed':
        return '#10B981';
      case 'planning':
        return '#6366F1';
      default:
        return '#6B7280';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString();
  };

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
        <Text style={{ 
          fontSize: 28, 
          fontWeight: 'bold', 
          color: 'white',
          marginBottom: 8
        }}>
          My Projects
        </Text>
        <Text style={{ 
          fontSize: 16, 
          color: '#ffffff80' 
        }}>
          Track progress and view project details
        </Text>
      </View>

      {/* Search and Filter */}
      <View style={{ paddingHorizontal: 20, paddingVertical: 16 }}>
        {/* Search Bar */}
        <View style={{
          backgroundColor: '#ffffff10',
          borderRadius: 12,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 16,
          marginBottom: 16,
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
            placeholder="Search projects..."
            placeholderTextColor="#ffffff60"
            value={searchTerm}
            onChangeText={setSearchTerm}
          />
        </View>

        {/* Filter Tabs */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {[
              { key: 'all', label: 'All Projects' },
              { key: 'active', label: 'Active' },
              { key: 'completed', label: 'Completed' },
              { key: 'planning', label: 'Planning' }
            ].map((filter) => (
              <TouchableOpacity
                key={filter.key}
                onPress={() => setFilterStatus(filter.key)}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  backgroundColor: filterStatus === filter.key ? '#9333EA' : '#ffffff10',
                  borderWidth: 1,
                  borderColor: filterStatus === filter.key ? '#9333EA' : '#ffffff20'
                }}
              >
                <Text style={{
                  color: filterStatus === filter.key ? 'white' : '#ffffff80',
                  fontSize: 14,
                  fontWeight: '500'
                }}>
                  {filter.label}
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
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#9333EA"
            colors={['#9333EA']}
          />
        }
      >
        {/* Projects List */}
        <View style={{ paddingHorizontal: 20 }}>
          {filteredProjects.length === 0 ? (
            <View style={{
              backgroundColor: '#ffffff10',
              borderRadius: 16,
              padding: 24,
              alignItems: 'center',
              borderWidth: 1,
              borderColor: '#ffffff20',
              marginTop: 20
            }}>
              <Briefcase size={48} color="#ffffff40" />
              <Text style={{ 
                color: '#ffffff80', 
                fontSize: 16,
                fontWeight: '500',
                marginTop: 16,
                marginBottom: 8,
                textAlign: 'center'
              }}>
                {searchTerm || filterStatus !== 'all' ? 'No matching projects' : 'No projects yet'}
              </Text>
              <Text style={{ 
                color: '#ffffff60', 
                fontSize: 14,
                textAlign: 'center'
              }}>
                {searchTerm || filterStatus !== 'all' 
                  ? 'Try adjusting your search or filter'
                  : 'Your projects will appear here once they\'re created'
                }
              </Text>
            </View>
          ) : (
            filteredProjects.map((project) => (
              <TouchableOpacity
                key={project.id}
                style={{
                  backgroundColor: '#ffffff10',
                  borderRadius: 16,
                  padding: 20,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: '#ffffff20'
                }}
                onPress={() => {
                  Alert.alert('Project Details', `View details for ${project.name}`);
                }}
              >
                {/* Project Header */}
                <View style={{ 
                  flexDirection: 'row', 
                  justifyContent: 'space-between',
                  alignItems: 'flex-start',
                  marginBottom: 12
                }}>
                  <View style={{ flex: 1, marginRight: 12 }}>
                    <Text style={{ 
                      fontSize: 18, 
                      fontWeight: '600', 
                      color: 'white',
                      marginBottom: 4
                    }}>
                      {project.name}
                    </Text>
                    {project.description && (
                      <Text style={{ 
                        color: '#ffffff80', 
                        fontSize: 14,
                        lineHeight: 20
                      }}>
                        {project.description}
                      </Text>
                    )}
                  </View>
                  
                  {/* Status Badge */}
                  <View style={{
                    backgroundColor: getStatusColor(project.status) + '20',
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 8,
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 4
                  }}>
                    {getStatusIcon(project.status)}
                    <Text style={{ 
                      color: getStatusColor(project.status), 
                      fontSize: 12,
                      fontWeight: '500',
                      textTransform: 'capitalize'
                    }}>
                      {project.status}
                    </Text>
                  </View>
                </View>

                {/* Project Details */}
                <View style={{ 
                  flexDirection: 'row', 
                  justifyContent: 'space-between',
                  marginBottom: 16
                }}>
                  <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                      <Calendar size={16} color="#9333EA" />
                      <Text style={{ 
                        color: '#ffffff60', 
                        fontSize: 12,
                        marginLeft: 6
                      }}>
                        Created: {formatDate(project.created_at)}
                      </Text>
                    </View>
                    
                    {project.end_date && (
                      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Clock size={16} color="#F59E0B" />
                        <Text style={{ 
                          color: '#ffffff60', 
                          fontSize: 12,
                          marginLeft: 6
                        }}>
                          Due: {formatDate(project.end_date)}
                        </Text>
                      </View>
                    )}
                  </View>

                  <View style={{ alignItems: 'flex-end' }}>
                    {project.budget && (
                      <Text style={{ 
                        color: '#10B981', 
                        fontSize: 14,
                        fontWeight: '600',
                        marginBottom: 4
                      }}>
                        £{project.budget}
                      </Text>
                    )}
                    
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                      <Users size={14} color="#9333EA" />
                      <Text style={{ 
                        color: '#ffffff60', 
                        fontSize: 12,
                        marginLeft: 4
                      }}>
                        Team Project
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Quick Actions */}
                <View style={{ 
                  flexDirection: 'row',
                  gap: 8,
                  paddingTop: 12,
                  borderTopWidth: 1,
                  borderTopColor: '#ffffff20'
                }}>
                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor: '#9333EA20',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 10,
                      borderRadius: 8
                    }}
                    onPress={() => Alert.alert('Files', `View files for ${project.name}`)}
                  >
                    <FileText size={16} color="#9333EA" />
                    <Text style={{ 
                      color: '#9333EA', 
                      fontSize: 12,
                      fontWeight: '500',
                      marginLeft: 6
                    }}>
                      Files
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={{
                      flex: 1,
                      backgroundColor: '#4F46E520',
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: 10,
                      borderRadius: 8
                    }}
                    onPress={() => Alert.alert('Messages', `View messages for ${project.name}`)}
                  >
                    <MessageSquare size={16} color="#4F46E5" />
                    <Text style={{ 
                      color: '#4F46E5', 
                      fontSize: 12,
                      fontWeight: '500',
                      marginLeft: 6
                    }}>
                      Chat
                    </Text>
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            ))
          )}
        </View>
      </ScrollView>
    </View>
  );
}