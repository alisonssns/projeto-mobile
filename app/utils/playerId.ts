import AsyncStorage from '@react-native-async-storage/async-storage';

const PLAYER_ID_KEY = '@hideseek:playerId';

function generateId(): string {
    return 'p_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export async function getOrCreatePlayerId(): Promise<string> {
    try {
        const existing = await AsyncStorage.getItem(PLAYER_ID_KEY);
        if (existing) return existing;
        const fresh = generateId();
        await AsyncStorage.setItem(PLAYER_ID_KEY, fresh);
        return fresh;
    } catch {
        return generateId();
    }
}
