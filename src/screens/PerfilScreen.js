import { useState, useEffect } from 'react';
import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Avatar, Text, Card, Divider, Button } from 'react-native-paper';
import FotoDialog, {
  abrirCamera,
  abrirGaleria,
} from '../components/FotoDialog';
import firebase from '../config/firebase';

const artistaRef = firebase.database().ref('artistas');

export default function PerfilScreen({ navigation, route }) {
  // nome digitado no Home chega como parâmetro
  const nome = route.params?.nome || 'Visitante';

  const [foto, setFoto] = useState(null);
  const [opcoesFoto, setOpcoesFoto] = useState(false);
  const [totalFavoritos, setTotalFavoritos] = useState(0);
  const [totalAdicionados, setTotalAdicionados] = useState(0);

  // lê os artistas no Firebase para montar os contadores
  useEffect(() => {
    const aoReceberDados = (snapshot) => {
      const dados = snapshot.val() || {};
      const lista = Object.values(dados);

      setTotalAdicionados(lista.length);
      setTotalFavoritos(lista.filter((a) => a.favorito).length);
    };

    artistaRef.on('value', aoReceberDados);

    return () => artistaRef.off('value', aoReceberDados);
  }, []);

  // escolhe a origem da foto
  const pegarFoto = async (fonte) => {
    setOpcoesFoto(false);
    const uri = fonte === 'camera' ? await abrirCamera() : await abrirGaleria();
    if (uri) setFoto(uri);
  };

  const sair = () => {
    // volta para o Home e limpa o histórico de telas
    navigation.reset({ index: 0, routes: [{ name: 'Home' }] });
  };

  return (
    <View style={styles.container}>
      {/* foto do perfil */}
      <TouchableOpacity
        onPress={() => setOpcoesFoto(true)}
        style={styles.fotoContainer}>
        {foto ? (
          <Avatar.Image size={150} source={{ uri: foto }} />
        ) : (
          <Avatar.Icon
            size={150}
            icon="camera-plus"
            style={styles.fotoVazia}
            color="#333"
          />
        )}
        <Text style={styles.dica}>Toque para tirar ou escolher uma foto</Text>
      </TouchableOpacity>

      <Text variant="headlineLarge" style={styles.nome}>
        {nome}
      </Text>

      {/* contadores que vêm do Firebase */}
      <Card style={styles.card}>
        <Card.Content style={styles.contadores}>
          <View style={styles.coluna}>
            <Text variant="titleMedium">Favoritos</Text>
            <Text variant="headlineMedium">{totalFavoritos}</Text>
          </View>
          <Divider style={styles.divisor} />
          <View style={styles.coluna}>
            <Text variant="titleMedium">Adicionados</Text>
            <Text variant="headlineMedium">{totalAdicionados}</Text>
          </View>
        </Card.Content>
      </Card>

      <Button
        mode="contained"
        buttonColor="#d32f2f"
        onPress={sair}
        style={styles.sair}>
        Sair da Conta
      </Button>

      {/* janelinha da foto e galeria */}
      <FotoDialog
        visible={opcoesFoto}
        onDismiss={() => setOpcoesFoto(false)}
        onCamera={() => pegarFoto('camera')}
        onGaleria={() => pegarFoto('galeria')}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: 'center',
    backgroundColor: '#ddd',
    padding: 24,
  },
  fotoContainer: { alignItems: 'center', marginTop: 8 },
  fotoVazia: { backgroundColor: '#fff' },
  dica: { marginTop: 8, color: '#555' },
  nome: { marginVertical: 16, fontWeight: 'bold' },
  card: { width: '100%', backgroundColor: '#D99A2B' },
  contadores: { flexDirection: 'row', alignItems: 'center' },
  coluna: { flex: 1, alignItems: 'center' },
  divisor: { width: 1, height: 50 },
  sair: { marginTop: 40 },
});
