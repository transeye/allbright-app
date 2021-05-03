import React from 'react';
import * as Recoil from 'recoil';
import RN from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Purchases from 'react-native-purchases';
import * as R from 'ramda';

import config from '../../config';
import * as c from '../constants';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as H from '../utils/hooks';


/**
 *
 *
 *
 */
export default function AsyncAtoms(props) {

  console.log('AsyncAtoms:render');
  const prevUserInfo = React.useRef();
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const setIsBoarding = Recoil.useSetRecoilState(A.isBoarding);
  const setHasWatch = Recoil.useSetRecoilState(A.hasWatch);
  const setConnIds = Recoil.useSetRecoilState(A.connIds);
  const setBookmarks = Recoil.useSetRecoilState(A.bookmarks);
  React.useEffect(() => { onUserChange(); }, [userState]);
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
  async function onUserChange() {

    if (!userState?.id) return;
    const connsIds = await f.getConnections();
    await Purchases.setup(config.REVENUE_CAT, userState?.id);
    const payInfo = await Purchases.getPurchaserInfo();
    console.log(`payInfo`, JSON.stringify(payInfo, null, 2));

    RN.unstable_batchedUpdates(() => {
      setConnIds(connsIds)
    });
  }
}
