import { StyleSheet, View, TouchableOpacity } from 'react-native';
import { Avatar, Text, IconButton } from 'react-native-paper';

// cada linha da listagem: foto, nome, banda e os botões
// as funções (onFavoritar, onAbrir...) chegam da tela de listagem
export default function ArtistaItem({
  artista,
  onFavoritar,
  onAbrir,
  onEditar,
  onRemover,
}) {
  return (
    <View style={styles.linha}>
      <TouchableOpacity //pra poder clicar e ir por info
        style={styles.conteudo}
        onPress={() => onAbrir(artista)}>
        {/* foto do artista (se não tiver, mostra um ícone) */}
        {artista.foto ? (
          <Avatar.Image size={60} source={{ uri: artista.foto }} />
        ) : (
          <Avatar.Icon size={60} icon="account" />
          
        )}

        <View style={styles.detalhe}>
          <Text variant="titleMedium" style={styles.titulo} numberOfLines={1}>
            {artista.nome}
          </Text>
          <Text variant="bodySmall" style={styles.banda} numberOfLines={1}>
            {artista.banda ? `Banda: ${artista.banda}` : 'Artista Solo'}
          </Text>
          <Text variant="bodySmall" style={styles.descricao} numberOfLines={2}>
            {artista.descricao}
          </Text>
        </View>
      </TouchableOpacity>

      {/* favoritar, editar e excluir */}
      <View style={styles.acoes}>
        <IconButton
          icon={artista.favorito ? 'heart' : 'heart-outline'}
          iconColor="#d32f2f"
          size={20}
          onPress={() => onFavoritar(artista)}
        />
        <View style={styles.acoesLinha}>
          <IconButton
            icon="pencil"
            size={20}
            onPress={() => onEditar(artista)}
          />
          <IconButton
            icon="delete"
            size={20}
            iconColor="#b3261e"
            onPress={() => onRemover(artista)}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  linha: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 6,
    marginHorizontal: 12,
    marginBottom: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#bbb',
    backgroundColor: '#fffbe6',
  },
  conteudo: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: 12 },
  detalhe: { flex: 1, flexDirection: 'column' },
  titulo: { color: '#1c1b1f', fontWeight: 'bold' },
  banda: { color: '#666' },
  descricao: { color: '#49454f', marginTop: 2 },
  acoes: { alignItems: 'center' },
  acoesLinha: { flexDirection: 'row' },
});
