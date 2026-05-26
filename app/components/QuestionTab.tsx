import { View, Text, Image, TouchableOpacity, Modal, Pressable, StyleSheet, TextInput } from "react-native";
import { useEffect, useState } from "react";
import type { QuestionItem } from "../utils/questionsLogic";
import { useGame } from "../contexts/GameContext";

type Props = {
    title: string;
    subTitle: string;
    questions: QuestionItem[];
    color: string;
    page_image: any;
};

export default function QuestionTab({ title, subTitle, questions, color, page_image }: Props) {
    const [selected, setSelected] = useState<number | null>(null);
    const [inputValue, setInputValue] = useState("");
    const { isQuestionUsed, useQuestion } = useGame();

    useEffect(() => {
        setInputValue("");
    }, [selected]);

    const handleUsar = async () => {
        if (selected === null) return;
        const item = questions[selected];
        const idx = selected;
        setSelected(null);
        await useQuestion({
            categoryTitle: title,
            color,
            index: idx,
            image: item.image,
            text: item.text,
            label: item.label,
            description: item.description,
            answer: inputValue,
            timestamp: Date.now(),
        });
    };

    return (
        <View style={{ width: "90%", gap: 20 }}>
            <View style={{ flexDirection: "row", gap: 20 }}>
                <View style={{ padding: 20, backgroundColor: color }}>
                    <Image source={page_image} style={{ width: 40, height: 40 }} />
                </View>
                <View style={{ flexDirection: 'column', justifyContent: 'space-between' }}>
                    <Text style={{ fontSize: 30, fontWeight: 'bold' }}>{title}</Text>
                    <Text style={{ fontSize: 22 }}>{subTitle}</Text>
                </View>
            </View>
            <View style={{ width: '100%', height: 5, borderWidth: 3, borderColor: color }}></View>
            <View style={{ flexWrap: 'wrap', flexDirection: "row", justifyContent: 'space-between', gap: 20 }}>
                {questions.map((item, index) => {
                    const used = isQuestionUsed(title, index);
                    return (
                        <TouchableOpacity
                            key={index}
                            activeOpacity={0.7}
                            onPress={() => !used && setSelected(index)}
                            disabled={used}
                            style={used ? styles.boxDisabled : undefined}
                        >
                            <View style={[styles.questionBox, { backgroundColor: color }]}>
                                {item.image ? (
                                    <Image source={item.image} style={styles.questionImage} resizeMode="contain" />
                                ) : item.text ? (
                                    <View style={styles.questionTextWrapper}>
                                        <Text style={styles.questionText}>{item.text}</Text>
                                    </View>
                                ) : (
                                    <View style={styles.questionImage} />
                                )}
                                {item.label && (
                                    <Text style={styles.cornerLabel}>{item.label}</Text>
                                )}
                            </View>
                        </TouchableOpacity>
                    );
                })}
            </View>

            <Modal
                visible={selected !== null}
                transparent
                animationType="fade"
                onRequestClose={() => setSelected(null)}
            >
                <Pressable style={styles.backdrop} onPress={() => setSelected(null)}>
                    <Pressable style={styles.modalContent} onPress={(e) => e.stopPropagation()}>
                        {selected !== null && (
                            <>
                                <View style={[styles.modalImageWrapper, { backgroundColor: color }]}>
                                    {questions[selected].image ? (
                                        <Image
                                            source={questions[selected].image}
                                            style={styles.modalImage}
                                            resizeMode="contain"
                                        />
                                    ) : questions[selected].text ? (
                                        <View style={styles.modalTextWrapper}>
                                            <Text style={styles.modalText}>{questions[selected].text}</Text>
                                        </View>
                                    ) : (
                                        <View style={styles.modalImage} />
                                    )}
                                </View>
                                <Text style={styles.modalTitle}>
                                    {title} #{selected + 1}
                                    {questions[selected].label ? ` (${questions[selected].label})` : ''}
                                </Text>
                                <Text style={styles.modalDescription}>
                                    {questions[selected].description}
                                </Text>
                                {questions[selected].hasInput && (
                                    <TextInput
                                        style={styles.input}
                                        value={inputValue}
                                        onChangeText={setInputValue}
                                        placeholder={questions[selected].inputPlaceholder || "Sua resposta"}
                                        placeholderTextColor="#aaa"
                                    />
                                )}
                                <View style={styles.modalActions}>
                                    <TouchableOpacity
                                        style={[styles.actionButton, styles.closeButton]}
                                        onPress={() => setSelected(null)}
                                    >
                                        <Text style={styles.buttonText}>Fechar</Text>
                                    </TouchableOpacity>
                                    <TouchableOpacity
                                        style={[styles.actionButton, { backgroundColor: color }]}
                                        onPress={handleUsar}
                                    >
                                        <Text style={styles.buttonText}>Usar</Text>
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
    questionBox: {
        padding: 20,
        position: 'relative',
    },
    boxDisabled: {
        opacity: 0.25,
    },
    questionImage: {
        width: 40,
        height: 40,
    },
    questionTextWrapper: {
        minWidth: 40,
        height: 40,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 4,
    },
    questionText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '800',
    },
    cornerLabel: {
        position: 'absolute',
        bottom: 2,
        right: 4,
        color: '#fff',
        fontSize: 20,
        fontWeight: '800',
    },
    backdrop: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.75)',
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
    modalImageWrapper: {
        padding: 24,
        marginBottom: 16,
        borderRadius: 8,
    },
    modalImage: {
        width: 100,
        height: 100,
    },
    modalTextWrapper: {
        minWidth: 100,
        height: 100,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 8,
    },
    modalText: {
        color: '#fff',
        fontSize: 36,
        fontWeight: '800',
    },
    modalTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#222',
        textAlign: 'center',
    },
    modalDescription: {
        fontSize: 14,
        color: '#666',
        marginTop: 4,
        marginBottom: 12,
        textAlign: 'center',
        fontStyle: 'italic',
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
        marginBottom: 16,
    },
    modalActions: {
        flexDirection: 'row',
        gap: 12,
    },
    actionButton: {
        paddingVertical: 10,
        paddingHorizontal: 28,
        borderRadius: 8,
        minWidth: 110,
        alignItems: 'center',
    },
    closeButton: {
        backgroundColor: '#9e9e9e',
    },
    buttonText: {
        color: '#fff',
        fontWeight: '700',
        fontSize: 14,
    },
});
