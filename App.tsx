import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import * as Font from 'expo-font';

import { StartScreen } from './src/screens/StartScreen';
import { GameScreen } from './src/screens/GameScreen';
import { useGameStore } from './src/store/gameStore';
import { AudioManager } from './src/utils/audio';
import { GameMode } from './src/game/types';

export type RootStackParamList = {
  Start: undefined;
  Game: { gameMode: GameMode };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [isReady, setIsReady] = useState(false);
  const { loadSettings } = useGameStore();

  useEffect(() => {
    async function prepare() {
      await Promise.all([
        loadSettings(),
        AudioManager.init(),
        Font.loadAsync({
          'NotoSansKR-Regular': require('./assets/fonts/NotoSansKR-Regular.ttf'),
          'NotoSansKR-Bold': require('./assets/fonts/NotoSansKR-Bold.ttf'),
          'NotoSansKR-Medium': require('./assets/fonts/NotoSansKR-Medium.ttf'),
        }),
      ]);
      setIsReady(true);
    }
    prepare();
  }, []);

  if (!isReady) {
    return (
      <View style={styles.loading}>
        <ActivityIndicator size="large" color="#4CAF50" />
      </View>
    );
  }

  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <Stack.Navigator
            screenOptions={{ headerShown: false, animation: 'fade' }}
          >
            <Stack.Screen name="Start" component={StartScreen} />
            <Stack.Screen name="Game" component={GameScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#DFFFD8',
  },
});
