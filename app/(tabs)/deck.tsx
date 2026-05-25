import { useState } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  Pressable,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import usarCarta, { CARD_ASSETS } from '../utils/cardsLogic';
import { useGame } from '../contexts/GameContext';
import {
  MATCHING_QUESTIONS,
  RADAR_QUESTIONS,
  PHOTOS_QUESTIONS,
  THERMOMETER_QUESTIONS,
} from '../utils/questionsLogic';

type CategoryKey = 'time' | 'power' | 'curses';

type Category = {
  key: CategoryKey;
  label: string;
  start: number;
  end: number;
};

const CATEGORIES: Category[] = [
  { key: 'time', label: 'Time Bonus', start: 0, end: 4 },
  { key: 'power', label: 'Power Ups', start: 5, end: 11 },
  { key: 'curses', label: 'Curses', start: 12, end: CARD_ASSETS.length - 1 },
];

const CARD_NAMES = [
  'Time Bonus +5', 'Time Bonus +10', 'Time Bonus +15', 'Time Bonus +20', 'Time Bonus +30',
  'Discard 1, Draw 2', 'Discard 2, Draw 3', 'Draw 1, Expand 1', 'Duplicate Another Card',
  'Move', 'Randomize Question', 'Veto Question',
  'Bridge Troll', 'Cairn', 'Distant Cuisine', 'Drained Brain', 'Egg Partner',
  'Endless Tumble', "Gambler's Feet", 'Hidden Hangman', 'Impressionable Consumer',
  'Jammed Door', 'Labyrinth', 'Lemon Phylactery', 'Luxury Car', 'Mediocre Travel Agent',
  'Overflowing Chalice', 'Ransom Note', 'Right Turn', 'Spotty Memory',
  'The Bird Guide', 'The Unguided Tourist', 'The U-Turn', 'Urban Explorer',
  'Water Weight', 'Zoologist',
];

const QUESTION_GROUPS = [
  { categoryTitle: 'MATCHING', color: '#253141', items: MATCHING_QUESTIONS },
  { categoryTitle: 'RADAR', color: '#ff926b', items: RADAR_QUESTIONS },
  { categoryTitle: 'PHOTOS', color: '#81c7e3', items: PHOTOS_QUESTIONS },
  { categoryTitle: 'THERMOMETER', color: '#ffb22f', items: THERMOMETER_QUESTIONS },
];

export default function App() {
  const [selected, setSelected] = useState<CategoryKey>('time');
  const [modalCard, setModalCard] = useState<number | null>(null);

  const {
    isCardUnlocked,
    giveRandomCards,
    resetCards,
    useCard,
    enqueuePergunta,
    enqueueResposta,
    enqueueCurse,
  } = useGame();

  const category = CATEGORIES.find((c) => c.key === selected)!;
  const visibleCards: number[] = [];
  for (let i = category.start; i <= category.end; i++) {
    visibleCards.push(i);
  }

  const handleUsarCarta = () => {
    if (modalCard === null) return;
    usarCarta(modalCard);
    useCard(modalCard);
    if (modalCard >= 12) {
      enqueueCurse({ cardIndex: modalCard });
    }
    setModalCard(null);
  };

  const testPergunta = () => {
    const grp = QUESTION_GROUPS[Math.floor(Math.random() * QUESTION_GROUPS.length)];
    const idx = Math.floor(Math.random() * grp.items.length);
    const q = grp.items[idx];
    enqueuePergunta({
      categoryTitle: grp.categoryTitle,
      color: grp.color,
      index: idx,
      image: q.image,
      text: q.text,
      label: q.label,
      description: q.description,
    });
  };

  const testResposta = () => {
    const grp = QUESTION_GROUPS[Math.floor(Math.random() * QUESTION_GROUPS.length)];
    const idx = Math.floor(Math.random() * grp.items.length);
    const q = grp.items[idx];
    enqueueResposta({
      categoryTitle: grp.categoryTitle,
      color: grp.color,
      index: idx,
      image: q.image,
      text: q.text,
      label: q.label,
      description: q.description,
      answer: 'Sim',
      timestamp: Date.now(),
    });
  };

  const testCurse = () => {
    const idx = 12 + Math.floor(Math.random() * (CARD_ASSETS.length - 12));
    enqueueCurse({ cardIndex: idx });
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabs}>
        {CATEGORIES.map((c) => {
          const active = selected === c.key;
          return (
            <TouchableOpacity
              key={c.key}
              style={[styles.tab, active && styles.tabActive]}
              onPress={() => setSelected(c.key)}
            >
              <Text style={[styles.tabText, active && styles.tabTextActive]}>
                {c.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#4a90e2' }]} onPress={() => giveRandomCards(3)}>
          <Text style={styles.actionBtnText}>+3 Cartas</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#9e9e9e' }]} onPress={resetCards}>
          <Text style={styles.actionBtnText}>Resetar</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.actionsRow}>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#253141' }]} onPress={testPergunta}>
          <Text style={styles.actionBtnText}>+ Pergunta</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#5e9c5e' }]} onPress={testResposta}>
          <Text style={styles.actionBtnText}>+ Resposta</Text>
        </TouchableOpacity>
        <TouchableOpacity style={[styles.actionBtn, { backgroundColor: '#7a2d8b' }]} onPress={testCurse}>
          <Text style={styles.actionBtnText}>+ Curse</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      >
        {visibleCards.map((index) => {
          const unlocked = isCardUnlocked(index);
          return (
            <TouchableOpacity
              key={index}
              style={[styles.cardWrapper, !unlocked && styles.cardLocked]}
              activeOpacity={0.7}
              onPress={() => unlocked && setModalCard(index)}
              disabled={!unlocked}
            >
              <Image
                source={CARD_ASSETS[index]}
                style={styles.card}
                resizeMode="contain"
              />
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      <Modal
        visible={modalCard !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setModalCard(null)}
      >
        <Pressable
          style={styles.modalBackdrop}
          onPress={() => setModalCard(null)}
        >
          <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
            {modalCard !== null && (
              <>
                <Image
                  source={CARD_ASSETS[modalCard]}
                  style={styles.modalImage}
                  resizeMode="contain"
                />
                <Text style={styles.modalTitle}>{CARD_NAMES[modalCard]}</Text>
                <Text style={styles.modalSubtitle}>Carta #{modalCard}</Text>
                <View style={styles.modalActions}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.closeButton]}
                    onPress={() => setModalCard(null)}
                  >
                    <Text style={styles.closeButtonText}>Fechar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.useButton]}
                    onPress={handleUsarCarta}
                  >
                    <Text style={styles.useButtonText}>Usar</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </Pressable>
        </Pressable>
      </Modal>

      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  tabs: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
    gap: 8,
  },
  tab: {
    flex: 1,
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: '#e0e0e0',
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '#4a90e2',
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#555',
  },
  tabTextActive: {
    color: '#fff',
  },
  actionsRow: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    gap: 6,
    marginBottom: 6,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 6,
    alignItems: 'center',
  },
  actionBtnText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 6,
    paddingBottom: 24,
  },
  cardWrapper: {
    width: '48%',
    aspectRatio: 0.7,
    marginBottom: 12,
    backgroundColor: '#fff',
    borderRadius: 10,
    padding: 6,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cardLocked: {
    opacity: 0.25,
  },
  card: {
    width: '100%',
    height: '100%',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    width: '100%',
    maxWidth: 360,
  },
  modalImage: {
    width: 240,
    height: 340,
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#222',
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 13,
    color: '#888',
    marginTop: 4,
    marginBottom: 16,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  actionButton: {
    paddingVertical: 10,
    paddingHorizontal: 28,
    borderRadius: 8,
    minWidth: 110,
    alignItems: 'center',
  },
  closeButton: {
    backgroundColor: '#9e9e9e',
  },
  closeButtonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 14,
  },
  useButton: {
    backgroundColor: '#4a90e2',
  },
  useButtonText: {
    color: '#fff',
    fontWeight: '700',
    fontSize: 14,
  },
});
