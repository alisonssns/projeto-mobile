import React, { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, Alert, Linking, AppState, AppStateStatus, TouchableOpacity } from 'react-native';
import MapView, { Circle, Marker, Polygon, LatLng } from 'react-native-maps';
import * as Location from 'expo-location';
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
  const { role, playerId, locations, findRequest, status, claimFound } = useSession();
  const otherPlayers = locations.filter((loc) => {
    if (loc.playerId === playerId) return false;
    if (role === 'seeker' && loc.role === 'hider') return false;
    return true;
  });

  const handleEncontrei = () => {
    Alert.alert(
      'Encontrei o Hider?',
      'Tem certeza? O Hider precisará confirmar para o jogo terminar.',
      [
        { text: 'Cancelar', style: 'cancel' },
        { text: 'Sim, encontrei', onPress: () => { void claimFound(); } },
      ],
    );
  };

  const aguardandoConfirmacao = role === 'seeker' && findRequest?.seekerId === playerId;

  const [userLocation, setUserLocation] = useState<LatLng | null>(null);
  const [foraDaArea, setFora] = useState(false);
  const [carregandoLocalizacao, setCarregando] = useState(true);
  const [limiteCuritiba, setLimite] = useState<LatLng[] | null>(null);
  const [carregandoLimite, setCarregandoLimite] = useState(true);
  const watcherRef = useRef<Location.LocationSubscription | null>(null);
  const appState = useRef(AppState.currentState);

  const RAIO_SEEKER_METROS = 500;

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

        {role === 'hider' && otherPlayers
          .filter((p) => p.role === 'seeker')
          .map((p) => (
            <Circle
              key={`circle-${p.playerId}`}
              center={{ latitude: p.lat, longitude: p.lng }}
              radius={RAIO_SEEKER_METROS}
              fillColor="rgba(70, 108, 188, 0.18)"
              strokeColor="rgba(70, 108, 188, 0.8)"
              strokeWidth={2}
            />
          ))}
      </MapView>

      {(carregandoLimite || carregandoLocalizacao || foraDaArea) && (
        <View style={styles.painelDeControle}>
          {carregandoLimite && <Text style={styles.texto}>Carregando limites de Curitiba...</Text>}
          {carregandoLocalizacao && <Text style={styles.texto}>Obtendo localização...</Text>}
          {foraDaArea && (
            <Text style={styles.aviso}>
              Você está fora da área de Curitiba. Volte para o limite verde para jogar.
            </Text>
          )}
        </View>
      )}

      {role === 'seeker' && status === 'playing' && !aguardandoConfirmacao && (
        <View style={styles.foundBar}>
          <TouchableOpacity style={styles.foundButton} onPress={handleEncontrei}>
            <Text style={styles.foundButtonText}>Encontrei o Hider</Text>
          </TouchableOpacity>
        </View>
      )}

      {aguardandoConfirmacao && (
        <View style={styles.waitingBar}>
          <Text style={styles.waitingBarText}>Aguardando confirmação do Hider…</Text>
        </View>
      )}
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
  foundBar: {
    padding: 16,
    backgroundColor: '#fff',
  },
  foundButton: {
    backgroundColor: '#c14242',
    paddingVertical: 14,
    borderRadius: 10,
    alignItems: 'center',
  },
  foundButtonText: { color: '#fff', fontWeight: '800', fontSize: 16, letterSpacing: 0.5 },
  waitingBar: {
    padding: 16,
    backgroundColor: '#fff8e1',
    borderTopWidth: 2,
    borderTopColor: '#ffb22f',
    alignItems: 'center',
  },
  waitingBarText: { color: '#a07000', fontWeight: '700', fontSize: 14 },
});
