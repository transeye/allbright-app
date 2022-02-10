import React from 'react';
import * as Recoil from 'recoil';
import RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases from 'react-native-purchases';
import DeviceInfo from 'react-native-device-info';
import dayjs from 'dayjs';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as c from '../constants';
import * as u from '../utils';
import getSubscription from '../utils/getSubscription';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as H from '../utils/hooks';



const VERSION = DeviceInfo.getVersion();
const BUILD = DeviceInfo.getBuildNumber();
const APP_NUM = VERSION + '.' + BUILD;



export default function AsyncAtoms(props) {

  const appState = H.useAppState();
  const prevUserInfo = React.useRef();
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const setIsBoarding = Recoil.useSetRecoilState(A.isBoarding);
  const setConnIds = Recoil.useSetRecoilState(A.connIds);
  const setBookmarks = Recoil.useSetRecoilState(A.bookmarks);
  React.useEffect(() => { onAppStateChange(); }, [appState]);
  React.useEffect(() => { onInit(); }, []);
  return null;


  async function onInit() {
    try {
      const maybeUser = await u.getAsyncStorage(c.USER_INFO);
      const maybeIsBoarding = await AsyncStorage.getItem(c.IS_BOARDING);
      const maybeHasWatch = await AsyncStorage.getItem(c.HAS_WATCH);
      const maybeConnsIds = await AsyncStorage.getItem(c.CONNECTIONS_IDS);
      if (maybeUser?.id) var maybeFire = await f.get('users', maybeUser?.id);

      RN.unstable_batchedUpdates(() => {
        if (maybeFire) setUserState(maybeFire);
        if (maybeIsBoarding) setIsBoarding(JSON.parse(maybeIsBoarding));
        if (maybeConnsIds) setConnIds(JSON.parse(maybeConnsIds));
        props.setIsLoading(false);
      });
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  async function onAppStateChange() {
    try {
      if (appState !== 'active' || !userState?.id) return;
      const subscription = await getSubscription(userState);
      const isPaid = !!subscription?.id;
      const isClub = subscription.isClub;
      const payload = { lastActiveAt: dayjs().unix(), isPaid, isClub, version: APP_NUM };
      await f.patch('users', userState.id, payload);
      setUserState(prev => ({...prev, isPaid, isClub}));

      const connections = await f.getConnections();
      setConnIds({...connections});
    } catch (err) {
      Sentry.captureException(err);
    }
  }
}
