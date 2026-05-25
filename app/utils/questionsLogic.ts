export type QuestionItem = {
    image?: any;
    text?: string;
    label?: string;
    description: string;
    hasInput?: boolean;
    inputPlaceholder?: string;
};

const PLACEHOLDER = "esperando preenchimento";

export const MATCHING_QUESTIONS: QuestionItem[] = [
    { image: require("../../assets/questions/matching/airport.png"), description: "O Aeroporto mais perto de você é o mesmo que o meu?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/map.png"), label: "1", description: "O Mapa 1 mais perto de você é o mesmo que o meu?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/bus-stop.png"), description: "O Ponto de Ônibus mais perto de você é o mesmo que o meu?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/bag.png"), description: "A Bolsa mais perto de você é a mesma que a minha?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/map.png"), label: "2", description: "O Mapa 2 mais perto de você é o mesmo que o meu?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/map.png"), label: "A", description: "O Mapa A mais perto de você é o mesmo que o meu?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/park.png"), description: "O Parque mais perto de você é o mesmo que o meu?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/map.png"), label: "3", description: "O Mapa 3 mais perto de você é o mesmo que o meu?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/front-of-bus.png"), label: "A", description: "A Frente do Ônibus A mais perto de você é a mesma que a minha?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/language.png"), description: "O Idioma mais perto de você é o mesmo que o meu?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/map.png"), label: "4", description: "O Mapa 4 mais perto de você é o mesmo que o meu?", hasInput: true, inputPlaceholder: "Sua resposta" },
    { image: require("../../assets/questions/matching/island-with-palm-trees.png"), description: "A Ilha mais perto de você é a mesma que a minha?", hasInput: true, inputPlaceholder: "Sua resposta" },
];

export const THERMOMETER_QUESTIONS: QuestionItem[] = [
    { image: require("../../assets/questions/thermometer/T2KM.png"), description: PLACEHOLDER },
    { image: require("../../assets/questions/thermometer/T4KM.png"), description: PLACEHOLDER },
    { image: require("../../assets/questions/thermometer/T8KM.png"), description: PLACEHOLDER },
    { image: require("../../assets/questions/thermometer/T14KM.png"), description: PLACEHOLDER },
];

export const RADAR_QUESTIONS: QuestionItem[] = [
    { text: "500 M", description: "Você está a 500 M de distância de mim?" },
    { text: "1 KM", description: "Você está a 1 KM de distância de mim?" },
    { text: "2 KM", description: "Você está a 2 KM de distância de mim?" },
    { text: "4 KM", description: "Você está a 4 KM de distância de mim?" },
    { text: "6 KM", description: "Você está a 6 KM de distância de mim?" },
    { text: "8 KM", description: "Você está a 8 KM de distância de mim?" },
    { text: "10 KM", description: "Você está a 10 KM de distância de mim?" },
    { text: "15 KM", description: "Você está a 15 KM de distância de mim?" },
    { text: "20 KM", description: "Você está a 20 KM de distância de mim?" },
    { text: "40 KM", description: "Você está a 40 KM de distância de mim?" },
    { text: "????", description: "Você está a ???? de distância de mim?", hasInput: true, inputPlaceholder: "Distância" },
];

export const PHOTOS_QUESTIONS: QuestionItem[] = [
    { image: require("../../assets/questions/photos/building.png"), description: "pedir uma foto de Prédio para o hider." },
    { image: require("../../assets/questions/photos/cloud.png"), description: "pedir uma foto de Céu para o hider." },
    { image: require("../../assets/questions/photos/fastfood.png"), description: "pedir uma foto de Fast Food para o hider." },
    { image: require("../../assets/questions/photos/hook.png"), description: "pedir uma foto de Estrutura para o hider." },
    { image: require("../../assets/questions/photos/park.png"), description: "pedir uma foto de Parque para o hider." },
    { image: require("../../assets/questions/photos/profile-picture.png"), description: "pedir uma foto de Selfie para o hider." },
    { image: require("../../assets/questions/photos/residential.png"), description: "pedir uma foto de Dois Prédios para o hider." },
    { image: require("../../assets/questions/photos/restaurant.png"), description: "pedir uma foto de Interior de um Restaurante para o hider." },
    { image: require("../../assets/questions/photos/tree.png"), description: "pedir uma foto de Árvore para o hider." },
    { image: require("../../assets/questions/photos/dumbbell.png"), description: "pedir uma foto de Academia para o hider." },
];

export function emptyQuestions(count: number): QuestionItem[] {
    return Array.from({ length: count }, () => ({ description: PLACEHOLDER }));
}
