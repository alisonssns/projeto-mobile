import { Modal, View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';
import { useSession } from '../contexts/SessionContext';

export default function PreGameOverlay() {
    const { sessionId, role, status, players, startGame } = useSession();
    const visible = !!sessionId && status === 'waiting';
    const isHider = role === 'hider';

    const playerList = Object.entries(players).map(([id, p]) => ({ id, ...p }));
    const hiderCount = playerList.filter((p) => p.role === 'hider').length;
    const seekerCount = playerList.filter((p) => p.role === 'seeker').length;

    return (
        <Modal visible={visible} transparent={false} animationType="fade">
            <View style={styles.container}>
                <Text style={styles.label}>Sala</Text>
                <Text style={styles.code}>{sessionId}</Text>

                <View style={styles.roleBadge}>
                    <Text style={styles.roleBadgeText}>
                        Você é {isHider ? 'o HIDER' : 'um SEEKER'}
                    </Text>
                </View>

                <Text style={styles.sectionTitle}>
                    Jogadores ({playerList.length}) — {hiderCount} hider, {seekerCount} seeker
                </Text>

                <ScrollView style={styles.playerScroll} contentContainerStyle={{ paddingBottom: 8 }}>
                    {playerList.map((p) => (
                        <View
                            key={p.id}
                            style={[
                                styles.playerRow,
                                { borderLeftColor: p.role === 'hider' ? '#253141' : '#466cbc' },
                            ]}
                        >
                            <Text style={styles.playerName}>{p.name}</Text>
                            <Text
                                style={[
                                    styles.playerRole,
                                    { color: p.role === 'hider' ? '#253141' : '#466cbc' },
                                ]}
                            >
                                {p.role.toUpperCase()}
                            </Text>
                        </View>
                    ))}
                </ScrollView>

                {isHider ? (
                    <TouchableOpacity style={styles.startButton} onPress={startGame}>
                        <Text style={styles.startButtonText}>Iniciar Jogo</Text>
                    </TouchableOpacity>
                ) : (
                    <View style={styles.waitingBox}>
                        <Text style={styles.waitingText}>Aguardando o Hider iniciar o jogo…</Text>
                    </View>
                )}
            </View>
        </Modal>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f4f7fb',
        paddingTop: 80,
        paddingHorizontal: 24,
        paddingBottom: 32,
        alignItems: 'center',
    },
    label: {
        fontSize: 13,
        color: '#8ca1b6',
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1.2,
    },
    code: {
        fontSize: 48,
        fontWeight: '900',
        color: '#2c3e50',
        letterSpacing: 4,
        marginTop: 4,
        marginBottom: 16,
    },
    roleBadge: {
        backgroundColor: '#2c3e50',
        paddingVertical: 8,
        paddingHorizontal: 20,
        borderRadius: 20,
        marginBottom: 24,
    },
    roleBadgeText: { color: '#fff', fontWeight: '800', fontSize: 14 },
    sectionTitle: {
        fontSize: 14,
        color: '#5d6d7e',
        fontWeight: '700',
        alignSelf: 'flex-start',
        marginBottom: 8,
    },
    playerScroll: { width: '100%', flexGrow: 0, maxHeight: 280, marginBottom: 24 },
    playerRow: {
        backgroundColor: '#fff',
        paddingVertical: 12,
        paddingHorizontal: 14,
        borderRadius: 8,
        marginBottom: 8,
        borderLeftWidth: 4,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
    },
    playerName: { fontSize: 15, color: '#222', fontWeight: '600' },
    playerRole: { fontSize: 11, fontWeight: '800' },
    startButton: {
        backgroundColor: '#253141',
        paddingVertical: 14,
        paddingHorizontal: 32,
        borderRadius: 10,
        width: '100%',
        alignItems: 'center',
    },
    startButtonText: { color: '#fff', fontWeight: '800', fontSize: 16 },
    waitingBox: {
        paddingVertical: 14,
        paddingHorizontal: 20,
        borderWidth: 2,
        borderColor: '#466cbc',
        borderRadius: 10,
        width: '100%',
        alignItems: 'center',
    },
    waitingText: { color: '#466cbc', fontWeight: '700', fontSize: 14 },
});
