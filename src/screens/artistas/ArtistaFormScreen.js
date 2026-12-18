import { useState } from 'react';
import {
  Platform,
  StyleSheet,
  View,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { TextInput, Button, Avatar, Text, Menu } from 'react-native-paper';
import * as Device from 'expo-device';
import * as Location from 'expo-location';
import AppDialog from '../../components/AppDialog';
import FotoDialog, {
  abrirCamera,
  abrirGaleria,
} from '../../components/FotoDialog';

import firebase from '../../config/firebase';
import {
  CLOUDINARY_UPLOAD_URL,
  CLOUDINARY_UPLOAD_PRESET,
} from '../../config/cloudinary';

const artistaRef = firebase.database().ref('artistas');

const ESTILOS = [
  'Rock',
  'Metal',
  'Pop',
  'Rap / Hip Hop',
  'Eletrônica',
  'MPB',
  'Sertanejo',
  'Outro',
];

// formato da data: DD/MM/AAAA
const regexData = /^\d{2}\/\d{2}\/\d{4}$/;

// Confere o formato e se a data existe de verdade
const dataValida = (texto) => {
  if (!regexData.test(texto)) return false;

  const [dia, mes, ano] = texto.split('/').map(Number);
  const data = new Date(ano, mes - 1, dia);

  return (
    data.getFullYear() === ano &&
    data.getMonth() === mes - 1 &&
    data.getDate() === dia
  );
};

// Digita só número e as barra entram sozinhas 21111990 -> 21/11/1990
const formatarData = (texto) => {
  const numeros = texto.replace(/\D/g, '').slice(0, 8);

  if (numeros.length <= 2) return numeros;
  if (numeros.length <= 4) return numeros.slice(0, 2) + '/' + numeros.slice(2);
  return (
    numeros.slice(0, 2) + '/' + numeros.slice(2, 4) + '/' + numeros.slice(4)
  );
};

const ArtistaFormScreen = ({ navigation, route }) => {
  const data = route.params?.dado; 

  // campos do formulário 
  const [id] = useState(data?.id || '');
  const [nome, setNome] = useState(data?.nome || '');
  const [banda, setBanda] = useState(data?.banda || '');
  const [descricao, setDescricao] = useState(data?.descricao || '');
  const [estilo, setEstilo] = useState(data?.estilo || '');
  const [funcao, setFuncao] = useState(data?.funcao || '');
  const [dataNascimento, setDataNascimento] = useState(
    data?.dataNascimento || ''
  );
  const [dataFalecimento, setDataFalecimento] = useState(
    data?.dataFalecimento || ''
  );
  const [fotoUri, setFotoUri] = useState(null); 
  const [visible, setVisible] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [opcoesFoto, setOpcoesFoto] = useState(false);
  const [menuEstilo, setMenuEstilo] = useState(false);
  // localização do artista 
  const [latitude, setLatitude] = useState(data?.latitude ?? null);
  const [longitude, setLongitude] = useState(data?.longitude ?? null);
  const [origem, setOrigem] = useState(data?.origem || '');
  const [buscandoLocal, setBuscandoLocal] = useState(false);

  // foto nova escolhida ou a que já estava salva 
  const fotoAtual = fotoUri || data?.foto;

  // escolhe a origem da foto
  const pegarFoto = async (fonte) => {
    setOpcoesFoto(false);
    const uri = fonte === 'camera' ? await abrirCamera() : await abrirGaleria();
    if (uri) setFotoUri(uri);
  };

  // lê a foto (file://, content://, blob: ou data:) e devolve como
  // texto base64 no formato data URI, que o Cloudinary aceita no campo "file"
  const lerFotoComoBase64 = (imageUri) => {
    if (imageUri.startsWith('data:')) return Promise.resolve(imageUri);

    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.onload = () => {
        const reader = new FileReader();
        reader.onloadend = () =>
          resolve('data:image/jpeg;base64,' + String(reader.result).split(',')[1]);
        reader.onerror = () => reject(new Error('Não foi possível ler a foto'));
        reader.readAsDataURL(xhr.response);
      };
      xhr.onerror = () => reject(new Error('Não foi possível ler a foto'));
      xhr.responseType = 'blob';
      xhr.open('GET', imageUri, true);
      xhr.send(null);
    });
  };

  // envia a foto para o Cloudinary
  const uploadFoto = async (idArtista, imageUri) => {
    const formData = new FormData();

    // a foto vai como texto (base64): o objeto { uri, type, name } não é
    // aceito por todas as implementações de FormData/fetch
    // ("Unsupported FormDataPart implementation")
    formData.append('file', await lerFotoComoBase64(imageUri));

    formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
    formData.append(
      'public_id',
      'fotos_artistas/artista_' + idArtista + '_' + Date.now()
    );

    const result = await fetch(CLOUDINARY_UPLOAD_URL, {
      method: 'POST',
      body: formData,
    });

    if (!result.ok) {
      const erro = await result.json();
      const messageErro = erro.error
        ? erro.error.message
        : 'Falha no upload para Cloudinary';
      throw new Error(messageErro);
    }

    const resultado = await result.json();
    return resultado.secure_url;
  };

  // pega a localização atual do usuário e usa como a do artista
  const definirLocalizacao = async () => {
    setBuscandoLocal(true);

    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        alert('Permissão de localização negada');
        return;
      }

      const posicao = await Location.getCurrentPositionAsync({});
      setLatitude(posicao.coords.latitude);
      setLongitude(posicao.coords.longitude);

      // endereço para a origem do artista
      try {
        const [local] = await Location.reverseGeocodeAsync(posicao.coords);
        if (local) {
          setOrigem(
            (local.city || local.subregion || '-') +
              ' - ' +
              (local.region || '-')
          );
        }
      } catch (e) {
        console.log('Não foi possível obter o endereço:', e);
      }
    } catch (error) {
      alert('Erro ao obter a localização: ' + (error.message || error));
    } finally {
      setBuscandoLocal(false);
    }
  };

  // abre a tela do mapa
  const escolherNoMapa = () => {
    navigation.navigate('MapaLocalScreen', {
      latitude: latitude,
      longitude: longitude,
      onConfirmar: (local) => {
        setLatitude(local.latitude);
        setLongitude(local.longitude);
        setOrigem(local.origem);
      },
    });
  };

  // valida os campos
  const salvar = async () => {
    try {
      if (!nome.trim()) throw 'O nome do artista é obrigatório';
      if (!descricao.trim()) throw 'A descrição é obrigatória';
      if (!fotoAtual) throw 'A foto é obrigatória';
      if (!estilo) throw 'Escolha o estilo de música';
      if (!funcao.trim()) throw 'A função é obrigatória';
      if (!dataValida(dataNascimento))
        throw 'Data de nascimento inválida (use DD/MM/AAAA)';
      if (dataFalecimento && !dataValida(dataFalecimento))
        throw 'Data de falecimento inválida (use DD/MM/AAAA)';

      setSalvando(true);

      // gera a chave sem gravar nada ainda
      const idArtista = id || artistaRef.push().key;

      // dados que vão para o Firebase
      const dataForm = {
        nome: nome.trim(),
        banda: banda.trim(),
        descricao: descricao.trim(),
        estilo: estilo,
        funcao: funcao.trim(),
        dataNascimento: dataNascimento,
        dataFalecimento: dataFalecimento,
      };

      // localização
      if (latitude !== null && longitude !== null) {
        dataForm.latitude = latitude;
        dataForm.longitude = longitude;
        dataForm.origem = origem;
      }

      // só envia ao Cloudinary se escolheu uma foto nova
      if (fotoUri) {
        dataForm.foto = await uploadFoto(idArtista, fotoUri);
      }

      if (!id) {
        dataForm.favorito = false;
        dataForm.criadoEm = Date.now();
      }

      // create, id novo ou update, id existente
      await artistaRef.child(idArtista).update(dataForm);

      setVisible(true);
    } catch (error) {
      alert('Erro: ' + (error.message || error));
      console.log('Erro: ', error);
    } finally {
      setSalvando(false);
    }
  };

  // fecha o aviso de sucesso e volta para a listagem
  const fecharSucesso = () => {
    setVisible(false);
    navigation.goBack();
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.conteudo}>
      <TouchableOpacity
        style={styles.fotoContainer}
        onPress={() => setOpcoesFoto(true)}>
        {fotoAtual ? (
          <Avatar.Image size={130} source={{ uri: fotoAtual }} />
        ) : (
          <Avatar.Icon size={130} icon="camera-plus" />
        )}
        <Text style={styles.fotoTexto}>
          Toque para tirar ou escolher a foto*
        </Text>
      </TouchableOpacity>

      {/* campos de texto */}
      <TextInput
        mode="outlined"
        label="Nome do Artista*"
        value={nome}
        onChangeText={setNome}
        style={styles.campo}
      />
      <TextInput
        mode="outlined"
        label="Banda (se houver)"
        value={banda}
        onChangeText={setBanda}
        style={styles.campo}
      />
      <TextInput
        mode="outlined"
        label="Descrição*"
        value={descricao}
        onChangeText={setDescricao}
        multiline={true}
        numberOfLines={4}
        style={styles.campo}
      />

      {/* lista para escolher o estilo de música */}
      <Menu
        visible={menuEstilo}
        onDismiss={() => setMenuEstilo(false)}
        anchor={
          <TouchableOpacity onPress={() => setMenuEstilo(true)}>
            <View pointerEvents="none">
              <TextInput
                mode="outlined"
                label="Estilo de música*"
                value={estilo}
                editable={false}
                right={<TextInput.Icon icon="menu-down" />}
                style={styles.campo}
              />
            </View>
          </TouchableOpacity>
        }>
        {ESTILOS.map((item) => (
          <Menu.Item
            key={item}
            title={item}
            onPress={() => {
              setEstilo(item);
              setMenuEstilo(false);
            }}
          />
        ))}
      </Menu>

      <TextInput
        mode="outlined"
        label="Função* (ex.: Vocalista)"
        value={funcao}
        onChangeText={setFuncao}
        style={styles.campo}
      />
      <TextInput
        mode="outlined"
        label="Data de Nascimento* (DD/MM/AAAA)"
        value={dataNascimento}
        onChangeText={(t) => setDataNascimento(formatarData(t))}
        maxLength={10}
        keyboardType="numeric"
        style={styles.campo}
      />
      <TextInput
        mode="outlined"
        label="Data de Falecimento (se houver)"
        value={dataFalecimento}
        onChangeText={(t) => setDataFalecimento(formatarData(t))}
        maxLength={10}
        keyboardType="numeric"
        style={styles.campo}
      />

      {/* botões de localização */}
      <Button
        mode="outlined"
        icon="map-marker"
        onPress={definirLocalizacao}
        loading={buscandoLocal}
        disabled={buscandoLocal}
        style={styles.botaoLocal}>
        Usar minha localização (GPS)
      </Button>
      <Button
        mode="outlined"
        icon="map"
        onPress={escolherNoMapa}
        style={styles.botaoLocal}>
        Escolher no mapa
      </Button>
      {latitude !== null && longitude !== null ? (
        <Text style={styles.localTexto}>
          Localização definida: {origem ? origem + ' ' : ''}(
          {Number(latitude).toFixed(5)}, {Number(longitude).toFixed(5)})
        </Text>
      ) : null}

      <Text style={styles.obrigatorio}>* Item obrigatório</Text>

      <Button
        mode="contained"
        onPress={salvar}
        loading={salvando}
        disabled={salvando}>
        {id ? 'Editar' : 'Salvar'}
      </Button>

      {/* janelinha de foto ou galeria */}
      <FotoDialog
        visible={opcoesFoto}
        onDismiss={() => setOpcoesFoto(false)}
        onCamera={() => pegarFoto('camera')}
        onGaleria={() => pegarFoto('galeria')}
      />

      {/* aviso de sucesso ao salvar */}
      <AppDialog
        visible={visible}
        icon="check-circle"
        title="Sucesso"
        message={
          id
            ? 'Artista atualizado com sucesso'
            : 'Artista cadastrado com sucesso!'
        }
        onDismiss={fecharSucesso}
      />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFF8E7' },
  conteudo: { padding: 16 },
  fotoContainer: { alignItems: 'center', marginBottom: 16 },
  fotoTexto: { marginTop: 8, color: '#333' },
  campo: { marginBottom: 12, backgroundColor: '#FFFFFF' },
  botaoLocal: { marginBottom: 8, borderColor: '#9A6700' },
  localTexto: { marginBottom: 8, color: '#333' },
  obrigatorio: { marginBottom: 12, color: '#555', fontSize: 12 },
});

export default ArtistaFormScreen;
