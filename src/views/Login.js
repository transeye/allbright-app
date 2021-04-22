import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Platform, Keyboard, ActivityIndicator, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import dayjs from 'dayjs';

import config from '../../config';
import * as utils from '../utils/index';
import * as firebase from '../utils/firebase';
import * as c from '../constants';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import Button, { TinyButton } from '../components/Button';
import { BasicHeader } from '../components/Header';


/**
 *
 *
 *
 */
const VERSION = DeviceInfo.getVersion();
const BUILD = DeviceInfo.getBuildNumber();
const APP_NUM = VERSION + '.' + BUILD;


/**
 *  Login Screen
 *
 *
 *
 */
export default function Login(props) {

  const setUserState = Recoil.useSetRecoilState(Atoms.userState);
  const setConnIds = Recoil.useSetRecoilState(Atoms.connIds);
  const [ isLoading, setIsLoading ] = React.useState();
  const [ password, setPassword ] = React.useState();
  const [ email, setEmail ] = React.useState();

  return (
    <S.SuperContainer>
      <S.Container onPress={Keyboard.dismiss} activeOpacity={1}>
        <BasicHeader {...props} name={'Login'} />
        <S.InnerContainer>
          <U.Space height={20} />
          <Button name={'RANDOM'} onPress={onPreSet} />
          <Button name={'BRIGHT'} onPress={onBright} />
          <U.Space height={20} />
          <S.Input
            value={email}
            onChangeText={txt => setEmail(txt)}
            placeholder={'Email address'}
            keyboardType={'email-address'}
          />
          <U.Space height={10} />
          <S.Input
            value={password}
            onChangeText={txt => setPassword(txt)}
            placeholder={'Password'}
            secureTextEntry={true}
          />
          <U.Space height={20} />
          <TinyButton style={SS.center} onPress={onForgotPass}>
            FORGOT PASSWORD?
          </TinyButton>
          <S.InnerBottom>
            <T.XS textAlign={'center'}>
              App version: [{APP_NUM}]
            </T.XS>
          </S.InnerBottom>
        </S.InnerContainer>
        <S.SubContainer>
          <Button onPress={onLogin}>
            {isLoading ? <ActivityIndicator color={'rgb(255, 255, 255)'} /> : <T.C color={'white'}>LOGIN</T.C>}
          </Button>
        </S.SubContainer>
      </S.Container>
    </S.SuperContainer>
  );

  /**
   *
   *
   *
   */
  function onBright() {

    RN.unstable_batchedUpdates(() => {
      setEmail('digital@allbright.co');
      setPassword('AllBright101!');
    });
  }

  /**
   *
   *
   *
   */
  function onPreSet() {

    RN.unstable_batchedUpdates(() => {
      setEmail('digital@allbright.co');
      setPassword('AllBright101!');
    });
  }

  /**
   *
   *
   *
   */
  function onForgotPass() {
    props.navigation.push('Reset');
  }

  /**
   *
   *
   *
   *
   *
   */
  async function onLogin() {

    if (isLoading) return;
    setIsLoading(true);

    /**
     *
     *
     *
     */
    const authRes = await firebase.login(email, password);

    /**
     *
     *
     *
     */
    await AsyncStorage.setItem(c.REFRESH_TOKEN, authRes.refreshToken);
    await AsyncStorage.setItem(c.REFRESH_TOKEN_TIME, String(dayjs().unix()));
    await AsyncStorage.setItem(c.ACCESS_TOKEN, authRes.idToken);
    await AsyncStorage.setItem(c.ACCESS_TOKEN_TIME, String(dayjs().unix()));

    /**
     *
     *
     *
     */
    const currOwnInfo = await firebase.get('users', authRes.localId);
    await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(currOwnInfo));

    /**
     *
     *
     *
     */
    const PATH_URL = `${config.BASE_PATH}/api/user.tokens`;
    const opts = { method: 'OPTIONS', headers: { authorization: `Bearer ${authRes.idToken}` } };
    const tokens = await (await fetch(PATH_URL, opts)).json();
    await AsyncStorage.setItem(c.FEED_TOKEN, tokens.feed);
    await AsyncStorage.setItem(c.CHAT_TOKEN, tokens.chat);

    /**
     *
     *
     *
     */
    const connIds = await firebase.getConnections();
    await AsyncStorage.setItem(c.CACHE_CONNECTIONS_IDS, JSON.stringify(connIds));
    setConnIds(connIds);

    /**
     *
     *
     *
     */
    RN.unstable_batchedUpdates(() => {
      setUserState(currOwnInfo);
      setIsLoading(false);
    });
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  center: { width: 190, marginLeft: 'auto', marginRight: 'auto' }
});


/**
 *
 *
 *
 */
const S = {};

S.SuperContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: DeviceInfo.hasNotch() ? -30 : -10,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

S.Container = styled.TouchableOpacity`
  flex: 1;
`;

S.InnerContainer = styled.View`
  position: relative;
  flex: 1;
  padding: 0px 10px;
`;

S.InnerBottom = styled.View`
  position: absolute;
  bottom: 10px;
  width: 100%;
`;

S.SubContainer = styled.View`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  width: 100%;
  height: ${() => DeviceInfo.hasNotch() ? 100 : 80}px;
  padding: 10px 15px;
  border-top-width: 1px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
`;

S.Input = styled.TextInput`
  height: 50px;
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.primo};
  border: 0.5px solid ${p => p.theme.bg.due};
  border-radius: 4px;
  padding-left: 15px;
`;
