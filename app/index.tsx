import { router } from "expo-router";
import { Image, Pressable, Text, View, Alert, TextInput, StyleSheet } from "react-native";
import { useState } from 'react';
import { useSession, Role } from './contexts/SessionContext';

export default function Index() {
    const [codigoSala, setCodigoSala] = useState('');
    const [nome, setNome] = useState('');
    const [joinRole, setJoinRole] = useState<Role>('seeker');
    const { createSession, joinSession } = useSession();

    const validarNome = () => {
        if (!nome.trim()) {
            Alert.alert('Atenção', 'Digite seu nome.');
            return false;
        }
        return true;
    };

    const handleCriar = async () => {
        if (!validarNome()) return;
        const id = await createSession(nome.trim());
        if (id) {
            Alert.alert('Sala criada', `Código: ${id}\nVocê é o Hider.`);
            router.push('/(tabs)/mapa');
        } else {
            Alert.alert('Erro', 'Não foi possível criar a sala.');
        }
    };

    const handleEntrar = async () => {
        if (!validarNome()) return;
        const id = codigoSala.trim().toUpperCase();
        if (id.length !== 6) {
            Alert.alert('Atenção', 'Código deve ter 6 caracteres.');
            return;
        }
        const ok = await joinSession(id, nome.trim(), joinRole);
        if (ok) {
            router.push('/(tabs)/mapa');
        } else {
            Alert.alert('Erro', 'Sala inexistente ou erro ao entrar.');
        }
    };

    return (
        <View style={styles.container}>
            <Image
                source={require('../assets/images/hideseek.png')}
                resizeMode="contain"
                style={styles.logo}
            />

            <TextInput
                style={styles.input}
                placeholder="Seu nome"
                value={nome}
                onChangeText={setNome}
            />

            <Pressable onPress={handleCriar} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Criar Sala (Hider)</Text>
            </Pressable>

            <View style={styles.divider} />

            <TextInput
                style={styles.input}
                placeholder="Código da Sala"
                maxLength={6}
                value={codigoSala}
                onChangeText={setCodigoSala}
                autoCapitalize="characters"
            />

            <View style={styles.roleRow}>
                <Pressable
                    onPress={() => setJoinRole('seeker')}
                    style={[styles.roleBtn, joinRole === 'seeker' && styles.roleActive]}
                >
                    <Text style={[styles.roleText, joinRole === 'seeker' && styles.roleTextActive]}>Seeker</Text>
                </Pressable>
                <Pressable
                    onPress={() => setJoinRole('hider')}
                    style={[styles.roleBtn, joinRole === 'hider' && styles.roleActive]}
                >
                    <Text style={[styles.roleText, joinRole === 'hider' && styles.roleTextActive]}>Hider</Text>
                </Pressable>
            </View>

            <Pressable onPress={handleEntrar} style={styles.primaryButton}>
                <Text style={styles.primaryButtonText}>Entrar na Sala</Text>
            </Pressable>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 24,
        gap: 10,
    },
    logo: { width: 220, height: 220, marginBottom: 8 },
    input: {
        width: '100%',
        borderWidth: 1,
        borderColor: '#ccc',
        borderRadius: 8,
        padding: 12,
        fontSize: 14,
        backgroundColor: '#fff',
    },
    primaryButton: {
        backgroundColor: '#466cbc',
        paddingVertical: 12,
        borderRadius: 10,
        width: '100%',
        alignItems: 'center',
    },
    primaryButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
    divider: {
        width: '100%',
        height: 1,
        backgroundColor: '#ddd',
        marginVertical: 8,
    },
    roleRow: { flexDirection: 'row', gap: 10, width: '100%' },
    roleBtn: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 8,
        borderWidth: 2,
        borderColor: '#466cbc',
        alignItems: 'center',
    },
    roleActive: { backgroundColor: '#466cbc' },
    roleText: { color: '#466cbc', fontWeight: '700' },
    roleTextActive: { color: '#fff' },
});
