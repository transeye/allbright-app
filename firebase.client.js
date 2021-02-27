/**
 *
 *
 *
 *
 */
import firebase from 'firebase/app';
import 'firebase/auth';
import 'firebase/firestore';
import 'firebase/storage';


/**
 *
 *
 *
 *
 */
if (!firebase.apps.length) {
  firebase.initializeApp({
    apiKey: "AIzaSyDltoI_LUZUogYznniE3s9bfoNbDNgMiLE",
    authDomain: "delete-14bd8.firebaseapp.com",
    projectId: "delete-14bd8",
    storageBucket: "delete-14bd8.appspot.com",
    messagingSenderId: "911013036990",
    appId: "1:911013036990:web:e4d29bef480f63d789efef",
    measurementId: "G-PHT83EL9D2"
  });
}


/**
 *
 *
 *
 *
 */
export default firebase;
