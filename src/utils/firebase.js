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
 *  - https://stackoverflow.com/q/38233687
 */
'use strict';

import { Alert } from 'react-native';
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
    returnSecureToken: true,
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
export const reset = async email => {

  const PATH_URL = [
    `${baseAuth}/v1/accounts`,
    `sendOobCode?key=${config.apiKey}`
  ].join(':');

  const payload = {
    requestType: 'PASSWORD_RESET',
    email: email,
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
 *  {
 *    kind: 'identitytoolkit#SignupNewUserResponse',
 *    localId: 'f6effedad55debd98fbdc801cf03a407',
 *    email: 'digital@allbright.co',
 *    displayName: 'AllBright',
 *    idToken: '...',
 *    refreshToken: '...',
 *    expiresIn: 3600,
 *  }
 *
 */
export const signup = async (email, password, extras) => {

  const PATH_URL = [
    `${baseAuth}/v1/accounts`,
    `signUp?key=${config.apiKey}`
  ].join(':');

  const payload = {
    email,
    password,
    returnSecureToken: true,
    ...extras,
  };

  const opts = {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  };

  try {
    const response = await (await fetch(PATH_URL, opts)).json();
    return [ response, null ];
  } catch(currError) {
    return [ null, currError ];
  }
};


/**
 *
 *
 *
 */
export const onTokenExpired = () => {

  const TITLE = 'Session expired';
  const MSG = 'Your session has expired, to continue using the app login again';
  Alert.alert(TITLE, MSG, {text: 'OK', onPress: onLogout});
  async function onLogout() { await AsyncStorage.clear(); }
};


/**
 *
 *
 *
 */
export const getAccessToken = async () => {

  const currTime = dayjs().unix();
  const expireTime = +(await AsyncStorage.getItem(c.ACCESS_TOKEN_TIME));
  const accessToken = await AsyncStorage.getItem(c.ACCESS_TOKEN);
  const refreshToken = await AsyncStorage.getItem(c.REFRESH_TOKEN);
  const isExpire = (currTime - expireTime) > 3600;
  if (!isExpire) return accessToken;

  const PATH_URL = `https://securetoken.googleapis.com/v1/token?key=${config.apiKey}`;
  const headers = { 'Content-Type': 'application/x-www-form-urlencoded' };
  const payload = {grant_type: 'refresh_token', refresh_token: refreshToken};
  const body = utils.mapToArr(payload, (key, value) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`).join('&');
  const opts = { method: 'POST', headers, body };
  const authRes = await (await fetch(PATH_URL, opts)).json();
  if (authRes?.error?.message === 'TOKEN_EXPIRED') return onTokenExpired();
  if (authRes?.error?.message === 'INVALID_REFRESH_TOKEN') return onTokenExpired();

  await AsyncStorage.setItem(c.REFRESH_TOKEN, authRes.refresh_token);
  await AsyncStorage.setItem(c.REFRESH_TOKEN_TIME, String(dayjs().unix()));
  await AsyncStorage.setItem(c.ACCESS_TOKEN, authRes.id_token);
  await AsyncStorage.setItem(c.ACCESS_TOKEN_TIME, String(dayjs().unix()));
  return authRes.access_token;
};


/**
 *
 *
 *
 */
export const authUpdate = async data => {

  const PATH_URL = `https://identitytoolkit.googleapis.com/v1/accounts:update?key=${config.apiKey}`;
  const accessToken = await getAccessToken();

  const opts = {
    method: 'POST',
    body: JSON.stringify({ idToken: accessToken, ...data }),
    headers: { 'Content-Type': 'application/json' },
  };

  return await (await fetch(PATH_URL, opts)).json();
}


/**
 *
 *
 *  Resources:
 *  - https://cloud.google.com/firestore/docs/reference/rest/v1beta1/projects.databases.documents/get
 */
export const get = async (collection, doc) => {

  const name = `projects/${config.projectId}/databases/(default)/documents/${collection}/${doc}`;
  const PATH_URL = `${baseFirestore}/v1beta1/${name}`;
  const accessToken = await getAccessToken();

  const opts = {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  };

  const raw = await (await fetch(PATH_URL, opts)).json();
  if (raw.error) console.log('get:raw.error', raw.error);
  return utils.mapObj(raw.fields, utils.fromRawFire);
};


/**
 *
 *
 *  Resources:
 *  - https://cloud.google.com/firestore/docs/reference/rest/v1beta1/projects.databases.documents/get
 */
export const getOutAuth = async (collection, doc) => {

  const name = `projects/${config.projectId}/databases/(default)/documents/${collection}/${doc}`;
  const PATH_URL = `${baseFirestore}/v1beta1/${name}`;
  const headers = {'Content-Type': 'application/json', 'Accept': 'application/json'}

  const opts = { method: 'GET', headers };
  const raw = await (await fetch(PATH_URL, opts)).json();
  if (raw.error) console.log('get:raw.error', raw.error);
  return utils.mapObj(raw.fields, utils.fromRawFire);
};


/**
 *
 *  Example:
 *
 *  select: { fields: [{ fieldPath: 'requesterId' }] },
 *  where: {
 *    compositeFilter: {
 *      op: 'AND',
 *      filters: [
 *        { fieldFilter: { op: 'EQUAL', field: { fieldPath: actorType }, value: { stringValue: TEST_ID } } },
 *        { fieldFilter: { op: 'EQUAL', field: { fieldPath: 'state' }, value: { stringValue: 'ACCEPTED' } } }
 *      ]
 *    }
 *  }
 *
 *
 *  Resources:
 *  - https://cloud.google.com/firestore/docs/reference/rest/v1beta1/projects.databases.documents/runQuery
 */
export const query = async (collection, queryOpts) => {

  const name = `projects/${config.projectId}/databases/(default)/documents`;
  const PATH_URL = `${baseFirestore}/v1/${name}:runQuery`;
  const accessToken = await getAccessToken();
  const structuredQuery = { ...queryOpts, from: [{collectionId: collection}] };

  const opts = {
    method: 'POST',
    body: JSON.stringify({ structuredQuery }),
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  };

  const raw = await (await fetch(PATH_URL, opts)).json();
  if (raw.error || raw[0]?.error) console.log('query:raw.error', raw.error || raw[0]?.error);
  if (raw.length === 1 && !raw[0].documents && !raw[0].document) return [];
  return raw.map(elm => utils.mapObj(elm.document.fields, utils.fromRawFire))
};


/**
 *
 *
 *  Resources:
 *  - https://cloud.google.com/firestore/docs/reference/rest/v1beta1/projects.databases.documents/list
 */
export const list = async collection => {

  const name = `projects/${config.projectId}/databases/(default)/documents/${collection}`;
  const PATH_URL = `${baseFirestore}/v1beta1/${name}?pageSize=400`;
  const accessToken = await getAccessToken();

  const opts = {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  };

  const raw = await (await fetch(PATH_URL, opts)).json();
  if (raw.error) console.log('raw.error', raw.error);
  return raw.documents.map(doc => utils.mapObj(doc.fields, utils.fromRawFire));
};


/**
 *
 *
 *  Resources:
 *  - https://cloud.google.com/firestore/docs/reference/rest/v1beta1/projects.databases.documents/createDocument
 */
export const create = async (collection, doc, data) => {

  const name = `projects/${config.projectId}/databases/(default)/documents/${collection}`;
  const PATH_URL = `${baseFirestore}/v1beta1/${name}?documentId=${doc}`;
  const fields = utils.mapObj(data, toStoreFields);
  const accessToken = await getAccessToken();

  const opts = {
    method: 'POST',
    body: JSON.stringify({fields}),
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  };

  const raw = await (await fetch(PATH_URL, opts)).json();
  if (raw?.error) console.log('create:raw?.error', raw?.error);
  return utils.mapObj(raw.fields, utils.fromRawFire);
};


/**
 *
 *
 *
 *
 *
 */
export const patch = async (collection, doc, data) => {

  const name = `projects/${config.projectId}/databases/(default)/documents/${collection}/${doc}`;
  const paths = Object.keys(data).map(key => `updateMask.fieldPaths=${key}`).join('&');
  const query = 'currentDocument.exists=true&' + paths;
  const PATH_URL = `${baseFirestore}/v1beta1/${name}?${query}`;
  const fields = utils.mapObj(data, toStoreFields);
  const accessToken = await getAccessToken();

  const opts = {
    method: 'PATCH',
    body: JSON.stringify({name, fields}),
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  };

  const raw = await (await fetch(PATH_URL, opts)).json();
  if (raw?.error) console.log('patch:raw?.error', raw?.error);
  return utils.mapObj(raw.fields, utils.fromRawFire);
};


/**
 *
 *
 *
 */
export const commit = async writes => {

  const PATH_URL = `${baseFirestore}/v1/projects/${config.projectId}/databases/(default)/documents:commit`;
  const accessToken = await getAccessToken();

  const opts = {
    method: 'POST',
    body: JSON.stringify({writes}),
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    },
  };

  const raw = await (await fetch(PATH_URL, opts)).json();
  if (raw?.error) console.log('patch:raw?.error', raw?.error);
  return raw;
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
  const accessToken = await getAccessToken();

  const opts = {
    method: 'POST',
    body: store,
    headers: {
      'Authorization': `Bearer ${accessToken}`,
      'Content-Type': 'multipart/form-data',
      'Accept': 'application/json',
    },
  };

  const QUERY = '?uploadType=multipart&name=' + utils.uuid();
  const BASE_PATH = `${baseStorage}/v0/b/${config.storageBucket}/o`;
  const PATH_URL = BASE_PATH + QUERY;
  return await (await fetch(PATH_URL, opts)).json();
};


/**
 *
 *
 *
 */
export const getConnections = async () => {

  const maybeUser = await AsyncStorage.getItem(c.USER_INFO);
  const currUserInfo = maybeUser && JSON.parse(maybeUser);
  if (!currUserInfo) return {};

  const queries = [
    { where: { fieldFilter: { op: 'EQUAL', field: { fieldPath: 'requesterId' }, value: { stringValue: currUserInfo.id } } } },
    { where: { fieldFilter: { op: 'EQUAL', field: { fieldPath: 'receiverId'  }, value: { stringValue: currUserInfo.id } } } },
  ];

  const queryResult = (await Promise.all(queries.map(q => query('connections', q)))).flat();
  // console.log(`getConnections:${currUserInfo.firstName}:${currUserInfo.id}`, JSON.stringify(queryResult, null, 2));
  return queryResult.reduce(byOthersInfo, {});

  /**
   *
   *
   *
   */
  function byOthersInfo(acc, elm) {

    const { requesterId, receiverId } = elm;
    const [ otherId ] = utils.exclude([requesterId, receiverId], currUserInfo.id);
    const amRequester = elm.requesterId === currUserInfo.id;
    acc[otherId] = { isMe: amRequester, state: elm.state, id: elm.id };
    return acc;
  }
}

/**
 *
 *
 *
 */
export const onFetchOnDemandEvents = async () => {

  const opts = {
    where: {
      fieldFilter: {
        value: { arrayValue: {values: [{booleanValue: false}, {stringValue: ''}]}},
        field: { fieldPath: 'recordedEventVideoUrl' },
        op: 'NOT_IN',
      }
    }
  };

  return await query('events', opts);
};


/**
 *
 *
 *  removeAllFromArray vs appendMissingElements
 */
export const joinEvent = async (evt, user) => {
  const updateToEvents = {
    update: {
      name: `projects/allbright-496e8/databases/(default)/documents/events/${evt.id}`,
    },
    updateMask: {fieldPaths: []},
    currentDocument: {exists: true},
    updateTransforms: [
      {
        fieldPath: 'attendees',
        appendMissingElements: {
          values: [
            {
              mapValue: {
                fields: {
                  id: {
                    stringValue: user.id,
                  },
                  guests: {
                    integerValue: 0,
                  },
                },
              },
            },
          ],
        },
      },
    ],
  };

  const updateToUser = {
    update: {
      name: `projects/allbright-496e8/databases/(default)/documents/users/${user.id}`,
    },
    updateMask: {fieldPaths: []},
    currentDocument: {exists: true},
    updateTransforms: [
      {
        fieldPath: 'events',
        appendMissingElements: {
          values: [{stringValue: evt.id}],
        },
      },
    ],
  };

  return await commit([updateToEvents, updateToUser]);
};


/**
 *
 *
 *  removeAllFromArray vs appendMissingElements
 */
export const leaveEvent = async (evt, user) => {
  const updateToEventsOld = {
    update: {
      name: `projects/allbright-496e8/databases/(default)/documents/events/${evt.id}`,
    },
    updateMask: {fieldPaths: []},
    currentDocument: {exists: true},
    updateTransforms: [
      {
        fieldPath: 'attendees',
        removeAllFromArray: {
          values: [{stringValue: user.id}],
        },
      },
    ],
  };

  const eventAttendee = evt.attendees.find(
    (attendee) => attendee?.id === user.id,
  );
  const eventAttendeeFields = Object.keys(eventAttendee).reduce((acc, key) => {
    const value = eventAttendee[key];
    let valueType;
    if (Number.isInteger(value)) {
      valueType = 'integerValue';
    } else if (typeof value === 'boolean') {
      valueType = 'booleanValue';
    } else if (typeof value === 'string') {
      valueType = 'stringValue';
    }
    acc[key] = {[valueType]: value};
    return acc;
  }, {});

  const updateToEvents = {
    update: {
      name: `projects/allbright-496e8/databases/(default)/documents/events/${evt.id}`,
    },
    updateMask: {fieldPaths: []},
    currentDocument: {exists: true},
    updateTransforms: [
      {
        fieldPath: 'attendees',
        removeAllFromArray: {
          values: [
            {
              mapValue: {
                fields: eventAttendeeFields,
              },
            },
          ],
        },
      },
    ],
  };

  const updateToUser = {
    update: {
      name: `projects/allbright-496e8/databases/(default)/documents/users/${user.id}`,
    },
    updateMask: {fieldPaths: []},
    currentDocument: {exists: true},
    updateTransforms: [
      {
        fieldPath: 'events',
        removeAllFromArray: {
          values: [{stringValue: evt.id}],
        },
      },
    ],
  };

  return await commit([updateToEventsOld, updateToEvents, updateToUser]);
};


/**
 *
 *
 *  removeAllFromArray vs appendMissingElements
 */
export const readArticle = async (article, user) => {

  const updateToArticles = {
    update: { name: 'projects/allbright-496e8/databases/(default)/documents/articles/' + article.id },
    updateMask: { fieldPaths: [] },
    currentDocument: { exists: true },
    updateTransforms: [{
      fieldPath: 'readBy',
      appendMissingElements: {
        values: [{stringValue: user.id }]
      }
    }]
  };

  return await commit([updateToArticles]);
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
