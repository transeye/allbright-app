import React from 'react';
import styled from 'styled-components/native';
import { Platform, Keyboard, ActivityIndicator } from 'react-native';

import config from '../../config';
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
  const email = React.useRef('besartshyti@gmail.com');
  const password = React.useRef('Correct123');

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
          <TinyButton>
            <T.C onPress={onForgotPass} color={'rgb(65, 65, 67)'}>
              FORGOT PASSWORD?
            </T.C>
          </TinyButton>
          <S.InnerBottom>
            <T.XS>App version: [APP VERSION]</T.XS>
          </S.InnerBottom>
        </S.InnerContainer>
        <S.SubContainer>
          <Button onPress={onLogin}>
            {isLoading ? <ActivityIndicator color={'rgb(255, 255, 255)'} /> : <T.C>LOGIN</T.C>}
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
    auth.onLogin(data);
  }
}


/**
 *
 *
 *
 */
const S = {};

S.SuperContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: -30,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

S.SafeArea = styled.SafeAreaView`
  flex: 1;
`;

S.Container = styled.TouchableOpacity`
  flex: 1;
  background: rgb(249, 244, 241);
`;

S.InnerContainer = styled.View`
  position: relative;
  flex: 1;
  display: flex;
  padding: 0px 16px;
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
  height: 100px;
  padding: 10px 15px;
  border-color: rgb(242, 231, 223);
  border-top-width: 1px;
  background: rgb(255, 255, 255);
`;
