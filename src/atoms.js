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

    const maybeUser = await AsyncStorage.getItem(c.USER_INFO);
    const maybeConnIds = await AsyncStorage.getItem(c.CACHE_CONNECTIONS_IDS);
    // if (maybeConnIds) return resolve(JSON.parse(maybeConnIds));
    const currUserInfo = maybeUser && JSON.parse(maybeUser);

    const queries = [
      { where: { fieldFilter: { op: 'EQUAL', field: { fieldPath: 'requesterId' }, value: { stringValue: currUserInfo.id } } } },
      { where: { fieldFilter: { op: 'EQUAL', field: { fieldPath: 'receiverId'  }, value: { stringValue: currUserInfo.id } } } },
    ];

    const queryResult = (await Promise.all(queries.map(q => f.query('connections', q)))).flat();
    const data = queryResult.reduce(byOthersInfo, {});
    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_IDS, JSON.stringify(data));
    return resolve(data);

    /**
     *
     *
     *
     */
    function byOthersInfo(acc, elm) {

      const { requesterId, receiverId } = elm;
      const [ otherId ] = u.exclude([requesterId, receiverId], currUserInfo.id);
      const amRequester = elm.requesterId === currUserInfo.id;
      acc[otherId] = { isMe: amRequester, state: elm.state, id: elm.id };
      return acc;
    }
  })
});
