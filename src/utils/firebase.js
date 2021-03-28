/**
 *
 *
 *
 *
 *  Resources:
 *  - https://firebase.google.com/docs/firestore/use-rest-api
 *  - https://firebase.google.com/docs/firestore/reference/rest
 *  - https://stackoverflow.com/q/46806545
 */
'use strict';


const utils = require('./index');
const baseConfig = require('../../config').default;
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as c from '../constants';


/**
 *
 *
 *
 */
const config = {
  apiKey: "AIzaSyDltoI_LUZUogYznniE3s9bfoNbDNgMiLE",
  authDomain: "delete-14bd8.firebaseapp.com",
  projectId: "delete-14bd8",
  storageBucket: "delete-14bd8.appspot.com",
  messagingSenderId: "911013036990",
  appId: "1:911013036990:web:e4d29bef480f63d789efef",
  measurementId: "G-PHT83EL9D2"
};


/**
 *
 *
 *
 */
export const baseStorage = 'https://firebasestorage.googleapis.com';
export const baseFirestore = 'https://firestore.googleapis.com';
export const baseImage = `${baseStorage}/v0/b/${config.storageBucket}/o`;


/**
 *
 *
 *
 *
 */
export const refreshToken = async () => {

  const info = JSON.parse(await AsyncStorage.getItem(c.AUTH_INFO));
  const BASE_URL = baseConfig.BASE_PATH + '/api/custom-token';
  const opts = { method: 'POST', headers: { JWT: info.JWT } };
  const newFireToken = await fetch(BASE_URL, opts);
  const newInfo = { ...info, FIRE_TOKEN: newFireToken };
  await AsyncStorage.setItem(c.AUTH_INFO, JSON.stringify(newInfo));
};


/**
 *
 *
 *
 *
 */
export const get = async function get(collection, doc, isRefreshTry) {

  const name = `projects/${config.projectId}/databases/(default)/documents/${collection}/${doc}`;
  const PATH_URL = `${baseFirestore}/v1beta1/${name}`;

  const info = JSON.parse(await AsyncStorage.getItem(c.AUTH_INFO));
  const authorization = `Bearer ${info.FIRE_TOKEN}`;
  const accept = 'application/json';
  const headers = { authorization, accept };
  const opts = { headers, method: 'GET' };

  const raw = await (await fetch(PATH_URL, opts)).json();
  console.log(`raw`, raw);
  if (raw?.error?.code !== 401) return utils.mapObj(raw.fields, toSimple);
  if (isRefreshTry) return 'Not authorized';
  await refreshToken(); return await get(collection, doc, true);
}


/**
 *
 *
 *
 *
 *
 */
export const patch = async function patch(collection, doc, data, isRefreshTry) {

  const name = `projects/${config.projectId}/databases/(default)/documents/${collection}/${doc}`;
  const paths = Object.keys(data).map(key => `updateMask.fieldPaths=${key}`).join('&');
  const query = 'currentDocument.exists=true&' + paths;
  const fields = utils.mapObj(data, toStoreFields);
  const payload = { name, fields };

  const info = JSON.parse(await AsyncStorage.getItem(c.AUTH_INFO));
  const authorization = `Bearer ${info.FIRE_TOKEN}`;
  const accept = 'application/json';
  const headers = { authorization, accept, 'Content-Type': accept };
  const opts = { headers, method: 'PATCH', body: JSON.stringify(payload) };
  const PATH_URL = `${baseFirestore}/v1beta1/${name}?${query}`;
  const raw = await (await fetch(PATH_URL, opts)).json();
  if (raw?.error?.code !== 401) return utils.mapObj(raw.fields, toSimple);
  if (isRefreshTry) return 'Not authorized';
  await refreshToken(); return await patch(collection, doc, data, true);

  /**
   *
   *
   *
   */
  function toStoreFields(key, elm, idx) {

    const currType = Object.prototype.toString.call(elm);
    if (currType === '[object String]') return {stringValue: elm};
    if (currType === '[object Array]') return {arrayValue: { values: elm.map(sub => toStoreFields(undefined, sub)) }};
    if (currType === '[object Object]') return {mapValue: {fields: utils.mapObj(elm, toStoreFields)}};
    if (currType === '[object Boolean]') return {booleanValue: elm};
    if (currType === '[object Number]') return {integerValue: elm};
    return elm;
  }
};


/**
 *
 *
 *
 *
 *  Resources:
 *  -
 */
export const upload = async file => {

  const store = new FormData();
  store.append('photo', {uri: file.path, name: 'photo.jpg', type: 'image/jpeg'});
  const QUERY = '?uploadType=multipart&name=' + utils.uuid();
  const BASE_PATH = `${baseStorage}/v0/b/${config.storageBucket}/o`;
  const PATH_URL = BASE_PATH + QUERY;

  const info = JSON.parse(await AsyncStorage.getItem(c.AUTH_INFO));
  const authorization = `Bearer ${info.FIRE_TOKEN}`;
  const headers = { authorization, accept: 'application/json', 'Content-Type': 'multipart/form-data' };
  const opts = { method: 'POST', body: store, headers };
  return await (await fetch(PATH_URL, opts)).json();
};


/**
 *
 *
 *
 */
export function toSimple(key, objValue) {

  const [ currKey ] = Object.keys(objValue);
  const [ value ] = Object.values(objValue);
  if (currKey !== 'arrayValue') return value;
  const values = objValue.arrayValue.values;
  return utils.mapToArr(values, toSimple);
}
