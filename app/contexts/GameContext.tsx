import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, ReactNode } from 'react';
import { CARD_ASSETS } from '../utils/cardsLogic';
import {
    MATCHING_QUESTIONS,
    THERMOMETER_QUESTIONS,
    RADAR_QUESTIONS,
    PHOTOS_QUESTIONS,
    QuestionItem,
} from '../utils/questionsLogic';
import { useSession, RemoteQuestion } from './SessionContext';

export type AnsweredQuestion = {
    id?: string;
    categoryTitle: string;
    color: string;
    index: number;
    image?: any;
    text?: string;
    label?: string;
    description: string;
    answer: string;
    seekerInput?: string;
    askedBy?: string;
    timestamp: number;
};

export type PopupQuestion = {
    id?: string;
    categoryTitle: string;
    color: string;
    index: number;
    image?: any;
    text?: string;
    label?: string;
    description: string;
    seekerInput?: string;
};

export type PopupCurse = {
    id?: string;
    cardIndex: number;
};

const QUESTION_BANK: Record<string, { color: string; items: QuestionItem[] }> = {
    MATCHING: { color: '#253141', items: MATCHING_QUESTIONS },
    RADAR: { color: '#ff926b', items: RADAR_QUESTIONS },
    PHOTOS: { color: '#81c7e3', items: PHOTOS_QUESTIONS },
    THERMOMETER: { color: '#ffb22f', items: THERMOMETER_QUESTIONS },
};

function lookupQuestion(categoryTitle: string, index: number): QuestionItem | null {
    const bank = QUESTION_BANK[categoryTitle];
    if (!bank) return null;
    return bank.items[index] || null;
}

function buildPopupFromRemote(rq: RemoteQuestion): PopupQuestion {
    const item = lookupQuestion(rq.categoryTitle, rq.index);
    return {
        id: rq.id,
        categoryTitle: rq.categoryTitle,
        color: rq.categoryColor,
        index: rq.index,
        image: item?.image,
        text: item?.text,
        label: item?.label,
        description: item?.description || '',
        seekerInput: rq.seekerInput,
    };
}

function buildAnsweredFromRemote(rq: RemoteQuestion): AnsweredQuestion {
    const item = lookupQuestion(rq.categoryTitle, rq.index);
    return {
        id: rq.id,
        categoryTitle: rq.categoryTitle,
        color: rq.categoryColor,
        index: rq.index,
        image: item?.image,
        text: item?.text,
        label: item?.label,
        description: item?.description || '',
        answer: rq.answer || '',
        seekerInput: rq.seekerInput,
        askedBy: rq.askedBy,
        timestamp: rq.createdAt,
    };
}

type Ctx = {
    unlockedCards: number[];
    usedCards: number[];
    usedQuestions: Record<string, number[]>;
    respostas: AnsweredQuestion[];
    perguntasPendentes: PopupQuestion[];
    perguntasRespondidas: AnsweredQuestion[];
    cursesPendentes: PopupCurse[];

    isCardUnlocked: (i: number) => boolean;
    isCardUsed: (i: number) => boolean;
    isQuestionUsed: (categoryTitle: string, index: number) => boolean;

    giveRandomCards: (num: number) => void;
    useCard: (index: number) => Promise<void>;
    resetCards: () => void;

    useQuestion: (q: AnsweredQuestion) => Promise<void>;
    submitAnswer: (questionId: string, answer: string) => Promise<void>;
    resetQuestions: () => void;

    enqueuePergunta: (q: PopupQuestion) => void;
    dismissPergunta: () => void;
    enqueueResposta: (r: AnsweredQuestion) => void;
    dismissResposta: () => void;
    enqueueCurse: (c: PopupCurse) => void;
    dismissCurse: () => void;
};

const GameContext = createContext<Ctx | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
    const session = useSession();
    const { role, playerId, questions: remoteQuestions, usedCards: remoteUsedCards, askQuestion, answerQuestion, reportUsedCard } = session;

    const [unlockedCards, setUnlockedCards] = useState<number[]>([]);
    const [localUsedCards, setLocalUsedCards] = useState<number[]>([]);
    const [usedQuestions, setUsedQuestions] = useState<Record<string, number[]>>({});

    const [localPerguntasPendentes, setLocalPerguntasPendentes] = useState<PopupQuestion[]>([]);
    const [localPerguntasRespondidas, setLocalPerguntasRespondidas] = useState<AnsweredQuestion[]>([]);
    const [localCursesPendentes, setLocalCursesPendentes] = useState<PopupCurse[]>([]);

    const [dismissedPendentes, setDismissedPendentes] = useState<Set<string>>(new Set());
    const [dismissedRespondidas, setDismissedRespondidas] = useState<Set<string>>(new Set());
    const [dismissedCurses, setDismissedCurses] = useState<Set<string>>(new Set());

    const remotePerguntasPendentes = useMemo<PopupQuestion[]>(() => {
        if (role !== 'hider') return [];
        return remoteQuestions
            .filter((q) => q.status === 'pending' && !dismissedPendentes.has(q.id))
            .map(buildPopupFromRemote);
    }, [role, remoteQuestions, dismissedPendentes]);

    const remotePerguntasRespondidas = useMemo<AnsweredQuestion[]>(() => {
        if (role !== 'seeker' || !playerId) return [];
        return remoteQuestions
            .filter((q) => q.status === 'answered' && q.askedBy === playerId && !dismissedRespondidas.has(q.id))
            .map(buildAnsweredFromRemote);
    }, [role, playerId, remoteQuestions, dismissedRespondidas]);

    const remoteCursesPendentes = useMemo<PopupCurse[]>(() => {
        if (role !== 'seeker') return [];
        return remoteUsedCards
            .filter((c) => c.isCurse && !dismissedCurses.has(c.id))
            .map((c) => ({ id: c.id, cardIndex: c.cardId }));
    }, [role, remoteUsedCards, dismissedCurses]);

    const respostas = useMemo<AnsweredQuestion[]>(() => {
        const fromRemote = remoteQuestions
            .filter((q) => q.status === 'answered')
            .map(buildAnsweredFromRemote);
        fromRemote.sort((a, b) => b.timestamp - a.timestamp);
        return fromRemote;
    }, [remoteQuestions]);

    const perguntasPendentes = useMemo(
        () => [...remotePerguntasPendentes, ...localPerguntasPendentes],
        [remotePerguntasPendentes, localPerguntasPendentes],
    );
    const perguntasRespondidas = useMemo(
        () => [...remotePerguntasRespondidas, ...localPerguntasRespondidas],
        [remotePerguntasRespondidas, localPerguntasRespondidas],
    );
    const cursesPendentes = useMemo(
        () => [...remoteCursesPendentes, ...localCursesPendentes],
        [remoteCursesPendentes, localCursesPendentes],
    );

    const isCardUnlocked = useCallback((i: number) => unlockedCards.includes(i), [unlockedCards]);
    const isCardUsed = useCallback((i: number) => localUsedCards.includes(i), [localUsedCards]);
    const isQuestionUsed = useCallback(
        (cat: string, i: number) => (usedQuestions[cat] || []).includes(i),
        [usedQuestions],
    );

    const giveRandomCards = useCallback((num: number) => {
        setUnlockedCards((prev) => {
            const lockedIndices = CARD_ASSETS.map((_, i) => i).filter((i) => !prev.includes(i));
            if (lockedIndices.length === 0) return prev;
            const shuffled = [...lockedIndices].sort(() => Math.random() - 0.5);
            return [...prev, ...shuffled.slice(0, num)];
        });
    }, []);

    const processedQuestionsRef = useRef<Set<string>>(new Set());
    const drawInitializedRef = useRef(false);

    useEffect(() => {
        if (role !== 'hider') {
            processedQuestionsRef.current = new Set();
            drawInitializedRef.current = false;
            return;
        }

        if (!drawInitializedRef.current) {
            remoteQuestions.forEach((q) => processedQuestionsRef.current.add(q.id));
            drawInitializedRef.current = true;
            return;
        }

        for (const q of remoteQuestions) {
            if (processedQuestionsRef.current.has(q.id)) continue;
            processedQuestionsRef.current.add(q.id);
            const draws =
                q.categoryTitle === 'MATCHING' ? 1 :
                q.categoryTitle === 'RADAR' ? 2 :
                q.categoryTitle === 'PHOTOS' ? 1 : 0;
            if (draws > 0) {
                giveRandomCards(draws);
            }
        }
    }, [role, remoteQuestions, giveRandomCards]);

    const useCard = useCallback(async (i: number) => {
        setLocalUsedCards((prev) => (prev.includes(i) ? prev : [...prev, i]));
        const isCurse = i >= 12;
        await reportUsedCard(i, isCurse);
    }, [reportUsedCard]);

    const resetCards = useCallback(() => {
        setUnlockedCards([]);
        setLocalUsedCards([]);
    }, []);

    const useQuestion = useCallback(async (q: AnsweredQuestion) => {
        setUsedQuestions((prev) => ({
            ...prev,
            [q.categoryTitle]: [...(prev[q.categoryTitle] || []), q.index],
        }));
        if (session.sessionId) {
            await askQuestion({
                categoryTitle: q.categoryTitle,
                categoryColor: q.color,
                index: q.index,
                seekerInput: q.answer,
            });
        } else {
            setLocalPerguntasRespondidas((prev) => [{ ...q, timestamp: Date.now() }, ...prev]);
        }
    }, [askQuestion, session.sessionId]);

    const submitAnswer = useCallback(async (questionId: string, answer: string) => {
        await answerQuestion(questionId, answer);
    }, [answerQuestion]);

    const resetQuestions = useCallback(() => {
        setUsedQuestions({});
    }, []);

    const enqueuePergunta = useCallback((q: PopupQuestion) => {
        setLocalPerguntasPendentes((prev) => [...prev, q]);
    }, []);
    const dismissPergunta = useCallback(() => {
        const remote = remotePerguntasPendentes[0];
        if (remote && remote.id) {
            setDismissedPendentes((prev) => new Set(prev).add(remote.id!));
        } else if (localPerguntasPendentes.length > 0) {
            setLocalPerguntasPendentes((prev) => prev.slice(1));
        }
    }, [remotePerguntasPendentes, localPerguntasPendentes]);

    const enqueueResposta = useCallback((r: AnsweredQuestion) => {
        setLocalPerguntasRespondidas((prev) => [...prev, r]);
    }, []);
    const dismissResposta = useCallback(() => {
        const remote = remotePerguntasRespondidas[0];
        if (remote && remote.id) {
            setDismissedRespondidas((prev) => new Set(prev).add(remote.id!));
        } else if (localPerguntasRespondidas.length > 0) {
            setLocalPerguntasRespondidas((prev) => prev.slice(1));
        }
    }, [remotePerguntasRespondidas, localPerguntasRespondidas]);

    const enqueueCurse = useCallback((c: PopupCurse) => {
        setLocalCursesPendentes((prev) => [...prev, c]);
    }, []);
    const dismissCurse = useCallback(() => {
        const remote = remoteCursesPendentes[0];
        if (remote && remote.id) {
            setDismissedCurses((prev) => new Set(prev).add(remote.id!));
        } else if (localCursesPendentes.length > 0) {
            setLocalCursesPendentes((prev) => prev.slice(1));
        }
    }, [remoteCursesPendentes, localCursesPendentes]);

    const value: Ctx = {
        unlockedCards,
        usedCards: localUsedCards,
        usedQuestions,
        respostas,
        perguntasPendentes,
        perguntasRespondidas,
        cursesPendentes,
        isCardUnlocked,
        isCardUsed,
        isQuestionUsed,
        giveRandomCards,
        useCard,
        resetCards,
        useQuestion,
        submitAnswer,
        resetQuestions,
        enqueuePergunta,
        dismissPergunta,
        enqueueResposta,
        dismissResposta,
        enqueueCurse,
        dismissCurse,
    };

    return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame() {
    const ctx = useContext(GameContext);
    if (!ctx) throw new Error('useGame must be used within GameProvider');
    return ctx;
}
