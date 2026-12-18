import firebase from 'firebase';

const firebaseConfig = {
  apiKey: 'AIzaSyDYogfeXMLh8-8ZTR8x3BEqCY5RQRearSM',
  authDomain: 'catalogo-artistas-c0e06.firebaseapp.com',
  databaseURL: 'https://catalogo-artistas-c0e06-default-rtdb.firebaseio.com',
  projectId: 'catalogo-artistas-c0e06',
  storageBucket: 'catalogo-artistas-c0e06.firebasestorage.app',
  messagingSenderId: '445607326946',
  appId: '1:445607326946:web:05f3f413ae8765538c5abb',
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

export default firebase;
