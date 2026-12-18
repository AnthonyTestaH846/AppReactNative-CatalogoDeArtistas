import { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { Avatar, Text, Divider, TouchableRipple } from 'react-native-paper';
import firebase from '../config/firebase';

const artistaRef = firebase.database().ref('artistas');

export default function FavoritoScreen({ navigation }) {
  // guarda só os artistas favoritados
  const [favoritos, setFavoritos] = useState([]);

  useEffect(() => {
    const aoReceberDados = (snapshot) => {
      const dados = snapshot.val() || {};

      const lista = Object.keys(dados)
        .map((id) => ({ id, ...dados[id] }))
        .filter((item) => item.favorito);

      lista.sort((a, b) => (a.nome || '').localeCompare(b.nome || ''));
      setFavoritos(lista);
    };

    artistaRef.on('value', aoReceberDados);

    return () => artistaRef.off('value', aoReceberDados);
  }, []);

  return (
    <View style={styles.container}>
      {favoritos.length === 0 ? (
        <View style={styles.vazio}>
          <Text variant="titleMedium">Nenhum artista favoritado ainda</Text>
          <Text style={styles.dica}>
            Toque no coração na listagem para favoritar.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.grade}>
          {favoritos.map((item) => (
            // clicar leva para as informações
            <TouchableRipple
              key={item.id}
              style={styles.item}
              onPress={() => navigation.navigate('InfoScreen', { dado: item })}>
              <View style={styles.itemConteudo}>
                {item.foto ? (
                  <Avatar.Image size={90} source={{ uri: item.foto }} />
                ) : (
                  <Avatar.Icon size={90} icon="account" />
                )}
                <Text style={styles.nome} numberOfLines={1}>
                  {item.nome}
                </Text>
                <Divider style={styles.sublinhado} />
              </View>
            </TouchableRipple>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ddd' },
  vazio: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  dica: { marginTop: 8, color: '#555', textAlign: 'center' },
  grade: { flexDirection: 'row', flexWrap: 'wrap', padding: 12 },
  item: { width: '50%', paddingVertical: 14 },
  itemConteudo: { alignItems: 'center' },
  nome: { marginTop: 8, fontSize: 16, color: '#000' },
  sublinhado: {
    width: '70%',
    height: 1,
    marginTop: 4,
    backgroundColor: '#333',
  },
});
