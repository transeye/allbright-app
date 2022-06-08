import React from 'react';
import RN from 'react-native';
import axios from 'axios';
import dayjs from 'dayjs';
import * as Recoil from 'recoil';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as c from '../constants';
import * as u from '../utils';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as H from '../utils/hooks';

const VERSION = DeviceInfo.getVersion();
const BUILD = DeviceInfo.getBuildNumber();
const APP_NUM = VERSION + '.' + BUILD;


export default function AsyncAtoms(props) {

  const appState = H.useAppState();
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const setIsBoarding = Recoil.useSetRecoilState(A.isBoarding);
  const setConnIds = Recoil.useSetRecoilState(A.connIds);
  const setMentorshipList = Recoil.useSetRecoilState(A.mentorshipList);
  React.useEffect(() => { onAppStateChange(); }, [appState]);
  React.useEffect(() => { onInit(); }, []);
  return null;


  async function onInit() {
    try {
      const maybeUser = await u.getAsyncStorage(c.USER_INFO);
      const maybeIsBoarding = await AsyncStorage.getItem(c.IS_BOARDING);
      const maybeConnsIds = await AsyncStorage.getItem(c.CONNECTIONS_IDS);
      const maybeMentorshipList = await AsyncStorage.getItem(c.MENTORSHIP_LIST);
      if (maybeUser?.id) var maybeFire = await f.get('users', maybeUser?.id);

      RN.unstable_batchedUpdates(() => {
        if (maybeFire) setUserState(maybeFire);
        if (maybeIsBoarding) setIsBoarding(JSON.parse(maybeIsBoarding));
        if (maybeConnsIds) setConnIds(JSON.parse(maybeConnsIds));
        if (maybeMentorshipList) setMentorshipList(JSON.parse(maybeMentorshipList));
        props.setIsLoading(false);
      });
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  async function onAppStateChange() {
    try {
      if (appState !== 'active' || !userState?.id) return;
      const headers = { authorization: `Bearer ${await f.getAccessToken()}`};
      const {data: membership} = await axios.get(`${config.BASE_PATH}/api/user.get-membership`, {headers});
      const isPaid = !!membership?.id;
      const isClub = !!membership?.isClub;
      const payload = { lastActiveAt: dayjs().unix(), isPaid, isClub, version: APP_NUM };
      await f.patch('users', userState.id, payload);
      setUserState(prev => ({...prev, isPaid, isClub}));

      const connections = await f.getConnections();
      setConnIds({...connections});

      const {data: mentorships} = await axios.get(`${config.BASE_PATH}/api/mentorship.list`, {headers});  
      setMentorshipList({...mentorships});

    } catch (err) {
      console.log(err);
    }
  }
}