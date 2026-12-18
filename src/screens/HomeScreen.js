import { useState } from 'react';
import { StyleSheet, View, ScrollView, Image } from 'react-native';
import { Appbar, Text, TextInput, Button } from 'react-native-paper';

export default function HomeScreen({ navigation }) {
  // nome digitado 
  const [nome, setNome] = useState('');

  const entrar = () => {
    // replace -> troca o Home pelo app principal e leva o nome como parâmetro
    navigation.replace('Principal', { nome: nome.trim() });
  };

  return (
    <View style={styles.container}>
      <Appbar.Header style={styles.header}>
        <Appbar.Content
          title="Bem-vindo ao nosso app"
          titleStyle={styles.tituloHeader}
        />
      </Appbar.Header>

      <ScrollView
        contentContainerStyle={styles.conteudo}
        keyboardShouldPersistTaps="handled">
        {/* logo do app */}
        <Image
          source={require('../../assets/logo.png')}
          style={styles.logo}
          resizeMode="contain"
        />
        <Text variant="headlineMedium" style={styles.titulo}>
          Catálogo de Artistas
        </Text>

        {/* campo do nome */}
        <TextInput
          label="Insira seu Nome"
          value={nome}
          onChangeText={setNome}
          style={styles.campo}
        />

        {/* botão fica desligado enquanto o nome estiver vazio */}
        <Button
          mode="contained"
          buttonColor="#D99A2B"
          onPress={entrar}
          disabled={!nome.trim()}
          contentStyle={styles.botaoConteudo}
          labelStyle={styles.botaoTexto}
          style={styles.botao}>
          Entrar
        </Button>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#ddd' },
  header: { backgroundColor: '#D99A2B' },
  tituloHeader: { textAlign: 'center', color: '#fff' },
  conteudo: { alignItems: 'center', padding: 24 },
  logo: { width: 220, height: 220, marginTop: 16 },
  titulo: {
    marginTop: 8,
    marginBottom: 24,
    fontWeight: 'bold',
    color: '#5a3d00',
  },
  campo: { width: '100%', marginBottom: 32, backgroundColor: '#fffbe6' },
  botao: { width: '60%', borderRadius: 4, elevation: 4 },
  botaoConteudo: { paddingVertical: 6 },
  botaoTexto: { fontSize: 22 },
});
