/**
 *
 *
 *
 *
 *  Resources:
 *  - https://firebase.google.com/docs/reference/rest/auth
 *  - https://firebase.google.com/docs/firestore/use-rest-api
 *  - https://firebase.google.com/docs/firestore/reference/rest
 *  - https://stackoverflow.com/q/46806545
 * - https://stackoverflow.com/q/38233687
 */
'use strict';

import AsyncStorage from '@react-native-async-storage/async-storage';
import dayjs from 'dayjs';
import * as utils from './index';
import baseConfig from '../../config';
import * as c from '../constants';


/**
 *
 *
 *
 */
const config = {
  apiKey: "AIzaSyA5knxokt6MN24qqLpdsUJd4lGf_YX7I2s",
  authDomain: "allbright-496e8.firebaseapp.com",
  projectId: "allbright-496e8",
  storageBucket: "allbright-496e8.appspot.com",
  messagingSenderId: "812776786652",
  appId: "1:812776786652:web:3157ebdd6527bbd09e8219"
};


/**
 *
 *
 *
 */
export const baseAuth = 'https://identitytoolkit.googleapis.com';
export const baseStorage = 'https://firebasestorage.googleapis.com';
export const baseFirestore = 'https://firestore.googleapis.com';
export const baseImage = `${baseStorage}/v0/b/${config.storageBucket}/o`;


/**
 *
 *
 *  {
 *    kind: 'identitytoolkit#VerifyPasswordResponse',
 *    localId: 'f6effedad55debd98fbdc801cf03a407',
 *    email: 'digital@allbright.co',
 *    displayName: 'AllBright',
 *    idToken: '...',
 *    registered: true,
 *    profilePicture: '...',
 *    refreshToken: '...',
 *    expiresIn: 3600,
 *  }
 *
 */
export const login = async (email, password) => {

  const PATH_URL = [
    `${baseAuth}/v1/accounts`,
    `signInWithPassword?key=${config.apiKey}`
  ].join(':');

  const payload = {
    email,
    password,
    returnSecureToken: true
  };

  const opts = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  };

  return await (await fetch(PATH_URL, opts)).json();
};


/**
 *
 *
 *
 */
export const getOwnInfo = async authLocalId => {

  const currTime = dayjs().unix();
  const expireTime = +(await AsyncStorage.getItem(c.ACCESS_TOKEN_TIME));
  const accessToken = await AsyncStorage.getItem(c.ACCESS_TOKEN);
  const isExpire = (currTime - expireTime) > 3600;
  // if (isExpire) // if "isExpire" do something...

  const PATH_URL = [
    `${baseFirestore}/v1beta1/projects`,
    `/${config.projectId}/databases/(default)/documents`,
    `/users/${authLocalId}`
  ].join('');

  const headers = {
    authorization: `Bearer ${accessToken}`,
    accept: 'application/json',
  };

  return await (await fetch(PATH_URL, {headers})).json();
};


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
