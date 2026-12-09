import React, { useCallback, useEffect, useRef } from 'react';
import { StyleSheet } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Audio, AVPlaybackStatus, ResizeMode, Video } from 'expo-av';
import { StatusBar, setStatusBarStyle } from 'expo-status-bar';
import { videoFile } from '../generated/media';
import { extraConfig } from '../extraConfig';
import type { RootStackParamList } from '../types';

type Props = NativeStackScreenProps<RootStackParamList, 'Video'>;

const LOAD_TIMEOUT_MS = 12000; // if the video never starts, go on to the Closing screen

// Plays the uploaded video (assets/video/video.mp4) and then opens the Closing screen.
// No video uploaded = goes straight on to the Closing screen. The app never gets stuck here.
export default function VideoScreen({ navigation }: Props) {
  const leaving = useRef(false);
  const started = useRef(false);

  const goNext = useCallback(() => {
    if (leaving.current) return;
    leaving.current = true;
    navigation.replace('Closing');
  }, [navigation]);

  useEffect(() => {
    if (videoFile == null) {
      const t = setTimeout(goNext, 400);
      return () => clearTimeout(t);
    }
    Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
    }).catch(() => {});
    const t = setTimeout(() => {
      if (!started.current) goNext();
    }, LOAD_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, [goNext]);

  // the next screen (Closing) is cream: bring the dark status bar icons back
  useEffect(() => {
    return () => {
      setStatusBarStyle('dark');
    };
  }, []);

  const onStatus = useCallback(
    (status: AVPlaybackStatus) => {
      if (!status.isLoaded) {
        if (status.error) goNext();
        return;
      }
      if (status.isPlaying) started.current = true;
      if (status.didJustFinish) goNext();
    },
    [goNext]
  );

  const resizeMode = extraConfig.video.fit === 'cover' ? ResizeMode.COVER : ResizeMode.CONTAIN;

  return (
    <Animated.View entering={FadeIn.duration(500)} style={styles.root}>
      <StatusBar style="light" />
      {videoFile != null && (
        <Video
          source={videoFile as number}
          style={styles.video}
          resizeMode={resizeMode}
          shouldPlay
          isLooping={false}
          volume={extraConfig.video.volume}
          onPlaybackStatusUpdate={onStatus}
          onError={goNext}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#000000' },
  video: { flex: 1, backgroundColor: '#000000' },
});
