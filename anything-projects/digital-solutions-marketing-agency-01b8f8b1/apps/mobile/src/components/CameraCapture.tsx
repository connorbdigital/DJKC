// @ts-nocheck
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Alert,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';
import { 
  Camera, 
  FlipHorizontal, 
  X, 
  Check,
  RotateCcw,
  Image as ImageIcon,
  Zap,
  ZapOff
} from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../utils/theme';
import { useAnalytics } from '../utils/analytics';
import { Image } from 'expo-image';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export default function CameraCapture({ 
  visible, 
  onClose, 
  onCapture,
  allowEditing = true,
  quality = 0.8,
  aspect = [4, 3]
}) {
  const { theme } = useTheme();
  const { trackAction } = useAnalytics();
  
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState('back');
  const [flash, setFlash] = useState('off');
  const [capturedImage, setCapturedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  
  const cameraRef = useRef(null);

  useEffect(() => {
    if (visible && !permission?.granted) {
      requestPermission();
    }
  }, [visible, permission]);

  const takePicture = async () => {
    if (!cameraRef.current) return;

    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      setIsProcessing(true);
      
      const photo = await cameraRef.current.takePictureAsync({
        quality,
        base64: false,
        exif: false,
      });

      trackAction('take_photo', 'camera', { facing, flash });
      setCapturedImage(photo);
    } catch (error) {
      console.error('Failed to take picture:', error);
      Alert.alert('Error', 'Failed to take picture');
    } finally {
      setIsProcessing(false);
    }
  };

  const pickFromGallery = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality,
      });

      if (!result.canceled && result.assets[0]) {
        trackAction('pick_from_gallery', 'camera');
        setCapturedImage(result.assets[0]);
      }
    } catch (error) {
      console.error('Failed to pick image:', error);
      Alert.alert('Error', 'Failed to access gallery');
    }
  };

  const retakePhoto = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCapturedImage(null);
    trackAction('retake_photo', 'camera');
  };

  const editImage = async () => {
    if (!capturedImage) return;

    try {
      setIsProcessing(true);
      trackAction('edit_image', 'camera');

      const editedImage = await ImageManipulator.manipulateAsync(
        capturedImage.uri,
        [
          { resize: { width: 1024 } },
        ],
        {
          compress: quality,
          format: ImageManipulator.SaveFormat.JPEG,
        }
      );

      setCapturedImage(editedImage);
    } catch (error) {
      console.error('Failed to edit image:', error);
      Alert.alert('Error', 'Failed to edit image');
    } finally {
      setIsProcessing(false);
    }
  };

  const confirmPhoto = async () => {
    if (!capturedImage) return;

    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      await onCapture(capturedImage);
      
      trackAction('confirm_photo', 'camera', {
        width: capturedImage.width,
        height: capturedImage.height,
      });
      
      setCapturedImage(null);
      onClose();
    } catch (error) {
      console.error('Failed to process image:', error);
      Alert.alert('Error', 'Failed to process image');
    }
  };

  const toggleCameraFacing = () => {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
    trackAction('toggle_camera_facing', 'camera', { facing });
  };

  const toggleFlash = () => {
    const modes = ['off', 'on', 'auto'];
    const currentIndex = modes.indexOf(flash);
    const nextIndex = (currentIndex + 1) % modes.length;
    setFlash(modes[nextIndex]);
    trackAction('toggle_flash', 'camera', { flash: modes[nextIndex] });
  };

  if (!permission) {
    return null;
  }

  if (!permission.granted) {
    return (
      <Modal visible={visible} transparent animationType="slide">
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.9)',
          justifyContent: 'center',
          alignItems: 'center',
          padding: theme.spacing.xl,
        }}>
          <View style={{
            backgroundColor: theme.colors.background,
            borderRadius: theme.borderRadius.xl,
            padding: theme.spacing.xl,
            alignItems: 'center',
          }}>
            <Camera size={64} color={theme.colors.textMuted} />
            <Text style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: theme.colors.text,
              textAlign: 'center',
              marginTop: theme.spacing.lg,
              marginBottom: theme.spacing.md,
            }}>
              Camera Permission Required
            </Text>
            <Text style={{
              color: theme.colors.textSecondary,
              textAlign: 'center',
              marginBottom: theme.spacing.xl,
            }}>
              We need camera access to take photos
            </Text>
            <View style={{
              flexDirection: 'row',
              gap: theme.spacing.md,
            }}>
              <TouchableOpacity
                onPress={onClose}
                style={{
                  paddingHorizontal: theme.spacing.lg,
                  paddingVertical: theme.spacing.md,
                  borderRadius: theme.borderRadius.md,
                  backgroundColor: theme.colors.surface,
                }}
              >
                <Text style={{ color: theme.colors.text }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={requestPermission}
                style={{
                  paddingHorizontal: theme.spacing.lg,
                  paddingVertical: theme.spacing.md,
                  borderRadius: theme.borderRadius.md,
                  backgroundColor: theme.colors.primary,
                }}
              >
                <Text style={{ color: 'white', fontWeight: '600' }}>Grant Permission</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    );
  }

  return (
    <Modal visible={visible} animationType="slide" statusBarTranslucent>
      <View style={{ flex: 1, backgroundColor: 'black' }}>
        {capturedImage ? (
          <View style={{ flex: 1 }}>
            <Image
              source={{ uri: capturedImage.uri }}
              style={{
                flex: 1,
                width: screenWidth,
                height: screenHeight,
              }}
              contentFit="contain"
            />
            
            <View style={{
              position: 'absolute',
              top: 60,
              left: 0,
              right: 0,
              flexDirection: 'row',
              justifyContent: 'space-between',
              paddingHorizontal: theme.spacing.lg,
            }}>
              <TouchableOpacity
                onPress={retakePhoto}
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  borderRadius: theme.borderRadius.full,
                  padding: theme.spacing.md,
                }}
              >
                <RotateCcw size={24} color="white" />
              </TouchableOpacity>

              {allowEditing && (
                <TouchableOpacity
                  onPress={editImage}
                  style={{
                    backgroundColor: 'rgba(0, 0, 0, 0.7)',
                    borderRadius: theme.borderRadius.full,
                    padding: theme.spacing.md,
                  }}
                  disabled={isProcessing}
                >
                  <Text style={{
                    color: 'white',
                    fontWeight: '600',
                    opacity: isProcessing ? 0.5 : 1,
                  }}>
                    Edit
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={{
              position: 'absolute',
              bottom: 60,
              left: 0,
              right: 0,
              flexDirection: 'row',
              justifyContent: 'space-around',
              alignItems: 'center',
              paddingHorizontal: theme.spacing.xl,
            }}>
              <TouchableOpacity
                onPress={retakePhoto}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: theme.borderRadius.full,
                  padding: theme.spacing.lg,
                }}
              >
                <X size={28} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={confirmPhoto}
                style={{
                  backgroundColor: theme.colors.primary,
                  borderRadius: theme.borderRadius.full,
                  padding: theme.spacing.xl,
                  ...theme.shadows.lg,
                }}
                disabled={isProcessing}
              >
                <Check size={32} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        ) : (
          <View style={{ flex: 1 }}>
            <CameraView
              ref={cameraRef}
              style={{ flex: 1 }}
              facing={facing}
              flash={flash}
            />

            <View style={{
              position: 'absolute',
              top: 60,
              left: 0,
              right: 0,
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              paddingHorizontal: theme.spacing.lg,
            }}>
              <TouchableOpacity
                onPress={onClose}
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  borderRadius: theme.borderRadius.full,
                  padding: theme.spacing.md,
                }}
              >
                <X size={24} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={toggleFlash}
                style={{
                  backgroundColor: 'rgba(0, 0, 0, 0.7)',
                  borderRadius: theme.borderRadius.full,
                  padding: theme.spacing.md,
                }}
              >
                {flash === 'off' ? (
                  <ZapOff size={24} color="white" />
                ) : (
                  <Zap size={24} color="white" />
                )}
              </TouchableOpacity>
            </View>

            <View style={{
              position: 'absolute',
              bottom: 60,
              left: 0,
              right: 0,
              flexDirection: 'row',
              justifyContent: 'space-around',
              alignItems: 'center',
              paddingHorizontal: theme.spacing.xl,
            }}>
              <TouchableOpacity
                onPress={pickFromGallery}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: theme.borderRadius.full,
                  padding: theme.spacing.lg,
                }}
              >
                <ImageIcon size={28} color="white" />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={takePicture}
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: 'white',
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderWidth: 4,
                  borderColor: 'rgba(255, 255, 255, 0.3)',
                }}
                disabled={isProcessing}
              >
                <View style={{
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  backgroundColor: isProcessing ? theme.colors.textMuted : 'white',
                }} />
              </TouchableOpacity>

              <TouchableOpacity
                onPress={toggleCameraFacing}
                style={{
                  backgroundColor: 'rgba(255, 255, 255, 0.2)',
                  borderRadius: theme.borderRadius.full,
                  padding: theme.spacing.lg,
                }}
              >
                <FlipHorizontal size={28} color="white" />
              </TouchableOpacity>
            </View>
          </View>
        )}
      </View>
    </Modal>
  );
}