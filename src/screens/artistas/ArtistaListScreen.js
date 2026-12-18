import React, { useState, useEffect } from 'react';
import { StyleSheet, View, ScrollView } from 'react-native';
import { FAB, Searchbar, Button } from 'react-native-paper';
import ArtistaItem from '../../components/ArtistaItem';
import AppDialog from '../../components/AppDialog';
import firebase from '../../config/firebase';

const artistaRef = firebase.database().ref('artistas');

export default function ArtistaListScreen({ navigation }) {
  const [data, setData] = useState([]);
  const [pesquisar, setPesquisar] = useState('');
  const [filtro, setFiltro] = useState(null); // null = todos | solo | banda
  const [artistaParaExcluir, setArtistaParaExcluir] = useState(null);

  useEffect(() => {
    const aoReceberDados = (snapshot) => {
      const dados = snapshot.val() || {};

      const lista = Object.keys(dados).map((id) => ({
        id,
        ...dados[id],
      }));

      lista.sort((a, b) => (b.criadoEm || 0) - (a.criadoEm || 0));
      setData(lista);
    };

    artistaRef.on('value', aoReceberDados);

    return () => artistaRef.off('value', aoReceberDados);
  }, []);

  // busca + filtro
  const filtrados = data.filter((item) => {
    const temBanda = !!item.banda && item.banda.trim() !== '';
    let bateFiltro = true; // sem filtro = mostra todos
    if (filtro === 'banda') bateFiltro = temBanda;
    if (filtro === 'solo') bateFiltro = !temBanda;
    const bateBusca = (item.nome || '')
      .toLowerCase()
      .includes(pesquisar.toLowerCase());

    return bateFiltro && bateBusca;
  });

  // clicar no botão já selecionado desativa o filtro
  const alternarFiltro = (valor) => {
    setFiltro(filtro === valor ? null : valor);
  };

  // favoritar / desfavoritar
  const alternarFavorito = (artista) => {
    artistaRef.child(artista.id).update({
      favorito: !artista.favorito,
    });
  };

  const pedirConfirmacaoExclusao = (artista) => {
    setArtistaParaExcluir(artista);
  };

  const confirmarExclusao = () => {
    artistaRef.child(artistaParaExcluir.id).remove();
    setArtistaParaExcluir(null);
  };

  const cancelarExclusao = () => {
    setArtistaParaExcluir(null);
  };

  return (
    <View style={styles.container}>
      {/* botões de filtro */}
      <View style={styles.filtros}>
        <Button
          mode={filtro === 'solo' ? 'contained' : 'outlined'}
          buttonColor={filtro === 'solo' ? '#D99A2B' : undefined}
          textColor={filtro === 'solo' ? '#fff' : '#D99A2B'}
          style={styles.botaoFiltro}
          onPress={() => alternarFiltro('solo')}>
          Artista Solo
        </Button>
        <Button
          mode={filtro === 'banda' ? 'contained' : 'outlined'}
          buttonColor={filtro === 'banda' ? '#D99A2B' : undefined}
          textColor={filtro === 'banda' ? '#fff' : '#D99A2B'}
          style={styles.botaoFiltro}
          onPress={() => alternarFiltro('banda')}>
          Bandas
        </Button>
      </View>

      {/* campo de busca */}
      <Searchbar
        placeholder="Pesquisar"
        onChangeText={setPesquisar}
        value={pesquisar}
        style={styles.busca}
      />

      {/* lista os artistas já filtrados/pesquisados */}
      <ScrollView>
        {filtrados.map((elem) => {
          return (
            <ArtistaItem
              key={elem.id}
              artista={elem}
              onFavoritar={alternarFavorito}
              // manda o artista no parâmetro dado para a tela de informações
              onAbrir={(a) => navigation.navigate('InfoScreen', { dado: a })}
              // com o artista no parâmetro dado o formulário abre em modo editar
              onEditar={(a) =>
                navigation.navigate('ArtistaFormScreen', { dado: a })
              }
              onRemover={pedirConfirmacaoExclusao}
            />
          );
        })}
      </ScrollView>

      {/* botão + abre o formulário vazio, cadastrar */}
      <FAB
        icon="plus"
        style={styles.fab}
        label="Add"
        color="#fff"
        onPress={() => navigation.navigate('ArtistaFormScreen')}
      />

      {/* pergunta se quer mesmo excluir */}
      <AppDialog
        visible={!!artistaParaExcluir}
        title="Excluir Artista"
        message={'Deseja Excluir?'}
        onDismiss={cancelarExclusao}
        onConfirm={confirmarExclusao}
        confirmLabel="Excluir"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ddd',
  },
  filtros: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    padding: 12,
  },
  botaoFiltro: {
    flex: 1,
    marginHorizontal: 6,
    borderColor: '#D99A2B',
  },
  busca: {
    marginHorizontal: 12,
    marginBottom: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
    backgroundColor: '#D99A2B',
  },
});
