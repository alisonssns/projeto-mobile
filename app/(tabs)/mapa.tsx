import React, { useState } from 'react';
import { StyleSheet, View, Text, Button } from 'react-native';
import MapView, { Circle, Marker } from 'react-native-maps';
import * as turf from '@turf/turf';

export default function MecanicaRadar() {
  // 1. DADOS FALSOS DE TESTE (No jogo real, virão do Supabase e do GPS)
  const seekerLocation = { latitude: -25.50435079430406, longitude: -49.29910828031549 }; 
  const hiderLocation = { latitude: -25.50435079430406, longitude: -49.29910828031549 }; //-26.50435079430406, -49.29910828031549
  const RAIO_RADAR_METROS = 250000;

  // 2. ESTADOS DO JOGO (Controlam o que aparece na tela)
  const [radarAtivo, setRadarAtivo] = useState(false);
  const [resposta, setResposta] = useState<string | null>(null);

  // 3. A LÓGICA DO TURF.JS (O Hider apertando o botão de responder)
  const responderPergunta = () => {
    // Transforma as coordenadas para o formato que o Turf entende [long, lat]
    const pontoSeeker = turf.point([seekerLocation.longitude, seekerLocation.latitude]);
    const pontoHider = turf.point([hiderLocation.longitude, hiderLocation.latitude]);

    // Calcula a distância real em quilômetros
    const distanciaKm = turf.distance(pontoSeeker, pontoHider, { units: 'kilometers' });
    const distanciaMetros = distanciaKm * 1000;

    // Aplica a regra do jogo: O hider está dentro da área do radar?
    if (distanciaMetros <= RAIO_RADAR_METROS) {
      setResposta("ACERTO! O Hider está dentro do radar.");
    } else {
      setResposta("ERRO! O Hider está fora do radar.");
    }
    
    // Mostra o círculo na tela para os Seekers
    setRadarAtivo(true);
  };

  return (
    <View style={styles.container}>
      {/* MAPA VISUAL */}
      <MapView
        style={styles.map}
        initialRegion={{
          ...seekerLocation,
          latitudeDelta: 0.01, // Zoom do mapa
          longitudeDelta: 0.01,
        }}
      >
        <Marker coordinate={seekerLocation} title="Seeker (Você)" pinColor="red" />
        
        {/* O Círculo só aparece depois que a pergunta é feita e respondida */}
        {radarAtivo && (
          <Circle
            center={seekerLocation}
            radius={RAIO_RADAR_METROS}
            fillColor="rgba(255, 165, 0, 0.4)" // Laranja transparente
            strokeColor="orange"
          />
        )}
      </MapView>

      {/* INTERFACE DE BAIXO (Simulando a ação do jogo) */}
      <View style={styles.painelDeControle}>
        <Text style={styles.texto}>Pergunta: Hider, você está a {RAIO_RADAR_METROS}M de mim?</Text>
        
        <Button title="Hider: Enviar Resposta" onPress={responderPergunta} />

        {resposta && (
          <Text style={styles.resultado}>{resposta}</Text>
        )}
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
    gap: 10, // Espaço entre os elementos
  },
  texto: { fontSize: 16, fontWeight: 'bold' },
  resultado: { fontSize: 18, color: 'red', marginTop: 10 },
});