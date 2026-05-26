import { Stack } from "expo-router";
import { SessionProvider } from "./contexts/SessionContext";

export default function RootLayout() {
  return (
    <SessionProvider>
      <Stack>
        <Stack.Screen name="index" options={{ title: "Home", headerShown: false }} />
        <Stack.Screen name="(tabs)" options={{ title: "Cliente", headerShown: false }} />
      </Stack>
    </SessionProvider>
  );
}
