import React, { createContext, useCallback, useContext, useEffect, useState, ReactNode } from 'react';
import { ref, set, get, update, child, onValue, push, remove } from 'firebase/database';
import { database } from '../../firebaseConfig';
import { getOrCreatePlayerId } from '../utils/playerId';

export type Role = 'hider' | 'seeker';
export type SessionStatus = 'waiting' | 'playing' | 'finished';

export type RemoteQuestion = {
    id: string;
    categoryTitle: string;
    categoryColor: string;
    index: number;
    askedBy: string;
    seekerInput?: string;
    status: 'pending' | 'answered';
    answer?: string;
    createdAt: number;
};

export type RemoteUsedCard = {
    id: string;
    cardId: number;
    usedBy: string;
    isCurse: boolean;
    timestamp: number;
};

export type RemoteLocation = {
    playerId: string;
    name: string;
    role: Role;
    lat: number;
    lng: number;
    updatedAt: number;
};

export type RemotePlayer = { name: string; role: Role };

export type FindRequest = {
    seekerId: string;
    seekerName: string;
    timestamp: number;
};

type SessionCtx = {
    sessionId: string | null;
    playerId: string | null;
    playerName: string;
    role: Role | null;
    status: SessionStatus;
    hiderTime: number;
    players: Record<string, RemotePlayer>;
    questions: RemoteQuestion[];
    usedCards: RemoteUsedCard[];
    locations: RemoteLocation[];
    findRequest: FindRequest | null;

    createSession: (name: string) => Promise<string | null>;
    joinSession: (id: string, name: string, role: Role) => Promise<boolean>;
    leaveSession: () => Promise<void>;
    startGame: () => Promise<void>;
    claimFound: () => Promise<void>;
    confirmFound: () => Promise<void>;
    askQuestion: (data: { categoryTitle: string; categoryColor: string; index: number; seekerInput?: string }) => Promise<string | null>;
    answerQuestion: (questionId: string, answer: string) => Promise<void>;
    reportUsedCard: (cardId: number, isCurse: boolean) => Promise<string | null>;
    deleteUsedCard: (id: string) => Promise<void>;
    updateLocation: (lat: number, lng: number) => Promise<void>;
};

const SessionContext = createContext<SessionCtx | null>(null);

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';

function genCode(): string {
    let id = '';
    for (let i = 0; i < 6; i++) {
        id += ALPHABET.charAt(Math.floor(Math.random() * ALPHABET.length));
    }
    return id;
}

export function SessionProvider({ children }: { children: ReactNode }) {
    const [sessionId, setSessionId] = useState<string | null>(null);
    const [playerId, setPlayerId] = useState<string | null>(null);
    const [playerName, setPlayerName] = useState('');
    const [role, setRole] = useState<Role | null>(null);
    const [status, setStatus] = useState<SessionStatus>('waiting');
    const [hiderTime, setHiderTime] = useState(300);
    const [players, setPlayers] = useState<Record<string, RemotePlayer>>({});
    const [questions, setQuestions] = useState<RemoteQuestion[]>([]);
    const [usedCards, setUsedCards] = useState<RemoteUsedCard[]>([]);
    const [locations, setLocations] = useState<RemoteLocation[]>([]);
    const [findRequest, setFindRequest] = useState<FindRequest | null>(null);

    useEffect(() => {
        getOrCreatePlayerId().then(setPlayerId);
    }, []);

    useEffect(() => {
        if (!sessionId) {
            setStatus('waiting');
            setPlayers({});
            setQuestions([]);
            setUsedCards([]);
            setLocations([]);
            setFindRequest(null);
            return;
        }

        const sessionRef = ref(database, `sessoes/${sessionId}`);
        const sessionUnsub = onValue(
            sessionRef,
            (snap) => {
                const data = snap.val();
                if (!data) return;
                setStatus((data.status as SessionStatus) || 'waiting');
                setHiderTime(typeof data.hiderTime === 'number' ? data.hiderTime : 300);
                setPlayers(data.jogadores || {});
                setFindRequest(data.findRequest || null);
            },
            (err) => console.error('[Session] listener error', err),
        );

        const questionsRef = ref(database, `sessoes/${sessionId}/perguntas`);
        const questionsUnsub = onValue(
            questionsRef,
            (snap) => {
                const data = snap.val() || {};
                const list: RemoteQuestion[] = Object.entries(data).map(([id, raw]) => {
                    const v = raw as Omit<RemoteQuestion, 'id'>;
                    return { id, ...v };
                });
                list.sort((a, b) => a.createdAt - b.createdAt);
                setQuestions(list);
            },
            (err) => console.error('[Session] perguntas listener error', err),
        );

        const cardsRef = ref(database, `sessoes/${sessionId}/cartas_usadas`);
        const cardsUnsub = onValue(
            cardsRef,
            (snap) => {
                const data = snap.val() || {};
                const list: RemoteUsedCard[] = Object.entries(data).map(([id, raw]) => {
                    const v = raw as Omit<RemoteUsedCard, 'id'>;
                    return { id, ...v };
                });
                list.sort((a, b) => a.timestamp - b.timestamp);
                setUsedCards(list);
            },
            (err) => console.error('[Session] cartas_usadas listener error', err),
        );

        const locationsRef = ref(database, `sessoes/${sessionId}/localizacoes`);
        const locationsUnsub = onValue(
            locationsRef,
            (snap) => {
                const data = snap.val() || {};
                const list: RemoteLocation[] = Object.entries(data).map(([pid, raw]) => {
                    const v = raw as Omit<RemoteLocation, 'playerId'>;
                    return { playerId: pid, ...v };
                });
                setLocations(list);
            },
            (err) => console.error('[Session] localizacoes listener error', err),
        );

        return () => {
            sessionUnsub();
            questionsUnsub();
            cardsUnsub();
            locationsUnsub();
        };
    }, [sessionId]);

    const createSession = useCallback(async (name: string): Promise<string | null> => {
        if (!playerId) return null;
        try {
            const rootRef = ref(database);
            let id = '';
            for (let attempt = 0; attempt < 10; attempt++) {
                const candidate = genCode();
                const snap = await get(child(rootRef, `sessoes/${candidate}`));
                if (!snap.exists()) { id = candidate; break; }
            }
            if (!id) return null;
            await set(ref(database, `sessoes/${id}`), {
                host: playerId,
                status: 'waiting',
                id,
                data: Date.now(),
                hiderTime: 300,
                jogadores: { [playerId]: { name, role: 'hider' } },
            });
            setSessionId(id);
            setPlayerName(name);
            setRole('hider');
            return id;
        } catch {
            return null;
        }
    }, [playerId]);

    const joinSession = useCallback(async (id: string, name: string, joinRole: Role): Promise<boolean> => {
        if (!playerId) return false;
        try {
            const snap = await get(child(ref(database), `sessoes/${id}`));
            if (!snap.exists()) return false;
            await update(ref(database), {
                [`sessoes/${id}/jogadores/${playerId}`]: { name, role: joinRole },
            });
            setSessionId(id);
            setPlayerName(name);
            setRole(joinRole);
            return true;
        } catch {
            return false;
        }
    }, [playerId]);

    const leaveSession = useCallback(async () => {
        if (!sessionId || !playerId) return;
        try {
            await update(ref(database), {
                [`sessoes/${sessionId}/jogadores/${playerId}`]: null,
            });
        } catch {}
        setSessionId(null);
        setRole(null);
    }, [sessionId, playerId]);

    const startGame = useCallback(async () => {
        if (!sessionId) {
            console.warn('[Session] startGame ignored: no session');
            return;
        }
        try {
            await update(ref(database, `sessoes/${sessionId}`), { status: 'playing' });
        } catch (err) {
            console.error('[Session] startGame error', err);
        }
    }, [sessionId]);

    const askQuestion = useCallback(async ({ categoryTitle, categoryColor, index, seekerInput }: { categoryTitle: string; categoryColor: string; index: number; seekerInput?: string }): Promise<string | null> => {
        if (!sessionId || !playerId) {
            console.warn('[Session] askQuestion ignored: sessionId or playerId missing', { sessionId, playerId });
            return null;
        }
        try {
            const newRef = push(ref(database, `sessoes/${sessionId}/perguntas`));
            await set(newRef, {
                categoryTitle,
                categoryColor,
                index,
                askedBy: playerId,
                seekerInput: seekerInput || '',
                status: 'pending',
                createdAt: Date.now(),
            });
            return newRef.key;
        } catch (err) {
            console.error('[Session] askQuestion error', err);
            return null;
        }
    }, [sessionId, playerId]);

    const answerQuestion = useCallback(async (questionId: string, answer: string) => {
        if (!sessionId) {
            console.warn('[Session] answerQuestion ignored: no session');
            return;
        }
        try {
            await update(ref(database, `sessoes/${sessionId}/perguntas/${questionId}`), {
                status: 'answered',
                answer,
            });
        } catch (err) {
            console.error('[Session] answerQuestion error', err);
        }
    }, [sessionId]);

    const claimFound = useCallback(async () => {
        if (!sessionId || !playerId) return;
        const me = players[playerId];
        if (!me) return;
        try {
            await update(ref(database, `sessoes/${sessionId}`), {
                findRequest: {
                    seekerId: playerId,
                    seekerName: me.name,
                    timestamp: Date.now(),
                },
            });
        } catch (err) {
            console.error('[Session] claimFound error', err);
        }
    }, [sessionId, playerId, players]);

    const confirmFound = useCallback(async () => {
        if (!sessionId) return;
        try {
            await update(ref(database, `sessoes/${sessionId}`), {
                status: 'finished',
                findRequest: null,
            });
        } catch (err) {
            console.error('[Session] confirmFound error', err);
        }
    }, [sessionId]);

    const deleteUsedCard = useCallback(async (id: string) => {
        if (!sessionId) return;
        try {
            await remove(ref(database, `sessoes/${sessionId}/cartas_usadas/${id}`));
        } catch (err) {
            console.error('[Session] deleteUsedCard error', err);
        }
    }, [sessionId]);

    const updateLocation = useCallback(async (lat: number, lng: number) => {
        if (!sessionId || !playerId) return;
        const me = players[playerId];
        const effectiveName = me?.name || playerName;
        const effectiveRole = me?.role || role;
        if (!effectiveRole) return;
        try {
            await set(ref(database, `sessoes/${sessionId}/localizacoes/${playerId}`), {
                name: effectiveName,
                role: effectiveRole,
                lat,
                lng,
                updatedAt: Date.now(),
            });
        } catch (err) {
            console.error('[Session] updateLocation error', err);
        }
    }, [sessionId, playerId, players, playerName, role]);

    const reportUsedCard = useCallback(async (cardId: number, isCurse: boolean): Promise<string | null> => {
        if (!sessionId || !playerId) {
            console.warn('[Session] reportUsedCard ignored: sessionId or playerId missing', { sessionId, playerId });
            return null;
        }
        try {
            const newRef = push(ref(database, `sessoes/${sessionId}/cartas_usadas`));
            await set(newRef, {
                cardId,
                usedBy: playerId,
                isCurse,
                timestamp: Date.now(),
            });
            return newRef.key;
        } catch (err) {
            console.error('[Session] reportUsedCard error', err);
            return null;
        }
    }, [sessionId, playerId]);

    const value: SessionCtx = {
        sessionId, playerId, playerName, role, status, hiderTime, players,
        questions, usedCards, locations, findRequest,
        createSession, joinSession, leaveSession, startGame,
        claimFound, confirmFound,
        askQuestion, answerQuestion, reportUsedCard, deleteUsedCard, updateLocation,
    };

    return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
    const ctx = useContext(SessionContext);
    if (!ctx) throw new Error('useSession must be used within SessionProvider');
    return ctx;
}
