/**
 *
 *
 *
 */
import { Dimensions, Platform } from 'react-native';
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
export const pause = (time, message) => {
  return new Promise(ok => {
    if (message) console.log(message);
    setTimeout(ok, time);
  });
}


/**
 *
 *
 *
 */
export const mapToArr = (obj, callback) => {

  return Object.keys(obj).map((key, idx) => {
    return callback(key, obj[key], idx);
  });
};


/**
 *
 *
 *
 */
export const mapObj = (obj, callback) => {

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
export const mapToObjectByKey = (arr, key) => {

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
