import { Stack, Tabs } from "expo-router";
import FontAwesome6 from "@expo/vector-icons/FontAwesome6";
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';

export default function RootLayout() {
    return (
        <Tabs>
            <Tabs.Screen
                name="mapa"
                options={{
                    title: "Mapa",
                    headerShown: true,
                    tabBarIcon: ({ color, size }) => {
                        return <FontAwesome6 name="map" size={24} color="#727272" />;
                    },
                }}
            />
            <Tabs.Screen
                name="perguntas"
                options={{
                    title: "Perguntas",
                    headerShown: true,
                    tabBarIcon: ({ color, size }) => {
                        return (
                            <FontAwesome6 name="question" size={24} color="#727272" />
                        );
                    },
                }}
            />
            <Tabs.Screen
                name="deck"
                options={{
                    title: "Cartas",
                    headerShown: true,
                    tabBarIcon: ({ color, size }) => {
                        return (
                            <MaterialCommunityIcons name="cards" size={24} color="#727272" />
                        );
                    },
                }}
            />
            <Tabs.Screen
                name="manual"
                options={{
                    title: "Manual",
                    headerShown: false,
                    tabBarIcon: ({ color, size }) => {
                        return (
                            <FontAwesome6 name="book" size={24} color="#727272" />
                        );
                    },
                }}
            />
        </Tabs>
    );
}
