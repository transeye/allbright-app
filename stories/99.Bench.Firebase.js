import * as React from 'react';
import styled from 'styled-components/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Button from '../src/components/Button';
import config from '../config';
import * as c from '../src/constants';
import * as firebase from '../src/utils/firebase';


/**
 *
 *
 *
 */
export default function CurrStory() {

  return (
    <S.Container>
      <S.Button onPress={onGetStorage}>GET STORAGE</S.Button>
      <S.Button onPress={onGetOwnFire}>GET FIREBASE</S.Button>
      <S.Button onPress={onCheckToken}>CHECK TOKEN</S.Button>
      <S.Button onPress={onAsyncClear}>CLEAR STORAGE</S.Button>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function onGetOwnFire() {

    const maybeUser = await AsyncStorage.getItem(c.USER_INFO);
    const user = JSON.parse(maybeUser);
    const data = await firebase.get('users', user.id);
    console.log(`data`, JSON.stringify(data, null, 2));
  }

  /**
   *
   *
   *
   */
  async function onGetStorage() {

    console.log('INIT');
    const maybeUser = await AsyncStorage.getItem(c.USER_INFO);
    if (maybeUser) console.log('maybeUser', maybeUser);
  }

  /**
   *
   *
   *
   */
  async function onCheckToken() {

    const accessToken = await firebase.getAccessToken();
    const opts = { headers: { authorization: accessToken } };
    const PATH_URL = `${config.BASE_ANALYTICS}/check-token`;
    console.log('START', PATH_URL);
    const data = await (await fetch(PATH_URL, opts)).json();
    console.log(`onCheckToken`, data);
  }

  /**
   *
   *
   *
   */
  async function onAsyncClear() {
    await AsyncStorage.clear();
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  background: ${p => p.theme.bg.zero};
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  padding: 15px;
`;

S.Button = styled(Button)`
  margin-bottom: 20px;
`;
