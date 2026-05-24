import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';

interface PauseOverlayProps {
  visible: boolean;
  onResume: () => void;
  onRestart: () => void;
  onSettings: () => void;
  onMainMenu: () => void;
}

export function PauseOverlay({
  visible,
  onResume,
  onRestart,
  onSettings,
  onMainMenu,
}: PauseOverlayProps) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
    >
      <View style={styles.backdrop}>
        <View style={styles.container}>
          <Text style={styles.title}>일시정지</Text>

          <Button
            label="▶  계속하기"
            color="#4CAF50"
            onPress={onResume}
          />
          <Button
            label="↺  다시하기"
            color="#FF5722"
            onPress={onRestart}
          />
          <Button
            label="⚙  설정"
            color="#FF9800"
            onPress={onSettings}
          />
          <Button
            label="⌂  메인 메뉴"
            color="#9E9E9E"
            onPress={onMainMenu}
          />
        </View>
      </View>
    </Modal>
  );
}

function Button({
  label,
  color,
  onPress,
}: {
  label: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: color, opacity: pressed ? 0.8 : 1 },
      ]}
      onPress={onPress}
    >
      <Text style={styles.buttonText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    width: 300,
    padding: 24,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#4CAF50',
    textAlign: 'center',
    marginBottom: 8,
    fontFamily: 'NotoSansKR-Bold',
  },
  button: {
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    fontFamily: 'NotoSansKR-Bold',
  },
});
