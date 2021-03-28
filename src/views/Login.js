import React from 'react';
import styled from 'styled-components/native';
import RN, { Platform, Keyboard, ActivityIndicator } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';

import config from '../../config';
import * as c from '../constants';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button, { TinyButton } from '../components/Button';
import Input from '../components/Input';
import * as AuthContext from '../components/AuthContext';
import { BasicHeader } from '../components/Header';


/**
 *  Login Screen
 *
 *
 *
 */
export default function Login(props) {

  const auth = React.useContext(AuthContext.Context);
  const [ isLoading, setIsLoading ] = React.useState();
  const email = React.useRef();
  const password = React.useRef();

  return (
    <S.SuperContainer>
      <S.Container onPress={Keyboard.dismiss} activeOpacity={1}>
        <BasicHeader {...props} name={'Login'} />
        <S.InnerContainer>
          <U.Space height={20} />
          <Input
            value={email.current}
            holder={'Email'}
            textContentType={'username'}
            txtRef={email}
            keyboardType={'email-address'}
          />
          <U.Space height={10} />
          <Input
            value={password.current}
            holder={'Password'}
            textContentType={'password'}
            secureTextEntry={true}
            txtRef={password}
          />
          <U.Space height={20} />
          <TinyButton onPress={onForgotPass}>
            FORGOT PASSWORD?
          </TinyButton>
          <S.InnerBottom>
            <T.XS>App version: [APP VERSION]</T.XS>
          </S.InnerBottom>
        </S.InnerContainer>
        <S.SubContainer>
          <Button onPress={onLogin}>
            {isLoading ? <ActivityIndicator color={'rgb(255, 255, 255)'} /> : 'LOGIN'}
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
    const PATH_URL = config.BASE_PATH + '/api/auth';
    const body = { email: email.current, password: password.current };
    const opts = { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) };
    const data = await (await fetch(PATH_URL, opts)).json();
    /**
     *
     *  {
     *    FIRE_TOKEN: '',
     *    SB_TOKEN: '',
     *    STREAM_APP: '',
     *    STREAM_KEY: '',
     *    STREAM_TOKEN: '',
     *    USER: ''.
     *    JWT: '',
     *  }
     *
     */
    await AsyncStorage.setItem(c.AUTH_INFO, JSON.stringify(data));
    await AsyncStorage.setItem(c.IS_ONBOARDING_FINISH, JSON.stringify(true));
    RN.unstable_batchedUpdates(() => {
      setIsLoading(false);
      auth.setInfo(data);
      auth.setIsFinish(true);
    });
  }
}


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

S.SafeArea = styled.SafeAreaView`
  flex: 1;
`;

S.Container = styled.TouchableOpacity`
  flex: 1;
`;

S.InnerContainer = styled.View`
  position: relative;
  flex: 1;
  display: flex;
  padding: 0px 10px;
  align-items: center;
`;

S.InnerBottom = styled.View`
  position: absolute;
  bottom: 10px;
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
