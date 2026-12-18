import { useState, useRef } from 'react';
import { StyleSheet, View, Platform, LogBox } from 'react-native';
import { Card, Button, Text, Chip } from 'react-native-paper';
import * as Location from 'expo-location';
import * as Device from 'expo-device';

// Passamos uma função como parâmetro (onConfirmar).
LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
]);

let MapView = null;
let Marker = null;
try {
  const maps = require('react-native-maps');
  MapView = maps.default;
  Marker = maps.Marker;
} catch (e) {
  console.log('Mapa indisponível neste ambiente:', e);
}

// Ponto inicial do mapa quando ainda não há localização
const INICIO = { latitude: -27.5954, longitude: -48.548 };

export default function MapaLocalScreen({ navigation, route }) {
  // parâmetros vindos do formulário
  const { latitude, longitude, onConfirmar } = route.params || {};
  const temInicial = latitude != null && longitude != null;

  const [marcador, setMarcador] = useState(
    temInicial ? { latitude, longitude } : null
  );
  const [buscandoGps, setBuscandoGps] = useState(false);
  const [confirmando, setConfirmando] = useState(false);
  const mapaRef = useRef(null);

  const centro = marcador || INICIO;

  // coloca o marcador e move o mapa até ele
  const irPara = (coordenada) => {
    setMarcador(coordenada);
    mapaRef.current?.animateToRegion(
      { ...coordenada, latitudeDelta: 0.01, longitudeDelta: 0.01 },
      500
    );
  };

  // usa a localização atual do celular
  const usarGps = async () => {
    setBuscandoGps(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permissão de localização negada');
        return;
      }

      const posicao = await Location.getCurrentPositionAsync({});
      irPara({
        latitude: posicao.coords.latitude,
        longitude: posicao.coords.longitude,
      });
    } catch (error) {
      alert('Erro ao obter a localização: ' + (error.message || error));
    } finally {
      setBuscandoGps(false);
    }
  };

  // devolve o local escolhido para o formulário e volta para ele
  const confirmar = async () => {
    setConfirmando(true);

    // descobre cidade e estado a partir da latitude/longitude
    let origem = '';
    try {
      const [local] = await Location.reverseGeocodeAsync(marcador);
      if (local) {
        origem =
          (local.city || local.subregion || '-') +
          ' - ' +
          (local.region || '-');
      }
    } catch (e) {
      console.log('Não foi possível obter o endereço:', e);
    }

    setConfirmando(false);
    if (onConfirmar) onConfirmar({ ...marcador, origem });
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      {MapView ? (
        // mapa para escolher o local do artista
        <MapView
          ref={mapaRef}
          style={styles.mapa}
          initialRegion={{
            ...centro,
            latitudeDelta: temInicial ? 0.01 : 0.05,
            longitudeDelta: temInicial ? 0.01 : 0.05,
          }}
          // tocar no mapa coloca o marcador naquele ponto
          onPress={(e) => setMarcador(e.nativeEvent.coordinate)}>
          {marcador ? (
            // pino que pode ser arrastado para ajustar o local
            <Marker
              coordinate={marcador}
              draggable
              onDragEnd={(e) => setMarcador(e.nativeEvent.coordinate)}
            />
          ) : null}
        </MapView>
      ) : (
        <View style={styles.vazio}>
          <Text>Mapa indisponível aqui. Teste no celular (Expo Go).</Text>
        </View>
      )}

      {/* card em cima do mapa */}
      <Card style={styles.card}>
        <Card.Content>
          {marcador ? (
            <View style={styles.coordenadas}>
              <Chip icon="latitude" compact style={styles.chip}>
                Lat: {marcador.latitude.toFixed(5)}
              </Chip>
              <Chip icon="longitude" compact style={styles.chip}>
                Long: {marcador.longitude.toFixed(5)}
              </Chip>
            </View>
          ) : (
            <Text style={styles.dica}>
              Toque no mapa para escolher o local (arraste o marcador para
              ajustar)
            </Text>
          )}

          <Button
            mode="outlined"
            icon="crosshairs-gps"
            onPress={usarGps}
            loading={buscandoGps}
            disabled={buscandoGps}
            style={styles.botao}>
            Usar minha localização
          </Button>
          <Button
            mode="contained"
            icon="check"
            onPress={confirmar}
            loading={confirmando}
            disabled={!marcador || confirmando}>
            Confirmar local
          </Button>
        </Card.Content>
      </Card>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  mapa: { flex: 1 },
  vazio: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  card: { position: 'absolute', left: 12, right: 12, bottom: 16 },
  coordenadas: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 12,
  },
  chip: { marginHorizontal: 4 },
  dica: { textAlign: 'center', marginBottom: 12 },
  botao: { marginBottom: 8 },
});
