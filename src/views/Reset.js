import React from 'react';
import styled from 'styled-components/native';
import { Alert, Platform, Keyboard, StatusBar } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import * as u from '../utils';
import * as f from '../utils/firebase';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import { BasicHeader } from '../components/Header';
import Button, { TinyButton } from '../components/Button';
import Input from '../components/Input';



const NOTCH = DeviceInfo.hasNotch();


/**
 *
 *
 *
 *  Resources:
 *  - https://reactnative.dev/docs/keyboardavoidingview
 *  - https://github.com/facebook/react-native/issues/13393
 */
export default function ResetPassword(props) {

  const [ isLoading, setIsLoading ] = React.useState();
  const [ email, setEmail ] = React.useState();

  return (
    <S.SuperContainer>
      <S.Container onPress={Keyboard.dismiss} activeOpacity={1}>
        <BasicHeader {...props} name={'Reset Password'} />
        <S.InnerContainer>
          <U.Space height={30} />
          <T.H4>Reset your password</T.H4>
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
            autoCapitalize={'none'}
            autoCompleteType={'email'}
            autoCorrect={false}
          />
        </S.InnerContainer>
        <S.SubContainer>
          <Button
            name={'SUBMIT'}
            isLoading={isLoading}
            onPress={onSubmit}
          />
        </S.SubContainer>
      </S.Container>
    </S.SuperContainer>
  );


  async function onSubmit() {

    setIsLoading(true);
    await u.pause(1000);
    await f.reset(email);
    setEmail(undefined);
    Keyboard.dismiss();

    await analytics().logEvent('User', {
      action: 'Reset password request',
    });

    setIsLoading(false);

    Alert.alert('Success', [
      'We’ve sent you an email with instructions',
      'to reset your password.',
    ].join(' '));
  }
}


const S = {};

S.SuperContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: NOTCH ? -30 : -10,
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
  padding: 0px 15px;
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
  height: ${NOTCH ? 100 : 80}px;
  padding: 10px 15px;
  border-top-width: 1px;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
`;

S.Input = styled.TextInput`
  height: 50px;
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border: 0.5px solid ${p => p.theme.bg.overlay};
  border-radius: 4px;
  padding-left: 15px;
`;
