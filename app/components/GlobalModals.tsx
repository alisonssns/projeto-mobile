import { useEffect, useState } from 'react';
import { View, Text, Image, Modal, Pressable, TouchableOpacity, TextInput, StyleSheet } from 'react-native';
import { useGame } from '../contexts/GameContext';
import { useSession } from '../contexts/SessionContext';
import { CARD_ASSETS } from '../utils/cardsLogic';

export default function GlobalModals() {
    const {
        perguntasPendentes,
        perguntasRespondidas,
        cursesPendentes,
        dismissPergunta,
        dismissResposta,
        dismissCurse,
        submitAnswer,
    } = useGame();

    const { role, findRequest, confirmFound } = useSession();

    const pendente = perguntasPendentes[0];
    const respondida = perguntasRespondidas[0];
    const curse = cursesPendentes[0];
    const foundRequestForHider = role === 'hider' && findRequest ? findRequest : null;

    let modalType: 'found' | 'pendente' | 'respondida' | 'curse' | null = null;
    if (foundRequestForHider) modalType = 'found';
    else if (pendente) modalType = 'pendente';
    else if (respondida) modalType = 'respondida';
    else if (curse) modalType = 'curse';

    const [answerInput, setAnswerInput] = useState('');

    useEffect(() => {
        setAnswerInput('');
    }, [pendente?.id, pendente?.index]);

    const dismiss = () => {
        if (modalType === 'pendente') dismissPergunta();
        else if (modalType === 'respondida') dismissResposta();
        else if (modalType === 'curse') dismissCurse();
    };

    const handleHiderAnswer = async (overrideAnswer?: string) => {
        const answer = overrideAnswer !== undefined ? overrideAnswer : answerInput.trim();
        if (!pendente?.id) {
            dismissPergunta();
            return;
        }
        await submitAnswer(pendente.id, answer);
        dismissPergunta();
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
            <Pressable
                style={styles.backdrop}
                onPress={modalType === 'pendente' || modalType === 'found' ? undefined : dismiss}
            >
                <Pressable style={styles.content} onPress={(e) => e.stopPropagation()}>
                    {modalType === 'found' && foundRequestForHider && (
                        <>
                            <Text style={[styles.badge, { backgroundColor: '#c14242' }]}>Você foi avistado!</Text>
                            <Text style={styles.title}>{foundRequestForHider.seekerName} diz</Text>
                            <Text style={[styles.description, { fontSize: 16, fontStyle: 'normal' }]}>
                                "Encontrei o Hider!"
                            </Text>
                            <Text style={[styles.description, { marginBottom: 16 }]}>
                                Se foi mesmo encontrado, confirme abaixo para encerrar o jogo.
                            </Text>
                            <TouchableOpacity
                                style={[styles.dismissButton, { backgroundColor: '#c14242' }]}
                                onPress={() => { void confirmFound(); }}
                            >
                                <Text style={styles.dismissText}>Fui Encontrado</Text>
                            </TouchableOpacity>
                        </>
                    )}

                    {modalType === 'pendente' && pendente && (
                        <>
                            <Text style={styles.badge}>Pergunta Recebida</Text>
                            {renderPreview(pendente)}
                            <Text style={styles.title}>
                                {pendente.categoryTitle}
                                {pendente.label ? ` (${pendente.label})` : ''}
                            </Text>
                            <Text style={styles.description}>{pendente.description}</Text>
                            {pendente.seekerInput ? (
                                <View style={styles.seekerInputBox}>
                                    <Text style={styles.seekerInputLabel}>Resposta do Seeker:</Text>
                                    <Text style={styles.seekerInputText}>{pendente.seekerInput}</Text>
                                </View>
                            ) : null}
                            {pendente.categoryTitle === 'RADAR' ? (
                                <View style={styles.yesNoRow}>
                                    <TouchableOpacity
                                        style={[styles.yesNoButton, { backgroundColor: '#c14242' }]}
                                        onPress={() => handleHiderAnswer('NÃO')}
                                    >
                                        <Text style={styles.yesNoText}>NÃO</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.yesNoButton, { backgroundColor: '#3d9c5e' }]}
                                        onPress={() => handleHiderAnswer('SIM')}
                                    >
                                        <Text style={styles.yesNoText}>SIM</Text>
                                    </TouchableOpacity>
                                </View>
                            ) : (
                                <>
                                    <TextInput
                                        style={styles.input}
                                        value={answerInput}
                                        onChangeText={setAnswerInput}
                                        placeholder="Sua resposta"
                                        placeholderTextColor="#aaa"
                                    />
                                    <TouchableOpacity
                                        style={[styles.dismissButton, { backgroundColor: pendente.color }]}
                                        onPress={() => handleHiderAnswer()}
                                    >
                                        <Text style={styles.dismissText}>Responder</Text>
                                    </TouchableOpacity>
                                </>
                            )}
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
                            <TouchableOpacity style={styles.dismissButton} onPress={dismiss}>
                                <Text style={styles.dismissText}>OK</Text>
                            </TouchableOpacity>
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
                            <TouchableOpacity style={[styles.dismissButton, { backgroundColor: '#7a2d8b' }]} onPress={dismiss}>
                                <Text style={styles.dismissText}>OK</Text>
                            </TouchableOpacity>
                        </>
                    )}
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
    input: {
        width: '100%',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        paddingHorizontal: 12,
        paddingVertical: 10,
        fontSize: 14,
        color: '#222',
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
    seekerInputBox: {
        backgroundColor: '#fff8e1',
        borderLeftWidth: 4,
        borderLeftColor: '#ffb22f',
        padding: 12,
        borderRadius: 8,
        width: '100%',
        marginBottom: 12,
    },
    seekerInputLabel: { fontSize: 11, color: '#a07000', fontWeight: '800', textTransform: 'uppercase' },
    seekerInputText: { fontSize: 15, color: '#222', marginTop: 4, fontWeight: '600' },
    yesNoRow: { flexDirection: 'row', gap: 12, width: '100%' },
    yesNoButton: {
        flex: 1,
        paddingVertical: 14,
        borderRadius: 8,
        alignItems: 'center',
    },
    yesNoText: { color: '#fff', fontWeight: '800', fontSize: 18, letterSpacing: 1 },
    curseImage: { width: 220, height: 320, marginBottom: 12 },
    dismissButton: {
        backgroundColor: '#4a90e2',
        paddingVertical: 10,
        paddingHorizontal: 32,
        borderRadius: 8,
    },
    dismissText: { color: '#fff', fontWeight: '700', fontSize: 14 },
});
