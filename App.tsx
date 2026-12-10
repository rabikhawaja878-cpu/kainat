import React, { useEffect } from 'react';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  NavigationContainer,
  DefaultTheme,
  createNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useFonts } from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { DancingScript_700Bold } from '@expo-google-fonts/dancing-script';
import { Caveat_400Regular, Caveat_700Bold } from '@expo-google-fonts/caveat';

import type { RootStackParamList } from './src/types';
import { syncBgmForRoute } from './src/lib/bgm';
import WelcomeScreen from './src/screens/WelcomeScreen';
import BeautyScreen from './src/screens/BeautyScreen';
import BeautyMessageScreen from './src/screens/BeautyMessageScreen';
import AngryScreen from './src/screens/AngryScreen';
import DoYouLoveMeScreen from './src/screens/DoYouLoveMeScreen';
import RoseIntroScreen from './src/screens/RoseIntroScreen';
import TitleScreen from './src/screens/TitleScreen';
import PoemScreen from './src/screens/PoemScreen';
import PasskeyScreen from './src/screens/PasskeyScreen';
import UnlockedScreen from './src/screens/UnlockedScreen';
import GalleryScreen from './src/screens/GalleryScreen';
import LetterScreen from './src/screens/LetterScreen';
import SongSecretScreen from './src/screens/SongSecretScreen';
import SongReadyScreen from './src/screens/SongReadyScreen';
import SongIntroScreen from './src/screens/SongIntroScreen';
import VideoScreen from './src/screens/VideoScreen';
import ClosingScreen from './src/screens/ClosingScreen';

SplashScreen.preventAutoHideAsync().catch(() => {});

const Stack = createNativeStackNavigator<RootStackParamList>();
const navRef = createNavigationContainerRef<RootStackParamList>();

// background music follows the visible screen (see src/bgmConfig.ts)
const syncBgm = () => syncBgmForRoute(navRef.getCurrentRoute()?.name);

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: '#FFEFE2' },
};

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    DancingScript_700Bold,
    Caveat_400Regular,
    Caveat_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <NavigationContainer
          ref={navRef}
          theme={navTheme}
          onReady={syncBgm}
          onStateChange={syncBgm}
        >
          <Stack.Navigator
            initialRouteName="Welcome"
            screenOptions={{
              headerShown: false,
              animation: 'fade',
              gestureEnabled: false,
              contentStyle: { backgroundColor: '#FFEFE2' },
            }}
          >
            <Stack.Screen name="Welcome" component={WelcomeScreen} />
            <Stack.Screen name="Beauty" component={BeautyScreen} />
            <Stack.Screen name="BeautyMessage" component={BeautyMessageScreen} />
            <Stack.Screen name="Angry" component={AngryScreen} />
            <Stack.Screen name="DoYouLove" component={DoYouLoveMeScreen} />
            <Stack.Screen name="RoseIntro" component={RoseIntroScreen} />
            <Stack.Screen name="Title" component={TitleScreen} />
            <Stack.Screen name="Poem" component={PoemScreen} />
            <Stack.Screen name="Passkey" component={PasskeyScreen} />
            <Stack.Screen name="Unlocked" component={UnlockedScreen} />
            <Stack.Screen name="Gallery" component={GalleryScreen} />
            <Stack.Screen name="Letter" component={LetterScreen} />
            <Stack.Screen
              name="SongSecret"
              component={SongSecretScreen}
              options={{ animation: 'fade', contentStyle: { backgroundColor: '#000000' } }}
            />
            <Stack.Screen
              name="SongReady"
              component={SongReadyScreen}
              options={{ animation: 'fade', contentStyle: { backgroundColor: '#000000' } }}
            />
            <Stack.Screen name="SongIntro" component={SongIntroScreen} />
            <Stack.Screen
              name="Video"
              component={VideoScreen}
              options={{ animation: 'fade', contentStyle: { backgroundColor: '#000000' } }}
            />
            <Stack.Screen name="Closing" component={ClosingScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
