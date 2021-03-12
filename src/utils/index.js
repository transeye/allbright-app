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
exports.trimStr = (str, maxLength) => {
  if (!str) return;
  if (str.length >= maxLength) return str.substring(0, maxLength) + '...';
  return str;
};
