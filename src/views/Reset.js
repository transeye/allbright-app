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
 *  Login Screen
 *
 *
 *  Resources:
 *  - https://reactnative.dev/docs/keyboardavoidingview
 *  - https://github.com/facebook/react-native/issues/13393
 */
export default function ResetPassword() {

  const [ isLoading, setIsLoading ] = React.useState();
  const email = React.useRef();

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
          <Input
            value={email.current}
            holder={'Email'}
            textContentType={'username'}
            txtRef={email}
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
  position: relative;
  flex: 1;
  display: flex;
  padding: 0px 16px;
  align-items: flex-start;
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
