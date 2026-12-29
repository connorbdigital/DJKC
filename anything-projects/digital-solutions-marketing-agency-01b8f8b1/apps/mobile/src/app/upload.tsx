// @ts-nocheck
import { useState, useCallback } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Dimensions } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { useQuery } from '@tanstack/react-query';
import { 
  Camera, 
  Upload, 
  FileText, 
  Image as ImageIcon,
  Video,
  Music,
  Archive,
  X,
  Check,
  ArrowLeft,
  Plus,
  Folder
} from 'lucide-react-native';
import useUpload from '@/utils/useUpload';
import { useAuth } from '@/utils/auth/useAuth';
import { router } from 'expo-router';

const { width } = Dimensions.get('window');

export default function UploadScreen() {
  const insets = useSafeAreaInsets();
  const { isAuthenticated } = useAuth();
  const [upload, { loading: uploading }] = useUpload();
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [projectId, setProjectId] = useState(null);

  // Fetch user's projects for selection
  const { data: projectsData } = useQuery({
    queryKey: ['client-projects'],
    queryFn: async () => {
      const response = await fetch('/api/client-portal/projects');
      if (!response.ok) throw new Error('Failed to fetch projects');
      return response.json();
    },
    enabled: isAuthenticated,
  });

  const projects = projectsData?.projects || [];

  const pickImageFromLibrary = useCallback(async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsMultipleSelection: true,
        allowsEditing: false,
        quality: 0.8,
      });

      if (!result.canceled) {
        const newFiles = result.assets.map(asset => ({
          id: Date.now() + Math.random(),
          uri: asset.uri,
          type: 'image',
          name: asset.fileName || `image_${Date.now()}.jpg`,
          size: asset.fileSize || 0,
          mimeType: asset.mimeType || 'image/jpeg'
        }));
        setSelectedFiles(prev => [...prev, ...newFiles]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick images from library');
    }
  }, []);

  const takePhoto = useCallback(async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need camera permission to take photos');
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        quality: 0.8,
      });

      if (!result.canceled) {
        const asset = result.assets[0];
        const newFile = {
          id: Date.now() + Math.random(),
          uri: asset.uri,
          type: 'image',
          name: asset.fileName || `photo_${Date.now()}.jpg`,
          size: asset.fileSize || 0,
          mimeType: asset.mimeType || 'image/jpeg'
        };
        setSelectedFiles(prev => [...prev, newFile]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to take photo');
    }
  }, []);

  const pickDocument = useCallback(async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        multiple: true,
        type: '*/*',
      });

      if (!result.canceled) {
        const newFiles = result.assets.map(asset => ({
          id: Date.now() + Math.random(),
          uri: asset.uri,
          type: getFileType(asset.mimeType || asset.name),
          name: asset.name,
          size: asset.size || 0,
          mimeType: asset.mimeType || 'application/octet-stream'
        }));
        setSelectedFiles(prev => [...prev, ...newFiles]);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick documents');
    }
  }, []);

  const getFileType = (mimeType) => {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (mimeType.includes('pdf') || mimeType.includes('document') || mimeType.includes('text')) return 'document';
    return 'file';
  };

  const getFileIcon = (type) => {
    switch (type) {
      case 'image': return <ImageIcon size={24} color="#9333EA" />;
      case 'video': return <Video size={24} color="#F59E0B" />;
      case 'audio': return <Music size={24} color="#10B981" />;
      case 'document': return <FileText size={24} color="#6366F1" />;
      default: return <Archive size={24} color="#6B7280" />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const removeFile = (fileId) => {
    setSelectedFiles(prev => prev.filter(file => file.id !== fileId));
  };

  const uploadFiles = useCallback(async () => {
    if (selectedFiles.length === 0) {
      Alert.alert('No Files', 'Please select files to upload');
      return;
    }

    try {
      const uploadPromises = selectedFiles.map(async (file) => {
        const { url, error } = await upload({ 
          reactNativeAsset: {
            uri: file.uri,
            name: file.name,
            type: file.mimeType
          }
        });
        
        if (error) throw new Error(error);
        
        // Save file record to database
        const saveResponse = await fetch('/api/files', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            original_name: file.name,
            stored_name: file.name,
            file_url: url,
            file_size: file.size,
            mime_type: file.mimeType,
            file_type: file.type,
            project_id: projectId,
            description: `Uploaded from mobile app`
          })
        });

        if (!saveResponse.ok) {
          throw new Error('Failed to save file record');
        }

        return { success: true, fileName: file.name };
      });

      await Promise.all(uploadPromises);
      
      Alert.alert(
        'Upload Complete', 
        `Successfully uploaded ${selectedFiles.length} file(s)`,
        [
          {
            text: 'OK',
            onPress: () => {
              setSelectedFiles([]);
              setProjectId(null);
              router.back();
            }
          }
        ]
      );
    } catch (error) {
      Alert.alert('Upload Failed', error.message || 'Failed to upload files');
    }
  }, [selectedFiles, projectId, upload]);

  return (
    <View style={{ flex: 1, backgroundColor: '#0f0f25' }}>
      <StatusBar style="light" />
      
      {/* Header */}
      <View style={{ 
        paddingTop: insets.top + 20,
        paddingHorizontal: 20,
        paddingBottom: 20,
        backgroundColor: '#1a1a3e',
        flexDirection: 'row',
        alignItems: 'center'
      }}>
        <TouchableOpacity 
          onPress={() => router.back()}
          style={{ marginRight: 16 }}
        >
          <ArrowLeft size={24} color="white" />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={{ 
            fontSize: 24, 
            fontWeight: 'bold', 
            color: 'white'
          }}>
            Upload Files
          </Text>
          <Text style={{ 
            fontSize: 14, 
            color: '#ffffff80' 
          }}>
            Share files with your project team
          </Text>
        </View>
      </View>

      <ScrollView 
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Upload Options */}
        <View style={{ paddingHorizontal: 20, paddingVertical: 20 }}>
          <Text style={{ 
            fontSize: 18, 
            fontWeight: '600', 
            color: 'white',
            marginBottom: 16
          }}>
            Choose Upload Method
          </Text>

          <View style={{ gap: 12 }}>
            {/* Camera */}
            <TouchableOpacity
              onPress={takePhoto}
              style={{
                backgroundColor: '#ffffff10',
                borderRadius: 16,
                padding: 20,
                flexDirection: 'row',
                alignItems: 'center',
                borderWidth: 1,
                borderColor: '#ffffff20'
              }}
            >
              <View style={{
                width: 48,
                height: 48,
                backgroundColor: '#9333EA20',
                borderRadius: 12,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 16
              }}>
                <Camera size={24} color="#9333EA" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ 
                  fontSize: 16, 
                  fontWeight: '600', 
                  color: 'white',
                  marginBottom: 4
                }}>
                  Take Photo
                </Text>
                <Text style={{ 
                  fontSize: 14, 
                  color: '#ffffff80' 
                }}>
                  Capture images with your camera
                </Text>
              </View>
            </TouchableOpacity>

            {/* Photo Library */}
            <TouchableOpacity
              onPress={pickImageFromLibrary}
              style={{
                backgroundColor: '#ffffff10',
                borderRadius: 16,
                padding: 20,
                flexDirection: 'row',
                alignItems: 'center',
                borderWidth: 1,
                borderColor: '#ffffff20'
              }}
            >
              <View style={{
                width: 48,
                height: 48,
                backgroundColor: '#4F46E520',
                borderRadius: 12,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 16
              }}>
                <ImageIcon size={24} color="#4F46E5" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ 
                  fontSize: 16, 
                  fontWeight: '600', 
                  color: 'white',
                  marginBottom: 4
                }}>
                  Photo Library
                </Text>
                <Text style={{ 
                  fontSize: 14, 
                  color: '#ffffff80' 
                }}>
                  Select images from your gallery
                </Text>
              </View>
            </TouchableOpacity>

            {/* Documents */}
            <TouchableOpacity
              onPress={pickDocument}
              style={{
                backgroundColor: '#ffffff10',
                borderRadius: 16,
                padding: 20,
                flexDirection: 'row',
                alignItems: 'center',
                borderWidth: 1,
                borderColor: '#ffffff20'
              }}
            >
              <View style={{
                width: 48,
                height: 48,
                backgroundColor: '#10B98120',
                borderRadius: 12,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 16
              }}>
                <FileText size={24} color="#10B981" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ 
                  fontSize: 16, 
                  fontWeight: '600', 
                  color: 'white',
                  marginBottom: 4
                }}>
                  Documents & Files
                </Text>
                <Text style={{ 
                  fontSize: 14, 
                  color: '#ffffff80' 
                }}>
                  Upload any file type
                </Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Project Selection */}
        {selectedFiles.length > 0 && (
          <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
            <Text style={{ 
              fontSize: 18, 
              fontWeight: '600', 
              color: 'white',
              marginBottom: 16
            }}>
              Select Project (Optional)
            </Text>

            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <TouchableOpacity
                  onPress={() => setProjectId(null)}
                  style={{
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                    borderRadius: 20,
                    backgroundColor: projectId === null ? '#9333EA' : '#ffffff10',
                    borderWidth: 1,
                    borderColor: projectId === null ? '#9333EA' : '#ffffff20'
                  }}
                >
                  <Text style={{
                    color: projectId === null ? 'white' : '#ffffff80',
                    fontSize: 14,
                    fontWeight: '500'
                  }}>
                    General Files
                  </Text>
                </TouchableOpacity>
                
                {projects.map((project) => (
                  <TouchableOpacity
                    key={project.id}
                    onPress={() => setProjectId(project.id)}
                    style={{
                      paddingHorizontal: 16,
                      paddingVertical: 8,
                      borderRadius: 20,
                      backgroundColor: projectId === project.id ? '#9333EA' : '#ffffff10',
                      borderWidth: 1,
                      borderColor: projectId === project.id ? '#9333EA' : '#ffffff20'
                    }}
                  >
                    <Text style={{
                      color: projectId === project.id ? 'white' : '#ffffff80',
                      fontSize: 14,
                      fontWeight: '500'
                    }}>
                      {project.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>
          </View>
        )}

        {/* Selected Files */}
        {selectedFiles.length > 0 && (
          <View style={{ paddingHorizontal: 20 }}>
            <Text style={{ 
              fontSize: 18, 
              fontWeight: '600', 
              color: 'white',
              marginBottom: 16
            }}>
              Selected Files ({selectedFiles.length})
            </Text>

            {selectedFiles.map((file) => (
              <View
                key={file.id}
                style={{
                  backgroundColor: '#ffffff10',
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 12,
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: '#ffffff20'
                }}
              >
                {file.type === 'image' ? (
                  <Image
                    source={{ uri: file.uri }}
                    style={{
                      width: 48,
                      height: 48,
                      borderRadius: 8,
                      marginRight: 12
                    }}
                    contentFit="cover"
                  />
                ) : (
                  <View style={{
                    width: 48,
                    height: 48,
                    backgroundColor: '#ffffff20',
                    borderRadius: 8,
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginRight: 12
                  }}>
                    {getFileIcon(file.type)}
                  </View>
                )}

                <View style={{ flex: 1 }}>
                  <Text style={{ 
                    color: 'white', 
                    fontSize: 14,
                    fontWeight: '500',
                    marginBottom: 4
                  }}>
                    {file.name}
                  </Text>
                  <Text style={{ 
                    color: '#ffffff60', 
                    fontSize: 12 
                  }}>
                    {formatFileSize(file.size)}
                  </Text>
                </View>

                <TouchableOpacity
                  onPress={() => removeFile(file.id)}
                  style={{
                    width: 32,
                    height: 32,
                    backgroundColor: '#EF444420',
                    borderRadius: 16,
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                >
                  <X size={16} color="#EF4444" />
                </TouchableOpacity>
              </View>
            ))}

            {/* Upload Button */}
            <TouchableOpacity
              onPress={uploadFiles}
              disabled={uploading}
              style={{
                backgroundColor: uploading ? '#9333EA80' : '#9333EA',
                borderRadius: 12,
                padding: 16,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginTop: 8
              }}
            >
              {uploading ? (
                <>
                  <View style={{
                    width: 20,
                    height: 20,
                    borderWidth: 2,
                    borderColor: 'white',
                    borderTopColor: 'transparent',
                    borderRadius: 10,
                    marginRight: 8
                  }} />
                  <Text style={{ 
                    color: 'white', 
                    fontSize: 16,
                    fontWeight: '600'
                  }}>
                    Uploading...
                  </Text>
                </>
              ) : (
                <>
                  <Upload size={20} color="white" style={{ marginRight: 8 }} />
                  <Text style={{ 
                    color: 'white', 
                    fontSize: 16,
                    fontWeight: '600'
                  }}>
                    Upload {selectedFiles.length} File{selectedFiles.length !== 1 ? 's' : ''}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}