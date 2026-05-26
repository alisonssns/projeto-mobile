import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, Button, Alert, Linking, AppState, AppStateStatus } from 'react-native';
import MapView, { Circle, Marker, Polygon, LatLng } from 'react-native-maps';
import * as Location from 'expo-location';
import * as turf from '@turf/turf';
import { carregarLimitesCuritiba, pontoDentroDoPoligono } from '../utils/curitibaBoundary';
import { useSession } from '../contexts/SessionContext';

const CURITIBA_CENTER = { latitude: -25.4284, longitude: -49.2733 };

const OUTER_MASK: LatLng[] = [
  { latitude: -20.0, longitude: -55.0 },
  { latitude: -20.0, longitude: -44.0 },
  { latitude: -30.0, longitude: -44.0 },
  { latitude: -30.0, longitude: -55.0 },
];

export default function MecanicaRadar() {
  const { role, playerId, locations } = useSession();
  const otherPlayers = locations.filter((loc) => {
    if (loc.playerId === playerId) return false;
    if (role === 'seeker' && loc.role === 'hider') return false;
    return true;
  });

  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [foraDaArea, setFora] = useState(false);
  const [carregandoLocalizacao, setCarregando] = useState(true);
  const [limiteCuritiba, setLimite] = useState<LatLng[] | null>(null);
  const [carregandoLimite, setCarregandoLimite] = useState(true);
  const watcherRef = useRef<Location.LocationSubscription | null>(null);
  const appState = useRef(AppState.currentState);

  const RAIO_RADAR_METROS = 500;
  const [radarAtivo, setRadarAtivo] = useState(false);
  const [resposta, setResposta] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      setCarregandoLimite(true);
      const poligono = await carregarLimitesCuritiba();
      setLimite(poligono);
      setCarregandoLimite(false);
    })();
  }, []);

  async function iniciarLocalizacao() {
    setCarregando(true);

    const servicosLigados = await Location.hasServicesEnabledAsync();
    if (!servicosLigados) {
      setCarregando(false);
      Alert.alert(
        'Localização desativada',
        'Ative o GPS do seu dispositivo para jogar.',
        [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      setCarregando(false);
      Alert.alert(
        'Permissão negada',
        'O jogo precisa acessar sua localização para funcionar.',
        [
          { text: 'OK', style: 'cancel' },
          { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
        ],
      );
      return;
    }

    try {
      const posicaoInicial = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const coord = {
        latitude: posicaoInicial.coords.latitude,
        longitude: posicaoInicial.coords.longitude,
      };
      setUserLocation(coord);
      if (limiteCuritiba) {
        setFora(!pontoDentroDoPoligono(coord, limiteCuritiba));
      }

      if (watcherRef.current) {
        watcherRef.current.remove();
      }
      watcherRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          distanceInterval: 5,
          timeInterval: 3000,
        },
        (loc) => {
          const novaCoord = {
            latitude: loc.coords.latitude,
            longitude: loc.coords.longitude,
          };
          setUserLocation(novaCoord);
          if (limiteCuritiba) {
            setFora(!pontoDentroDoPoligono(novaCoord, limiteCuritiba));
          }
        },
      );
    } catch {
      Alert.alert('Erro', 'Não foi possível obter sua localização.');
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    iniciarLocalizacao();

    const sub = AppState.addEventListener('change', (next: AppStateStatus) => {
      if (appState.current.match(/inactive|background/) && next === 'active') {
        iniciarLocalizacao();
      }
      appState.current = next;
    });

    return () => {
      sub.remove();
      if (watcherRef.current) {
        watcherRef.current.remove();
        watcherRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (limiteCuritiba && userLocation) {
      setFora(!pontoDentroDoPoligono(userLocation, limiteCuritiba));
    }
  }, [limiteCuritiba, userLocation]);

  const responderPergunta = () => {
    if (!userLocation) return;
    const pontoSeeker = turf.point([userLocation.longitude, userLocation.latitude]);
    const pontoHider = turf.point([userLocation.longitude, userLocation.latitude]);
    const distanciaMetros = turf.distance(pontoSeeker, pontoHider, { units: 'kilometers' }) * 1000;
    setResposta(
      distanciaMetros <= RAIO_RADAR_METROS
        ? 'ACERTO! O Hider está dentro do radar.'
        : 'ERRO! O Hider está fora do radar.',
    );
    setRadarAtivo(true);
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        showsUserLocation
        initialRegion={{
          ...(userLocation ?? CURITIBA_CENTER),
          latitudeDelta: 0.25,
          longitudeDelta: 0.25,
        }}
      >
        {limiteCuritiba && (
          <>
            <Polygon
              coordinates={OUTER_MASK}
              holes={[limiteCuritiba]}
              fillColor="rgba(255, 0, 0, 0.35)"
              strokeColor="rgba(255, 0, 0, 0.9)"
              strokeWidth={2}
            />
            <Polygon
              coordinates={limiteCuritiba}
              fillColor="rgba(0, 0, 0, 0)"
              strokeColor="rgba(0, 150, 0, 0.9)"
              strokeWidth={3}
            />
          </>
        )}

        {userLocation && (
          <Marker coordinate={userLocation} title="Você" pinColor="blue" />
        )}

        {otherPlayers.map((p) => (
          <Marker
            key={p.playerId}
            coordinate={{ latitude: p.lat, longitude: p.lng }}
            title={p.name}
            description={p.role === 'hider' ? 'HIDER' : 'SEEKER'}
            pinColor={p.role === 'hider' ? 'red' : 'green'}
          />
        ))}

        {radarAtivo && userLocation && (
          <Circle
            center={userLocation}
            radius={RAIO_RADAR_METROS}
            fillColor="rgba(255, 165, 0, 0.4)"
            strokeColor="orange"
          />
        )}
      </MapView>

      <View style={styles.painelDeControle}>
        {carregandoLimite && <Text style={styles.texto}>Carregando limites de Curitiba...</Text>}
        {carregandoLocalizacao && <Text style={styles.texto}>Obtendo localização...</Text>}

        {foraDaArea && (
          <Text style={styles.aviso}>
            Você está fora da área de Curitiba. Volte para o limite verde para jogar.
          </Text>
        )}

        <Text style={styles.texto}>Pergunta: Hider, você está a {RAIO_RADAR_METROS}m de mim?</Text>

        <Button
          title="Hider: Enviar Resposta"
          onPress={responderPergunta}
          disabled={!userLocation || foraDaArea || !limiteCuritiba}
        />

        {resposta && <Text style={styles.resultado}>{resposta}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  painelDeControle: {
    padding: 20,
    backgroundColor: 'white',
    alignItems: 'center',
    gap: 10,
  },
  texto: { fontSize: 16, fontWeight: 'bold', textAlign: 'center' },
  aviso: { fontSize: 14, color: 'red', fontWeight: 'bold', textAlign: 'center' },
  resultado: { fontSize: 18, color: 'red', marginTop: 10 },
});
