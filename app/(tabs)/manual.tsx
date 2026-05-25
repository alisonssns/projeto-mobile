import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
  StatusBar
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialCommunityIcons } from '@expo/vector-icons';

// Ativar LayoutAnimation para Android
if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

// --- TIPAGENS ---
interface Topic {
  title: string;
  content: string;
}

interface Category {
  id: string;
  categoryTitle: string;
  iconName: keyof typeof MaterialCommunityIcons.glyphMap;
  topics: Topic[];
}

// --- DADOS DO MANUAL (Traduzidos para PT-BR) ---
const MANUAL_DATA: Category[] = [
  {
    id: '1',
    categoryTitle: 'Guia de Início Rápido',
    iconName: 'rocket-launch',
    topics: [
      { title: 'Escolhendo o Tamanho do Jogo', content: 'Defina a duração e a escala geográfica de acordo com o tempo disponível e a experiência dos jogadores.' },
      { title: 'Criando Equipes', content: 'O jogo divide-se em um Escondido (Hider) e uma equipe de Procuradores (Seekers). Papéis devem estar bem definidos.' },
      { title: 'Configurando o Mapa', content: 'Estabeleça os limites de jogo. Todos os jogadores devem acessar o mesmo mapa compartilhado.' },
      { title: 'Início da Rodada', content: 'O Escondido ganha um "head start" (tempo de vantagem) para viajar até sua zona de esconderijo antes dos Procuradores começarem.' },
      { title: 'Zonas de Esconderijo', content: 'O Escondido deve escolher um local na zona permitida que cumpra as regras de acesso público.' },
      { title: 'Fazendo Perguntas', content: 'Os Procuradores usam perguntas para afunilar a busca. Cada pergunta tem regras estritas de formulação e custo.' },
      { title: 'O Deck do Escondido', content: 'O Escondido ganha recursos que podem ser usados para comprar cartas de bônus, powerups ou lançar maldições (curses).' },
      { title: 'O Fim do Jogo', content: 'A rodada termina quando o Escondido é capturado (pego no mesmo meio de transporte ou tocado) ou quando o tempo acaba.' },
      { title: 'Rotação de Rodadas', content: 'Após uma captura, os papéis rotacionam. Quem estava procurando passa a se esconder.' },
    ],
  },
  {
    id: '2',
    categoryTitle: 'Configurando seu Mapa',
    iconName: 'map-marker-radius',
    topics: [
      { title: 'Escolhendo o Sistema de Transporte', content: 'O jogo brilha no transporte público. Avalie trens, ônibus e metrôs disponíveis na região.' },
      { title: 'Definindo as Bordas do Mapa', content: 'Crie um polígono claro. Sair das fronteiras resulta em penalidades ou desclassificação.' },
      { title: 'Períodos de Descanso', content: 'É obrigatório definir horários de descanso (geralmente à noite) onde a movimentação e o jogo pausam.' },
      { title: 'Encerrando seu Jogo', content: 'Defina as condições exatas para captura física, como tocar no ombro ou estar no mesmo vagão/ônibus.' },
    ],
  },
  {
    id: '3',
    categoryTitle: 'Procurando (Seekers)',
    iconName: 'radar',
    topics: [
      { title: 'Nota sobre Apps de Mapas', content: 'Usem Google Maps ou similar, mas o compartilhamento de localização em tempo real é proibido, a menos que uma carta mande.' },
      { title: 'Perguntas de Correspondência', content: 'Perguntas que buscam uma característica exata do local (ex: "Você está num raio de 1km de uma farmácia?").' },
      { title: 'Perguntas de Medição', content: 'Pedem distâncias exatas (ex: "Qual a distância até a estação de trem mais próxima?").' },
      { title: 'Perguntas de Radar', content: 'O Escondido indica a direção geral em relação a um ponto de referência específico.' },
      { title: 'Perguntas de Termômetro', content: 'Indicam se os Procuradores estão ficando "mais quentes" ou "mais frios" em relação ao alvo.' },
      { title: 'Perguntas de Foto', content: 'O Escondido manda uma foto do que está vendo (pode usar filtros se as cartas permitirem).' },
      { title: 'Perguntas de Tentáculo', content: 'Perguntas em cadeia que se expandem a partir de um ponto central definido no mapa.' },
    ],
  },
  {
    id: '4',
    categoryTitle: 'Escondendo (Hiders)',
    iconName: 'eye-off',
    topics: [
      { title: 'Zonas e Pontos de Esconderijo', content: 'Devem ser públicos, legais e acessíveis. Não é permitido se esconder em casas ou áreas restritas.' },
      { title: 'Bônus de Tempo', content: 'Ficar no mesmo local por muito tempo gera moedas/recursos extras para o Escondido.' },
      { title: 'Powerups e Maldições', content: 'Cartas que o Escondido pode jogar para ganhar vantagens de mobilidade ou atrapalhar (amaldiçoar) os Seekers.' },
      { title: 'Personalizando o Deck', content: 'Equilibre o deck de cartas antes do jogo para garantir que não fique nem muito fácil, nem muito impossível.' },
    ],
  },
  {
    id: '5',
    categoryTitle: 'Dicas Gerais e Design Experimental',
    iconName: 'flask',
    topics: [
      { title: 'Dicas Gerais', content: 'Mantenha a comunicação clara, não quebre regras de trânsito e respeite os locais públicos.' },
      { title: 'Carros vs A pé', content: 'Regras alternativas caso o jogo não possa depender exclusivamente de transporte público.' },
      { title: 'Múltiplas Equipes', content: 'Para grupos maiores, usar duas equipes de Seekers competindo para ver quem captura o Hider primeiro.' },
      { title: 'Global Hide and Seek', content: 'Variações para escalar o jogo em nível intermunicipal, estadual ou internacional.' },
    ],
  },
];

// --- COMPONENTE DO ACCORDION ---
const CategoryItem = ({ category }: { category: Category }) => {
  const [expanded, setExpanded] = useState(false);

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);
  };

  return (
    <View style={styles.categoryContainer}>
      <TouchableOpacity 
        style={styles.categoryHeader} 
        onPress={toggleExpand}
        activeOpacity={0.7}
      >
        <View style={styles.headerTitleContainer}>
          <MaterialCommunityIcons name={category.iconName} size={24} color="#5D8AA8" />
          <Text style={styles.categoryTitle}>{category.categoryTitle}</Text>
        </View>
        <MaterialCommunityIcons 
          name={expanded ? 'chevron-up' : 'chevron-down'} 
          size={24} 
          color="#5D8AA8" 
        />
      </TouchableOpacity>

      {expanded && (
        <View style={styles.topicsContainer}>
          {category.topics.map((topic, index) => (
            <View key={index} style={styles.topicCard}>
              <Text style={styles.topicTitle}>{topic.title}</Text>
              <Text style={styles.topicContent}>{topic.content}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
};

// --- TELA PRINCIPAL ---
export default function ManualScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="dark-content" backgroundColor="#F4F7FB" />

      {/* Cabeçalho Fixo */}
      <View style={styles.header}>
        <Text style={styles.headerMainTitle}>Manual</Text>
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {MANUAL_DATA.map((category) => (
          <CategoryItem key={category.id} category={category} />
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

// --- ESTILOS ---
const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F4F7FB', // Fundo leve e claro
  },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
    backgroundColor: '#F4F7FB',
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8CA1B6',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  headerMainTitle: {
    fontSize: 28,
    fontWeight: '800',
    color: '#2C3E50',
    marginTop: 4,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 40,
  },
  categoryContainer: {
    marginBottom: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#A0B2C6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  headerTitleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  categoryTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#34495E',
    marginLeft: 12,
  },
  topicsContainer: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: '#FAFCFF',
  },
  topicCard: {
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 12,
    marginTop: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#89CFF0', // Azul claro/bebê
    shadowColor: '#A0B2C6',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 1,
  },
  topicTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#2C3E50',
    marginBottom: 6,
  },
  topicContent: {
    fontSize: 14,
    lineHeight: 22,
    color: '#5D6D7E',
  },
});