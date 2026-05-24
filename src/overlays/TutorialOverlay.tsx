import React, { useRef, useState } from 'react';
import {
  Modal,
  NativeScrollEvent,
  NativeSyntheticEvent,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';
import { useGameStore } from '../store/gameStore';

interface TutorialOverlayProps {
  visible: boolean;
  onClose: () => void;
}

const PAGES = [
  {
    title: '🍎 게임 방법',
    lines: [
      '화면을 드래그해서 과일을 선택하세요.',
      '',
      '선택한 과일들의 숫자 합이 정확히 10이\n되면 과일들이 사라집니다.',
      '',
      '남은 과일이 0개가 되거나,\n합이 10인 조합이 더 이상 없으면\n게임이 종료됩니다.',
      '',
      '제한 시간 2분 안에 최대한 많은\n과일을 없애는 것이 목표입니다!',
    ],
  },
  {
    title: '💡 게임 모드 안내',
    lines: [
      '🟢  Easy  —  항상 합이 10이 되는\n조합이 존재하는 그리드를 보장합니다.',
      '',
      '🔴  Hard  —  숫자가 완전 랜덤이라\n풀 수 없는 상황도 발생할 수 있습니다.',
      '',
      '🟣  Custom  —  그리드 크기(6~20)를\n직접 지정하고, Easy/Random 중 선택할\n수 있는 자유 모드입니다.',
    ],
  },
];

export function TutorialOverlay({ visible, onClose }: TutorialOverlayProps) {
  const { width } = useWindowDimensions();
  const [pageIndex, setPageIndex] = useState(0);
  const [doNotShow, setDoNotShow] = useState(false);
  const scrollRef = useRef<ScrollView>(null);
  const { setHasSeenTutorial } = useGameStore();

  const containerWidth = Math.min(width - 48, 360);

  const handleScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const idx = Math.round(e.nativeEvent.contentOffset.x / containerWidth);
    setPageIndex(idx);
  };

  const handleClose = () => {
    if (doNotShow) {
      setHasSeenTutorial(true);
    }
    onClose();
  };

  const goNext = () => {
    if (pageIndex < PAGES.length - 1) {
      scrollRef.current?.scrollTo({ x: containerWidth * (pageIndex + 1), animated: true });
    } else {
      handleClose();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" statusBarTranslucent>
      <View style={styles.backdrop}>
        <View style={[styles.container, { width: containerWidth }]}>
          {/* 헤더 */}
          <Text style={styles.header}>게임 안내</Text>

          {/* 슬라이드 페이지 */}
          <ScrollView
            ref={scrollRef}
            horizontal
            pagingEnabled
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleScroll}
            scrollEventThrottle={16}
            style={{ width: containerWidth }}
            contentContainerStyle={{ width: containerWidth * PAGES.length }}
          >
            {PAGES.map((page, i) => (
              <View key={i} style={[styles.page, { width: containerWidth }]}>
                <Text style={styles.pageTitle}>{page.title}</Text>
                {page.lines.map((line, j) => (
                  <Text key={j} style={line === '' ? styles.spacer : styles.pageLine}>
                    {line}
                  </Text>
                ))}
              </View>
            ))}
          </ScrollView>

          {/* 페이지 인디케이터 */}
          <View style={styles.dots}>
            {PAGES.map((_, i) => (
              <View key={i} style={[styles.dot, i === pageIndex && styles.dotActive]} />
            ))}
          </View>

          {/* 하단 바 */}
          <View style={styles.footer}>
            {/* 왼쪽: 다시 보지 않기 체크박스 */}
            <Pressable
              style={styles.checkRow}
              onPress={() => setDoNotShow((v) => !v)}
            >
              <View style={[styles.checkbox, doNotShow && styles.checkboxChecked]}>
                {doNotShow && <Text style={styles.checkMark}>✓</Text>}
              </View>
              <Text style={styles.checkLabel}>다시 보지 않기</Text>
            </Pressable>

            {/* 오른쪽: 다음 / 닫기 버튼 */}
            <Pressable
              style={({ pressed }) => [styles.closeBtn, { opacity: pressed ? 0.75 : 1 }]}
              onPress={goNext}
            >
              <Text style={styles.closeBtnText}>
                {pageIndex < PAGES.length - 1 ? '다음 ›' : '닫기'}
              </Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.55)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    overflow: 'hidden',
    paddingBottom: 16,
  },
  header: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2E7D32',
    fontFamily: 'NotoSansKR-Bold',
    textAlign: 'center',
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#E8F5E9',
  },
  page: {
    paddingHorizontal: 24,
    paddingTop: 20,
    paddingBottom: 8,
    minHeight: 220,
  },
  pageTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#1B5E20',
    fontFamily: 'NotoSansKR-Bold',
    marginBottom: 14,
  },
  pageLine: {
    fontSize: 14,
    color: '#333',
    fontFamily: 'NotoSansKR-Regular',
    lineHeight: 22,
  },
  spacer: {
    height: 6,
  },
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
    marginBottom: 4,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#C8E6C9',
  },
  dotActive: {
    backgroundColor: '#4CAF50',
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 5,
    borderWidth: 2,
    borderColor: '#9E9E9E',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFF',
  },
  checkboxChecked: {
    borderColor: '#4CAF50',
    backgroundColor: '#4CAF50',
  },
  checkMark: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: 'bold',
  },
  checkLabel: {
    fontSize: 13,
    color: '#555',
    fontFamily: 'NotoSansKR-Regular',
  },
  closeBtn: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  closeBtnText: {
    color: '#FFF',
    fontWeight: 'bold',
    fontSize: 14,
    fontFamily: 'NotoSansKR-Bold',
  },
});
