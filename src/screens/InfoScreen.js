import { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import {
  Avatar,
  Text,
  Chip,
  Card,
  Divider,
  Button,
  IconButton,
} from 'react-native-paper';
import firebase from '../config/firebase';

export default function InfoScreen({ navigation, route }) {
  // artista que veio da tela anterior
  const dado = route.params?.dado;
  const [artista, setArtista] = useState(dado);

  // fica ouvindo esse artista no Firebase
  useEffect(() => {
    if (!dado?.id) return;

    const ref = firebase.database().ref('artistas').child(dado.id);
    const aoReceberDados = (snapshot) => {
      if (snapshot.val()) {
        setArtista({ id: dado.id, ...snapshot.val() });
      }
    };

    ref.on('value', aoReceberDados);

    return () => ref.off('value', aoReceberDados);
  }, [dado?.id]);

  if (!artista) {
    return (
      <View style={styles.vazio}>
        <Text variant="titleMedium">Artista não encontrado</Text>
      </View>
    );
  }

  // só liga o botão do mapa se o artista tem localização
  const temLocal = artista.latitude != null && artista.longitude != null;

  // update - favoritar / desfavoritar
  const alternarFavorito = () => {
    firebase
      .database()
      .ref('artistas')
      .child(artista.id)
      .update({ favorito: !artista.favorito });
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}>
      <View style={styles.topo}>
        {/* coração -> favoritar / desfavoritar */}
        <IconButton
          icon={artista.favorito ? 'heart' : 'heart-outline'}
          iconColor="#d32f2f"
          size={30}
          onPress={alternarFavorito}
          style={styles.coracao}
        />
        {artista.foto ? (
          <Avatar.Image size={160} source={{ uri: artista.foto }} />
        ) : (
          <Avatar.Icon size={160} icon="account" />
        )}
      </View>

      <Text variant="headlineLarge" style={styles.nome}>
        {artista.nome}
      </Text>

      <Text style={styles.linha}>
        {artista.banda ? `Banda: ${artista.banda}` : 'Artista Solo'}
      </Text>

      {/* estilo e função do artista */}
      <View style={styles.chips}>
        {artista.estilo ? (
          <Chip style={styles.chip}>{artista.estilo}</Chip>
        ) : null}
        {artista.funcao ? (
          <Chip style={styles.chip}>{artista.funcao}</Chip>
        ) : null}
      </View>

      <Divider style={styles.divisor} />

      <Text style={styles.linha}>Nascimento: {artista.dataNascimento}</Text>
      {artista.dataFalecimento ? (
        <Text style={styles.linha}>Falecimento: {artista.dataFalecimento}</Text>
      ) : null}
      {artista.origem ? (
        <Text style={styles.linha}>Origem: {artista.origem}</Text>
      ) : null}

      {/* descrição do artista */}
      <Card style={styles.card}>
        <Card.Title title="Descrição" />
        <Card.Content>
          <Text>{artista.descricao}</Text>
        </Card.Content>
      </Card>

      {/* manda o artista no parâmetro dado para a tela do mapa */}
      <Button
        mode="contained"
        icon="map-marker"
        buttonColor="#D99A2B"
        disabled={!temLocal}
        onPress={() => navigation.navigate('MapaScreen', { dado: artista })}
        style={styles.botao}>
        {temLocal ? 'Ver no Mapa' : 'Sem localização cadastrada'}
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ddd' },
  conteudo: { padding: 16, alignItems: 'center' },
  vazio: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  topo: { width: '100%', alignItems: 'center' },
  coracao: { position: 'absolute', left: 0, top: 0 },
  nome: { marginTop: 16, fontWeight: 'bold', textAlign: 'center' },
  linha: { marginTop: 6, fontSize: 16, textAlign: 'center' },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    marginTop: 10,
  },
  chip: { margin: 4 },
  divisor: { width: '100%', marginVertical: 12 },
  card: { width: '100%', marginTop: 16, backgroundColor: '#fffbe6' },
  botao: { width: '100%', marginTop: 24 },
});
