import React, { createContext, useCallback, useContext, useState, ReactNode } from 'react';
import { CARD_ASSETS } from '../utils/cardsLogic';

export type AnsweredQuestion = {
    categoryTitle: string;
    color: string;
    index: number;
    image?: any;
    text?: string;
    label?: string;
    description: string;
    answer: string;
    timestamp: number;
};

export type PopupQuestion = {
    categoryTitle: string;
    color: string;
    index: number;
    image?: any;
    text?: string;
    label?: string;
    description: string;
};

export type PopupCurse = {
    cardIndex: number;
};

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
    useCard: (index: number) => void;
    resetCards: () => void;

    useQuestion: (q: AnsweredQuestion) => void;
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
    const [unlockedCards, setUnlockedCards] = useState<number[]>([]);
    const [usedCards, setUsedCards] = useState<number[]>([]);
    const [usedQuestions, setUsedQuestions] = useState<Record<string, number[]>>({});
    const [respostas, setRespostas] = useState<AnsweredQuestion[]>([]);
    const [perguntasPendentes, setPerguntasPendentes] = useState<PopupQuestion[]>([]);
    const [perguntasRespondidas, setPerguntasRespondidas] = useState<AnsweredQuestion[]>([]);
    const [cursesPendentes, setCursesPendentes] = useState<PopupCurse[]>([]);

    const isCardUnlocked = useCallback(
        (i: number) => unlockedCards.includes(i),
        [unlockedCards],
    );
    const isCardUsed = useCallback(
        (i: number) => usedCards.includes(i),
        [usedCards],
    );
    const isQuestionUsed = useCallback(
        (cat: string, i: number) => (usedQuestions[cat] || []).includes(i),
        [usedQuestions],
    );

    const giveRandomCards = useCallback((num: number) => {
        setUnlockedCards((prev) => {
            const lockedIndices = CARD_ASSETS
                .map((_, i) => i)
                .filter((i) => !prev.includes(i));
            if (lockedIndices.length === 0) return prev;
            const shuffled = [...lockedIndices].sort(() => Math.random() - 0.5);
            return [...prev, ...shuffled.slice(0, num)];
        });
    }, []);

    const useCard = useCallback((i: number) => {
        setUsedCards((prev) => (prev.includes(i) ? prev : [...prev, i]));
    }, []);

    const resetCards = useCallback(() => {
        setUnlockedCards([]);
        setUsedCards([]);
    }, []);

    const useQuestion = useCallback((q: AnsweredQuestion) => {
        setUsedQuestions((prev) => ({
            ...prev,
            [q.categoryTitle]: [...(prev[q.categoryTitle] || []), q.index],
        }));
        setRespostas((prev) => [q, ...prev]);
    }, []);

    const resetQuestions = useCallback(() => {
        setUsedQuestions({});
        setRespostas([]);
    }, []);

    const enqueuePergunta = useCallback((q: PopupQuestion) => {
        setPerguntasPendentes((prev) => [...prev, q]);
    }, []);
    const dismissPergunta = useCallback(() => {
        setPerguntasPendentes((prev) => prev.slice(1));
    }, []);

    const enqueueResposta = useCallback((r: AnsweredQuestion) => {
        setPerguntasRespondidas((prev) => [...prev, r]);
    }, []);
    const dismissResposta = useCallback(() => {
        setPerguntasRespondidas((prev) => prev.slice(1));
    }, []);

    const enqueueCurse = useCallback((c: PopupCurse) => {
        setCursesPendentes((prev) => [...prev, c]);
    }, []);
    const dismissCurse = useCallback(() => {
        setCursesPendentes((prev) => prev.slice(1));
    }, []);

    const value: Ctx = {
        unlockedCards,
        usedCards,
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
