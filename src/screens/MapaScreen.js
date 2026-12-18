import { StyleSheet, View, Linking } from 'react-native';
import { Avatar, Card, Button, Text } from 'react-native-paper';


let MapView = null;
let Marker = null;
try {
  const maps = require('react-native-maps');
  MapView = maps.default;
  Marker = maps.Marker;
} catch (e) {
  console.log('Mapa indisponível neste ambiente:', e);
}

export default function MapaScreen({ route }) {
  // artista recebido da InfoScreen 
  const artista = route.params?.dado;

  const temLocal =
    artista && artista.latitude != null && artista.longitude != null;

  if (!temLocal) {
    return (
      <View style={styles.vazio}>
        <Text variant="titleMedium">
          Este artista não tem localização cadastrada
        </Text>
      </View>
    );
  }

  // abre a localização no Google Maps
  const abrirGoogleMaps = () => {
    const url =
      'https://www.google.com/maps/search/?api=1&query=' +
      artista.latitude +
      ',' +
      artista.longitude;

    Linking.openURL(url);
  };

  return (
    <View style={styles.container}>
      {MapView ? (
        // mapa centralizado no local do artista
        <MapView
          style={styles.mapa}
          initialRegion={{
            latitude: artista.latitude,
            longitude: artista.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}>
          {/* Marker -> o pino no mapa */}
          <Marker
            coordinate={{
              latitude: artista.latitude,
              longitude: artista.longitude,
            }}
            title={artista.nome}
            description={artista.origem}
          />
        </MapView>
      ) : (
        <View style={styles.vazio}>
          <Text>Mapa indisponível aqui. Teste no celular (Expo Go).</Text>
        </View>
      )}

      {/* cartãozinho em cima do mapa com o artista e o botão do Google Maps */}
      <Card style={styles.card}>
        <Card.Title
          title={artista.nome}
          subtitle={artista.origem}
          left={() =>
            artista.foto ? (
              <Avatar.Image size={44} source={{ uri: artista.foto }} />
            ) : (
              <Avatar.Icon size={44} icon="account" />
            )
          }
        />
        <Card.Actions>
          <Button
            mode="contained"
            icon="google-maps"
            buttonColor="#D99A2B"
            onPress={abrirGoogleMaps}>
            Abrir no Google Maps
          </Button>
        </Card.Actions>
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
  card: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 16,
    backgroundColor: '#fffbe6',
  },
});
