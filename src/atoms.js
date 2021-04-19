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
  default: undefined
});


/**
 *
 *
 *
 */
export const isBoarding = Recoil.atom({
  key: 'isBoarding',
  default: false
});


/**
 *
 *
 *
 */
export const connIds = Recoil.atom({
  key: 'connectionsIds',
  default: new Promise(async resolve => {

    const maybeConnIds = await AsyncStorage.getItem(c.CACHE_CONNECTIONS_IDS);
    // if (maybeConnIds) resolve(JSON.parse(maybeConnIds));
    const data = await f.getConnections();
    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_IDS, JSON.stringify(data));
    return resolve(data);
  })
});
