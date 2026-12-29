// @ts-nocheck
import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  Animated,
  Alert,
} from 'react-native';
import {
  useAudioRecorder,
  useAudioRecorderState,
  requestRecordingPermissionsAsync,
  RecordingPresets,
} from 'expo-audio';
import { Mic, Square, Play, Pause, Send, X } from 'lucide-react-native';
import * as Haptics from 'expo-haptics';
import { useTheme } from '../utils/theme';
import { useAnalytics } from '../utils/analytics';

export default function VoiceRecorder({ 
  visible, 
  onClose, 
  onSend, 
  maxDuration = 300 // 5 minutes
}) {
  const { theme } = useTheme();
  const { trackAction } = useAnalytics();
  
  const recorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(recorder);
  
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasRecording, setHasRecording] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  
  // Animation values
  const pulseAnim = useRef(new Animated.Value(1)).current;
  const waveAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (recorderState.isRecording) {
      // Start pulse animation
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.2,
            duration: 1000,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 1000,
            useNativeDriver: true,
          }),
        ])
      ).start();

      // Start wave animation
      Animated.loop(
        Animated.timing(waveAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: false,
        })
      ).start();
    } else {
      pulseAnim.setValue(1);
      waveAnim.setValue(0);
    }
  }, [recorderState.isRecording]);

  useEffect(() => {
    if (visible) {
      requestPermissions();
    } else {
      // Reset state when modal closes
      setHasRecording(false);
      setIsPlaying(false);
      if (currentPlayer) {
        currentPlayer.pause();
        setCurrentPlayer(null);
      }
    }
  }, [visible]);

  const requestPermissions = async () => {
    try {
      const { granted } = await requestRecordingPermissionsAsync();
      if (!granted) {
        Alert.alert(
          'Permission Required',
          'Microphone access is needed for voice recordings'
        );
      }
    } catch (error) {
      console.error('Permission error:', error);
    }
  };

  const startRecording = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      trackAction('start_recording', 'voice_recorder');
      
      await recorder.prepareToRecordAsync();
      recorder.record();
    } catch (error) {
      console.error('Failed to start recording:', error);
      Alert.alert('Error', 'Failed to start recording');
    }
  };

  const stopRecording = async () => {
    try {
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      trackAction('stop_recording', 'voice_recorder');
      
      await recorder.stop();
      setHasRecording(true);
    } catch (error) {
      console.error('Failed to stop recording:', error);
      Alert.alert('Error', 'Failed to stop recording');
    }
  };

  const playRecording = async () => {
    if (!hasRecording) return;

    try {
      if (isPlaying) {
        currentPlayer?.pause();
        setIsPlaying(false);
        setCurrentPlayer(null);
      } else {
        const { createAudioPlayer } = require('expo-audio');
        const player = createAudioPlayer(recorder.uri);
        setCurrentPlayer(player);
        setIsPlaying(true);
        
        player.play();
        
        // Listen for playback end
        const checkStatus = setInterval(() => {
          if (!player.playing && player.currentTime > 0) {
            setIsPlaying(false);
            setCurrentPlayer(null);
            clearInterval(checkStatus);
          }
        }, 100);
      }
      
      trackAction(isPlaying ? 'pause_playback' : 'play_recording', 'voice_recorder');
    } catch (error) {
      console.error('Failed to play recording:', error);
      Alert.alert('Error', 'Failed to play recording');
    }
  };

  const sendRecording = async () => {
    if (!hasRecording) return;

    try {
      const duration = Math.floor(recorderState.currentTime);
      await onSend({
        uri: recorder.uri,
        duration,
        type: 'audio',
      });
      
      trackAction('send_voice_message', 'voice_recorder', { duration });
      onClose();
    } catch (error) {
      console.error('Failed to send recording:', error);
      Alert.alert('Error', 'Failed to send recording');
    }
  };

  const formatDuration = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getRecordingStatus = () => {
    if (recorderState.isRecording) {
      return 'Recording...';
    } else if (hasRecording) {
      return 'Recording Complete';
    } else {
      return 'Tap to Record';
    }
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={{
        flex: 1,
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        justifyContent: 'flex-end',
      }}>
        <View style={{
          backgroundColor: theme.colors.background,
          borderTopLeftRadius: theme.borderRadius.xl,
          borderTopRightRadius: theme.borderRadius.xl,
          padding: theme.spacing.xl,
          minHeight: 300,
        }}>
          {/* Header */}
          <View style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: theme.spacing.xl,
          }}>
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: theme.colors.text,
            }}>
              Voice Message
            </Text>
            <TouchableOpacity
              onPress={onClose}
              style={{
                padding: theme.spacing.sm,
                borderRadius: theme.borderRadius.full,
                backgroundColor: theme.colors.surface,
              }}
            >
              <X size={20} color={theme.colors.text} />
            </TouchableOpacity>
          </View>

          {/* Recording Visualizer */}
          <View style={{
            alignItems: 'center',
            marginBottom: theme.spacing.xl,
          }}>
            {/* Wave animation background */}
            {recorderState.isRecording && (
              <Animated.View style={{
                position: 'absolute',
                width: 200,
                height: 200,
                borderRadius: 100,
                backgroundColor: theme.colors.primary,
                opacity: waveAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.1, 0.3],
                }),
                transform: [{
                  scale: waveAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: [1, 2],
                  }),
                }],
              }} />
            )}

            {/* Main record button */}
            <Animated.View style={{
              transform: [{ scale: pulseAnim }],
            }}>
              <TouchableOpacity
                onPress={recorderState.isRecording ? stopRecording : startRecording}
                style={{
                  width: 100,
                  height: 100,
                  borderRadius: 50,
                  backgroundColor: recorderState.isRecording ? theme.colors.error : theme.colors.primary,
                  justifyContent: 'center',
                  alignItems: 'center',
                  ...theme.shadows.lg,
                }}
              >
                {recorderState.isRecording ? (
                  <Square size={32} color="white" />
                ) : (
                  <Mic size={32} color="white" />
                )}
              </TouchableOpacity>
            </Animated.View>
          </View>

          {/* Status and Duration */}
          <View style={{
            alignItems: 'center',
            marginBottom: theme.spacing.lg,
          }}>
            <Text style={{
              fontSize: 16,
              color: theme.colors.text,
              marginBottom: theme.spacing.sm,
            }}>
              {getRecordingStatus()}
            </Text>
            
            <Text style={{
              fontSize: 24,
              fontWeight: 'bold',
              color: theme.colors.primary,
              fontFamily: 'monospace',
            }}>
              {formatDuration(recorderState.currentTime || 0)}
            </Text>

            {maxDuration && (
              <Text style={{
                fontSize: 12,
                color: theme.colors.textMuted,
                marginTop: theme.spacing.xs,
              }}>
                Max: {formatDuration(maxDuration)}
              </Text>
            )}
          </View>

          {/* Playback Controls */}
          {hasRecording && (
            <View style={{
              flexDirection: 'row',
              justifyContent: 'center',
              alignItems: 'center',
              gap: theme.spacing.lg,
              marginBottom: theme.spacing.xl,
            }}>
              <TouchableOpacity
                onPress={playRecording}
                style={{
                  padding: theme.spacing.md,
                  borderRadius: theme.borderRadius.full,
                  backgroundColor: theme.colors.surface,
                  ...theme.shadows.sm,
                }}
              >
                {isPlaying ? (
                  <Pause size={24} color={theme.colors.text} />
                ) : (
                  <Play size={24} color={theme.colors.text} />
                )}
              </TouchableOpacity>

              <TouchableOpacity
                onPress={sendRecording}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: theme.spacing.sm,
                  backgroundColor: theme.colors.primary,
                  paddingHorizontal: theme.spacing.lg,
                  paddingVertical: theme.spacing.md,
                  borderRadius: theme.borderRadius.full,
                  ...theme.shadows.md,
                }}
              >
                <Send size={20} color="white" />
                <Text style={{
                  color: 'white',
                  fontWeight: '600',
                  fontSize: 16,
                }}>
                  Send
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Help Text */}
          <Text style={{
            textAlign: 'center',
            color: theme.colors.textMuted,
            fontSize: 14,
            lineHeight: 20,
          }}>
            {!hasRecording 
              ? 'Tap the microphone to start recording your voice message'
              : 'Play to review your message, then tap Send to share it'
            }
          </Text>
        </View>
      </View>
    </Modal>
  );
}