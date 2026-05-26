import { useEffect } from 'react';
import * as Location from 'expo-location';
import { useSession } from '../contexts/SessionContext';

const INTERVAL_MS = 60_000;

export default function LocationSync() {
    const { sessionId, status, updateLocation } = useSession();

    useEffect(() => {
        if (!sessionId || status !== 'playing') return;

        let cancelled = false;
        let intervalId: ReturnType<typeof setInterval> | null = null;

        async function start() {
            try {
                const { status: perm } = await Location.requestForegroundPermissionsAsync();
                if (perm !== 'granted' || cancelled) return;

                const ping = async () => {
                    if (cancelled) return;
                    try {
                        const pos = await Location.getCurrentPositionAsync({
                            accuracy: Location.Accuracy.Balanced,
                        });
                        if (cancelled) return;
                        await updateLocation(pos.coords.latitude, pos.coords.longitude);
                    } catch (err) {
                        console.warn('[LocationSync] ping error', err);
                    }
                };

                await ping();
                if (cancelled) return;
                intervalId = setInterval(ping, INTERVAL_MS);
            } catch (err) {
                console.warn('[LocationSync] setup error', err);
            }
        }

        start();

        return () => {
            cancelled = true;
            if (intervalId) clearInterval(intervalId);
        };
    }, [sessionId, status, updateLocation]);

    return null;
}
