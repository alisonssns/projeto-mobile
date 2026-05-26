import { View } from "react-native";
import { Tabs } from "expo-router";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import { GameProvider } from "../contexts/GameContext";
import { useSession } from "../contexts/SessionContext";
import GlobalModals from "../components/GlobalModals";

export default function RootLayout() {
    const { role } = useSession();
    const isHider = role === 'hider';
    const isSeeker = role === 'seeker';

    return (
        <GameProvider>
            <View style={{ flex: 1 }}>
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
            </View>
        </GameProvider>
    );
}
