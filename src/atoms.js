import React from 'react';
import * as Recoil from 'recoil';
import AsyncStorage from '@react-native-async-storage/async-storage';

import * as c from './constants';
import * as u from './utils';
import * as f from './utils/firebase';


/**
 *
 *
 *
 */
export const userState = Recoil.atom({
  key: 'userState',
  default: undefined,
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.USER_INFO);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.USER_INFO, txtValue);
  })]
});


/**
 *
 *
 *
 */
export const isBoarding = Recoil.atom({
  key: 'isBoarding',
  default: false,
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.IS_BOARDING);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.IS_BOARDING, txtValue);
  })]
});


/**
 *
 *
 *
 */
export const hasWatch = Recoil.atom({
  key: 'hasWatch',
  default: false,
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    if (!newValue) return await AsyncStorage.removeItem(c.HAS_WATCH);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.HAS_WATCH, txtValue);
  })]
});


/**
 *
 *
 *
 */
export const connIds = Recoil.atom({
  key: 'connectionsIds',
  default: undefined,
  // new Promise(async resolve => {
  //   const refreshToken = await AsyncStorage.getItem(c.REFRESH_TOKEN);
  //   if (!refreshToken) return resolve([]);
  //   const data = await f.getConnections();
  //   // console.log(`connIds:default`, JSON.stringify(data, null, 2));
  //   await AsyncStorage.setItem(c.CACHE_CONNECTIONS_IDS, JSON.stringify(data));
  //   return resolve(data);
  // }),
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    // console.log(`connIds:newValue`, JSON.stringify(newValue, null, 2));
    if (!newValue) return await AsyncStorage.removeItem(c.CONNECTIONS_IDS);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.CONNECTIONS_IDS, txtValue);
  })]
});


/**
 *
 *
 *
 */
export const bookmarks = Recoil.atom({
  key: 'bookmarks',
  // default: new Promise(async resolve => {
  //   const maybeBookmarks = await AsyncStorage.getItem(c.BOOK_MARKS);
  //   if (maybeBookmarks) return resolve(JSON.parse(maybeBookmarks));
  //   return resolve([]);
  // }),
  effects_UNSTABLE: [ args => args.onSet(async newValue => {
    // console.log(`bookmarks:newValue`, JSON.stringify(newValue, null, 2));
    if (!newValue) return await AsyncStorage.removeItem(c.BOOK_MARKS);
    const txtValue = JSON.stringify(newValue);
    await AsyncStorage.setItem(c.BOOK_MARKS, txtValue);
  })]
});
