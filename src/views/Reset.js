import React from 'react';
import styled from 'styled-components/native';
import { Platform, Keyboard, StatusBar } from 'react-native';


import config from '../../config';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import { BasicHeader } from '../components/Header';
import Button, { TinyButton } from '../components/Button';
import Input from '../components/Input';


/**
 *
 *
 *
 *  Resources:
 *  - https://reactnative.dev/docs/keyboardavoidingview
 *  - https://github.com/facebook/react-native/issues/13393
 */
export default function ResetPassword() {

  const [ isLoading, setIsLoading ] = React.useState();
  const [ email, setEmail ] = React.useState();

  return (
    <S.SuperContainer>
      <BasicHeader name={'Reset Password'} />
      <S.Container onPress={Keyboard.dismiss} activeOpacity={1}>
        <S.InnerContainer>
          <U.Space height={30} />
          <T.H3>Reset your password</T.H3>
          <U.Space height={10} />
          <T.CM>
            Enter your email address and we'll send you
            a link to reset your password.
          </T.CM>
          <U.Space height={20} />
          <S.Input
            value={email}
            onChangeText={txt => setEmail(txt)}
            placeholder={'Email address'}
            keyboardType={'email-address'}
          />
        </S.InnerContainer>
        <S.SubContainer>
          <Button onPress={onSubmit}>
            SUBMIT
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
  async function onSubmit() {

    console.log('HELLO');
  }
}


/**
 *
 *
 *
 */
const S = {};

S.SuperContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: 70,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

S.Container = styled.TouchableOpacity`
  flex: 1;
`;

S.InnerContainer = styled.View`
  flex: 1;
  position: relative;
  padding: 0px 16px;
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
  padding: 0px 16px;
  padding-top: 10px;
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
