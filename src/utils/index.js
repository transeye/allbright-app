/**
 *
 *
 *
 */
import AsyncStorage from '@react-native-async-storage/async-storage';
import RN, { Dimensions, Platform } from 'react-native';
const { height, width } = Dimensions.get('window');


/**
 *
 *
 *
 */
export const smallScreen = width <= 374;


/**
 *
 *
 *
 */
export const iPhoneX = Platform.OS === 'ios' && width === 375 && height === 812;


/**
 *
 *
 *
 */
export const getAsyncStorage = async key => {

  try {
    const maybe = await AsyncStorage.getItem(key);
    return JSON.parse(maybe);
  } catch(err) {
    return undefined;
  }
};


/**
 *
 *
 *
 */
export const fetchy = async (url, opts) => {

  try {
    const currRes = await fetch(url, opts);
    if (currRes.status !== 200) throw currRes;
    const response = await currRes.json();
    return [ response, null ];
  } catch(currError) {
    return [ null, currError ];
  }
}


/**
 *
 *
 *
 */
export const onNextFrame = async () => {
  return new Promise(ok => requestAnimationFrame(ok));
}


/**
 *
 *
 *
 */
export const openLink = txt => {

  if ((/^@/i).test(txt)) {
    const name = txt.replace('@', '');
    const base = 'https://www.instagram.com/';
    return RN.Linking.openURL(base + name);
  }

  if ((/^http/i).test(txt)) {
    return RN.Linking.openURL(txt);
  }

  if ((/^www/i).test(txt)) {
    const base = 'http://';
    const name = txt.trim();
    return RN.Linking.openURL(base + name);
  }

  if ((/^linkedin/i).test(txt)) {
    const base = 'https://www.';
    const name = txt.trim();
    return RN.Linking.openURL(base + name);
  }
};


/**
 *
 *
 *
 */
export const pause = (time, message) => {
  return new Promise(ok => {
    if (message) console.log(message);
    setTimeout(ok, time);
  });
}


/**
 * Example:
 *
 * getPath(['one', 'two'], {one: {two: 'hello'}});
 * => 'hello'
 */
export const getPath = (pathArr, target) => {

  // if (arguments.length < 2) return target => inner(target);
  return inner(target);

  /**
   *
   *
   *
   */
  function inner(target) {

    let result = target;

    for (let key of pathArr) {
      if (result[key] === undefined) return undefined;
      result = result[key];
    }

    return result;
  }
}


/**
 *
 *
 *
 */
export const exclude = (arr, value) => {

  return arr.filter(elm => elm !== value);
};


/**
 *
 *
 *
 */
export const groupArrByKey = (array, key) => {

  return array.reduce((acc, elm) => {
    const currKey = String(elm[key]);
    if (!acc[currKey]) acc[currKey] = [];
    acc[currKey].push(elm);
    return acc;
  }, {});
};


/**
 *
 *
 *
 */
export const getRandomStr = (length) => {

  var result = '';
  var characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  var charactersLength = characters.length;
  for (var i = 0; i < length; i++) result += characters.charAt(Math.floor(Math.random() * charactersLength));
  return result;
};


/**
 *
 *
 *
 */
export const clean = obj => {

  const store = { ...obj };

  for (var propName in store) {
    if (store[propName] === null || store[propName] === undefined) {
      delete store[propName];
    }
  }

  return store;
};


/**
 *
 *
 *
 */
export const fromRawFire = (key, objValue) => {

  const [ currKey ] = Object.keys(objValue);
  const [ value ] = Object.values(objValue);

  if (currKey === 'mapValue') {
    return module.exports.mapObj(
      value.fields,
      module.exports.fromRawFire,
    );
  }

  if (currKey === 'arrayValue') {
    const values = objValue.arrayValue.values;
    return module.exports.mapToArr(values, fromRawFire);
  }

  switch (currKey) {
    case 'integerValue': return Number.parseInt(value);
    case 'nullValue': return null;
    default: return value;
  }
}


/**
 *
 *
 *
 */
export const mapToArr = (obj={}, callback) => {

  return Object.keys(obj).map((key, idx) => {
    return callback(key, obj[key], idx);
  });
};


/**
 *
 *
 *
 */
export const filterToArray = (obj={}, callback) => {

  if (!obj) return [];
  return Object.keys(obj).filter((key, idx) => {
    return callback(key, obj[key], idx);
  }).map(key => ({ key, ...obj[key] }));
}


/**
 *
 *
 *
 */
export const mapObj = (obj={}, callback) => {


  return Object.keys(obj).reduce((acc, key, idx) => {
    acc[key] = callback(key, obj[key], idx);
    return acc;
  }, {});
};


/**
 *
 *
 *
 */
export const mapToObjectByKey = (arr=[], key) => {

  return arr.reduce((acc, elm) => {
    const currKeyValue = elm[key];
    acc[currKeyValue] = elm;
    return acc;
  }, {});
}


/**
 *
 *
 *
 */
export const mapObjectAsArray = (obj) => {

  return Object.keys(obj).map(key => {
    const currValue = obj[key];
    return {...currValue, key};
  });
};


/**
 *
 *
 *
 */
export const mapAsync = async (array=[], asyncFun) => {

  const store = [];

  for (let i = 0; i < array.length; i++) {
    const currElm = array[i];
    const nextElm = await asyncFun(currElm, i);
    store.push(nextElm);
  }

  return store;
}


/**
 *
 *
 *
 */
export const reduceToArr = (obj, callback, acc) => {

  return Object.keys(obj).reduce((acc, key, idx) => {
    return callback(acc, key, obj[key], idx);
  }, acc);
};


/**
 *
 *
 *
 */
export const trimStr = (str, maxLength) => {
  if (!str) return;
  if (str.length >= maxLength) return str.substring(0, maxLength) + '...';
  return str;
};


/**
 *
 *
 *
 */
export const uuid = () => {
  var s4 = () => Math.floor((1 + Math.random()) * 0x10000).toString(16).substring(1);
  return s4() + s4() + '-' + s4() + '-' + s4() + '-' + s4() + '-' + s4() + s4() + s4();
};
