import { View, Text, Image, Modal, Pressable, TouchableOpacity, StyleSheet } from 'react-native';
import { useGame } from '../contexts/GameContext';
import { CARD_ASSETS } from '../utils/cardsLogic';

export default function GlobalModals() {
    const {
        perguntasPendentes,
        perguntasRespondidas,
        cursesPendentes,
        dismissPergunta,
        dismissResposta,
        dismissCurse,
    } = useGame();

    const pendente = perguntasPendentes[0];
    const respondida = perguntasRespondidas[0];
    const curse = cursesPendentes[0];

    let modalType: 'pendente' | 'respondida' | 'curse' | null = null;
    if (pendente) modalType = 'pendente';
    else if (respondida) modalType = 'respondida';
    else if (curse) modalType = 'curse';

    const dismiss = () => {
        if (modalType === 'pendente') dismissPergunta();
        else if (modalType === 'respondida') dismissResposta();
        else if (modalType === 'curse') dismissCurse();
    };

    const renderPreview = (q: { image?: any; text?: string; label?: string; color: string }) => (
        <View style={[styles.questionPreview, { backgroundColor: q.color }]}>
            {q.image ? (
                <Image source={q.image} style={styles.previewImage} resizeMode="contain" />
            ) : q.text ? (
                <Text style={styles.previewText}>{q.text}</Text>
            ) : null}
            {q.label && <Text style={styles.cornerLabel}>{q.label}</Text>}
        </View>
    );

    return (
        <Modal
            visible={modalType !== null}
            transparent
            animationType="fade"
            onRequestClose={dismiss}
        >
            <Pressable style={styles.backdrop} onPress={dismiss}>
                <Pressable style={styles.content} onPress={(e) => e.stopPropagation()}>
                    {modalType === 'pendente' && pendente && (
                        <>
                            <Text style={styles.badge}>Pergunta Recebida</Text>
                            {renderPreview(pendente)}
                            <Text style={styles.title}>
                                {pendente.categoryTitle}
                                {pendente.label ? ` (${pendente.label})` : ''}
                            </Text>
                            <Text style={styles.description}>{pendente.description}</Text>
                        </>
                    )}

                    {modalType === 'respondida' && respondida && (
                        <>
                            <Text style={styles.badge}>Resposta Recebida</Text>
                            {renderPreview(respondida)}
                            <Text style={styles.title}>
                                {respondida.categoryTitle}
                                {respondida.label ? ` (${respondida.label})` : ''}
                            </Text>
                            <Text style={styles.description}>{respondida.description}</Text>
                            <View style={styles.answerBox}>
                                <Text style={styles.answerLabel}>Resposta:</Text>
                                <Text style={styles.answerText}>{respondida.answer || '—'}</Text>
                            </View>
                        </>
                    )}

                    {modalType === 'curse' && curse && (
                        <>
                            <Text style={[styles.badge, { backgroundColor: '#7a2d8b' }]}>Maldição</Text>
                            <Image
                                source={CARD_ASSETS[curse.cardIndex]}
                                style={styles.curseImage}
                                resizeMode="contain"
                            />
                        </>
                    )}

                    <TouchableOpacity style={styles.dismissButton} onPress={dismiss}>
                        <Text style={styles.dismissText}>OK</Text>
                    </TouchableOpacity>
                </Pressable>
            </Pressable>
        </Modal>
    );
}

const styles = StyleSheet.create({
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.78)',
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
    },
    content: {
        backgroundColor: '#fff',
        borderRadius: 16,
        padding: 20,
        alignItems: 'center',
        width: '100%',
        maxWidth: 360,
    },
    badge: {
        backgroundColor: '#333',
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
    questionPreview: {
        padding: 24,
        borderRadius: 8,
        marginBottom: 12,
        position: 'relative',
    },
    previewImage: { width: 80, height: 80 },
    previewText: {
        color: '#fff',
        fontSize: 28,
        fontWeight: '800',
        minWidth: 80,
        textAlign: 'center',
    },
    cornerLabel: {
        position: 'absolute',
        bottom: 4,
        right: 6,
        color: '#fff',
        fontSize: 18,
        fontWeight: '800',
    },
    title: {
        fontSize: 18,
        fontWeight: '700',
        color: '#222',
        marginBottom: 4,
        textAlign: 'center',
    },
    description: {
        fontSize: 14,
        color: '#666',
        textAlign: 'center',
        fontStyle: 'italic',
        marginBottom: 12,
    },
    answerBox: {
        backgroundColor: '#f5f5f5',
        padding: 12,
        borderRadius: 8,
        width: '100%',
        marginBottom: 12,
    },
    answerLabel: { fontSize: 11, color: '#888', fontWeight: '700' },
    answerText: { fontSize: 16, color: '#222', marginTop: 4 },
    curseImage: { width: 220, height: 320, marginBottom: 12 },
    dismissButton: {
        backgroundColor: '#4a90e2',
        paddingVertical: 10,
        paddingHorizontal: 32,
        borderRadius: 8,
    },
    dismissText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
