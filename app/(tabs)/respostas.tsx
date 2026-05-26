import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import { useGame } from '../contexts/GameContext';

export default function RespostasScreen() {
    const { respostas } = useGame();

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={styles.scroll}>
                {respostas.length === 0 ? (
                    <Text style={styles.empty}>
                        Nenhuma resposta ainda. Use uma pergunta para que ela apareça aqui.
                    </Text>
                ) : (
                    respostas.map((r, i) => (
                        <View key={`${r.timestamp}-${i}`} style={[styles.card, { backgroundColor: r.color }]}>
                            <View style={styles.cardHeader}>
                                {r.image ? (
                                    <Image source={r.image} style={styles.thumb} resizeMode="contain" />
                                ) : r.text ? (
                                    <View style={styles.textThumb}>
                                        <Text style={styles.textThumbText}>{r.text}</Text>
                                    </View>
                                ) : (
                                    <View style={styles.thumb} />
                                )}
                                <View style={styles.cardHeaderInfo}>
                                    <Text style={styles.cardTitle}>
                                        {r.categoryTitle}{r.label ? ` (${r.label})` : ''}
                                    </Text>
                                    <Text style={styles.cardDescription} numberOfLines={3}>
                                        {r.description}
                                    </Text>
                                </View>
                            </View>
                            {r.seekerInput ? (
                                <View style={styles.answerBox}>
                                    <Text style={styles.answerLabel}>Resposta do Seeker:</Text>
                                    <Text style={styles.answerText}>{r.seekerInput}</Text>
                                </View>
                            ) : null}
                            <View style={styles.answerBox}>
                                <Text style={styles.answerLabel}>Resposta do Hider:</Text>
                                <Text style={styles.answerText}>{r.answer || '—'}</Text>
                            </View>
                        </View>
                    ))
                )}
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f5f5f5' },
    scroll: { padding: 12, gap: 12 },
    empty: {
        textAlign: 'center',
        color: '#888',
        marginTop: 40,
        fontSize: 14,
        paddingHorizontal: 24,
    },
    card: {
        borderRadius: 12,
        padding: 14,
        gap: 12,
        marginBottom: 12,
    },
    cardHeader: { flexDirection: 'row', alignItems: 'center' },
    cardHeaderInfo: { flex: 1, marginLeft: 12 },
    thumb: { width: 50, height: 50 },
    textThumb: {
        width: 60,
        height: 50,
        justifyContent: 'center',
        alignItems: 'center',
    },
    textThumbText: { color: '#fff', fontSize: 16, fontWeight: '800' },
    cardTitle: { color: '#fff', fontSize: 16, fontWeight: '800' },
    cardDescription: { color: 'rgba(255,255,255,0.92)', fontSize: 12, marginTop: 2 },
    answerBox: {
        backgroundColor: 'rgba(255,255,255,0.95)',
        padding: 10,
        borderRadius: 8,
    },
    answerLabel: { fontSize: 11, color: '#666', fontWeight: '700' },
    answerText: { fontSize: 14, color: '#222', marginTop: 2 },
});
