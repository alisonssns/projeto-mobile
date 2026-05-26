import { View, Text } from "react-native";
import { Tabs } from "expo-router";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { GameProvider } from "../contexts/GameContext";
import { useSession } from "../contexts/SessionContext";
import GlobalModals from "../components/GlobalModals";
import PreGameOverlay from "../components/PreGameOverlay";
import LocationSync from "../components/LocationSync";

export default function RootLayout() {
    const { role, sessionId } = useSession();
    const isHider = role === 'hider';
    const isSeeker = role === 'seeker';

    return (
        <GameProvider>
            <View style={{ flex: 1 }}>
                {sessionId && (
                    <View
                        style={{
                            backgroundColor: isHider ? '#253141' : '#466cbc',
                            paddingTop: 36,
                            paddingBottom: 6,
                            paddingHorizontal: 12,
                            flexDirection: 'row',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12 }}>
                            Sala: {sessionId}
                        </Text>
                        <Text style={{ color: '#fff', fontWeight: '700', fontSize: 12, textTransform: 'uppercase' }}>
                            {role}
                        </Text>
                    </View>
                )}
                <Tabs>
                    <Tabs.Screen
                        name="mapa"
                        options={{
                            title: "Mapa",
                            headerShown: true,
                            tabBarIcon: () => <FontAwesome6 name="map" size={24} color="#727272" />,
                        }}
                    />
                    <Tabs.Screen
                        name="perguntas"
                        options={{
                            title: "Perguntas",
                            headerShown: true,
                            href: isHider ? null : "/perguntas",
                            tabBarIcon: () => <FontAwesome6 name="question" size={24} color="#727272" />,
                        }}
                    />
                    <Tabs.Screen
                        name="respostas"
                        options={{
                            title: "Respostas",
                            headerShown: true,
                            tabBarIcon: () => <FontAwesome6 name="reply" size={24} color="#727272" />,
                        }}
                    />
                    <Tabs.Screen
                        name="deck"
                        options={{
                            title: "Cartas",
                            headerShown: true,
                            href: isSeeker ? null : "/deck",
                            tabBarIcon: () => <MaterialCommunityIcons name="cards" size={24} color="#727272" />,
                        }}
                    />
                    <Tabs.Screen
                        name="manual"
                        options={{
                            title: "Manual",
                            headerShown: false,
                            tabBarIcon: () => <FontAwesome6 name="book" size={24} color="#727272" />,
                        }}
                    />
                </Tabs>
                <GlobalModals />
                <PreGameOverlay />
                <LocationSync />
            </View>
        </GameProvider>
    );
}
