import { useState } from 'react';
import { View, Text, Image, ScrollView, TouchableOpacity, Modal, Pressable, StyleSheet } from 'react-native';
import { useSession } from '../contexts/SessionContext';
import { CARD_ASSETS } from '../utils/cardsLogic';

export default function MaldicoesScreen() {
    const { usedCards, deleteUsedCard, players } = useSession();
    const [selected, setSelected] = useState<{ id: string; cardId: number; usedBy: string } | null>(null);

    const curses = usedCards.filter((c) => c.isCurse);

    const handleDelete = async () => {
        if (!selected) return;
        await deleteUsedCard(selected.id);
        setSelected(null);
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scroll}>
                {curses.length === 0 ? (
                    <Text style={styles.empty}>
                        Nenhuma maldição ativa. Quando o hider usar uma carta de curse, ela aparece aqui.
                    </Text>
                ) : (
                    curses.map((c) => {
                        const player = players[c.usedBy];
                        return (
                            <TouchableOpacity
                                key={c.id}
                                style={styles.card}
                                activeOpacity={0.7}
                                onPress={() => setSelected({ id: c.id, cardId: c.cardId, usedBy: c.usedBy })}
                            >
                                <Image source={CARD_ASSETS[c.cardId]} style={styles.thumb} resizeMode="contain" />
                                <View style={styles.cardInfo}>
                                    <Text style={styles.cardTitle}>Maldição #{c.cardId}</Text>
                                    <Text style={styles.cardSub}>
                                        Por {player?.name || '—'} · {new Date(c.timestamp).toLocaleTimeString()}
                                    </Text>
                                </View>
                            </TouchableOpacity>
                        );
                    })
                )}
            </ScrollView>

            <Modal
                visible={selected !== null}
                transparent
                animationType="fade"
                onRequestClose={() => setSelected(null)}
            >
                <Pressable style={styles.backdrop} onPress={() => setSelected(null)}>
                    <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
                        {selected && (
                            <>
                                <Text style={styles.modalBadge}>Maldição</Text>
                                <Image
                                    source={CARD_ASSETS[selected.cardId]}
                                    style={styles.modalImage}
                                    resizeMode="contain"
                                />
                                <Text style={styles.modalSub}>
                                    Lançada por {players[selected.usedBy]?.name || '—'}
                                </Text>
                                <View style={styles.modalActions}>
                                    <TouchableOpacity
                                        style={[styles.actionBtn, styles.closeBtn]}
                                        onPress={() => setSelected(null)}
                                    >
                                        <Text style={styles.btnText}>Fechar</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.actionBtn, styles.deleteBtn]}
                                        onPress={handleDelete}
                                    >
                                        <Text style={styles.btnText}>Excluir</Text>
                                    </TouchableOpacity>
                                </View>
                            </>
                        )}
                    </Pressable>
                </Pressable>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    scroll: { padding: 12, gap: 8 },
    empty: { textAlign: 'center', color: '#888', marginTop: 40, fontSize: 14, paddingHorizontal: 24 },
    card: {
        backgroundColor: '#fff',
        borderRadius: 12,
        padding: 12,
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        borderLeftWidth: 5,
        borderLeftColor: '#7a2d8b',
        shadowColor: '#000',
        shadowOpacity: 0.08,
        shadowRadius: 4,
        shadowOffset: { width: 0, height: 2 },
        elevation: 2,
    },
    thumb: { width: 60, height: 85, marginRight: 12 },
    cardInfo: { flex: 1 },
    cardTitle: { fontSize: 15, fontWeight: '800', color: '#222' },
    cardSub: { fontSize: 12, color: '#888', marginTop: 2 },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.78)',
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
    modalBadge: {
        backgroundColor: '#7a2d8b',
        color: '#fff',
        paddingVertical: 4,
        paddingHorizontal: 12,
        borderRadius: 4,
        fontSize: 12,
        fontWeight: '800',
        marginBottom: 16,
        textTransform: 'uppercase',
        overflow: 'hidden',
    },
    modalImage: { width: 220, height: 320, marginBottom: 12 },
    modalSub: { fontSize: 13, color: '#666', marginBottom: 16, fontStyle: 'italic' },
    modalActions: { flexDirection: 'row', gap: 12 },
    actionBtn: {
        paddingVertical: 10,
        paddingHorizontal: 28,
        borderRadius: 8,
        minWidth: 110,
        alignItems: 'center',
    },
    closeBtn: { backgroundColor: '#9e9e9e' },
    deleteBtn: { backgroundColor: '#c14242' },
    btnText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
