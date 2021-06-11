import React from 'react';
import * as Recoil from 'recoil';
import RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases from 'react-native-purchases';
import DeviceInfo from 'react-native-device-info';
import dayjs from 'dayjs';
import * as R from 'ramda';

import config from '../../config';
import * as c from '../constants';
import * as a from '../utils/api';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as H from '../utils/hooks';


/**
 *
 *
 *
 */
const VERSION = DeviceInfo.getVersion();
const BUILD = DeviceInfo.getBuildNumber();
const APP_NUM = VERSION + '.' + BUILD;


/**
 *
 *
 *
 */
export default function AsyncAtoms(props) {

  const appState = H.useAppState();
  const prevUserInfo = React.useRef();
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const setIsBoarding = Recoil.useSetRecoilState(A.isBoarding);
  const setHasWatch = Recoil.useSetRecoilState(A.hasWatch);
  const setConnIds = Recoil.useSetRecoilState(A.connIds);
  const setBookmarks = Recoil.useSetRecoilState(A.bookmarks);
  React.useEffect(() => { onAppStateChange(); }, [appState]);
  React.useEffect(() => { onInit(); }, []);
  return null;

  /**
   *
   *
   *
   */
  async function onInit() {

    const maybeUser = await AsyncStorage.getItem(c.USER_INFO);
    const maybeIsBoarding = await AsyncStorage.getItem(c.IS_BOARDING);
    const maybeHasWatch = await AsyncStorage.getItem(c.HAS_WATCH);
    const maybeConnsIds = await AsyncStorage.getItem(c.CONNECTIONS_IDS);

    RN.unstable_batchedUpdates(() => {
      if (maybeUser) setUserState(JSON.parse(maybeUser));
      if (maybeIsBoarding) setIsBoarding(JSON.parse(maybeIsBoarding));
      if (maybeHasWatch) setHasWatch(JSON.parse(maybeHasWatch));
      if (maybeConnsIds) setConnIds(JSON.parse(maybeConnsIds));
      props.setIsLoading(false);
    });
  }

  /**
   *
   *
   *
   */
  async function onAppStateChange() {

    if (appState !== 'active' || !userState?.id) return;
    const isPaid = await a.onCheckIsPaying(userState);
    const isClub = await a.onCheckIsClub(userState);
    const payload = { lastActiveAt: dayjs().unix(), isPaid, isClub, version: APP_NUM };
    await f.patch('users', userState.id, payload);
    setUserState(prev => ({...prev, isPaid, isClub}));
  }
}
