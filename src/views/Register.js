import React from 'react';
import styled from 'styled-components/native';
import { Keyboard } from 'react-native';
import DeviceInfo from 'react-native-device-info';

import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';
import Input from '../components/Input';
import { BasicHeader } from '../components/Header';
import * as AuthContext from '../components/AuthContext';


/**
 *  Register
 *
 *
 *
 */
export default function Register(props) {

  const auth = React.useContext(AuthContext.Context);
  const [ isLoading, setIsLoading ] = React.useState();
  const firstName = React.useRef();
  const lastName = React.useRef();
  const email = React.useRef();
  const location = React.useRef();
  const phone = React.useRef();
  const password = React.useRef();

  return (
    <S.Container>
      <BasicHeader name={'Register'} />
      <S.ScrollView>
        <U.Space height={10} />
        <T.H3>Account set-up</T.H3>
        <U.Space height={10} />
        <T.CM>
          We just need a few details
          to set up your account
        </T.CM>
        <U.Space height={20} />
        <Input
          value={firstName.current}
          holder={'First name'}
          txtRef={firstName}
        />
        <U.Space height={10} />
        <Input
          value={lastName.current}
          holder={'Last name'}
          txtRef={lastName}
        />
        <U.Space height={10} />
        <Input
          value={email.current}
          holder={'Email address'}
          txtRef={email}
        />
        <U.Space height={10} />
        <Input
          value={location.current}
          holder={'Location'}
          txtRef={location}
        />
        <U.Space height={10} />
        <Input
          value={phone.current}
          holder={'Phone number (optional)'}
          txtRef={phone}
        />
        <U.Space height={10} />
        <Input
          value={password.current}
          holder={'Set password'}
          txtRef={password}
        />
      </S.ScrollView>
      <S.SubContainer>
        <Button onPress={onPress}>
          <T.C color={'rgb(228, 230, 235)'}>
            SIGN UP
          </T.C>
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onPress() {

    const body = {
      firstName: firstName.current,
      lastName: lastName.current,
      email: email.current,
      location: location.current,
      phone: phone.current,
      password: password.current,
    };

    props.navigation.push('Onboarding');
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity.attrs(props => ({
  onPress: Keyboard.dismiss,
  activeOpacity: 1,
}))`
  flex: 1;
`;

S.ScrollView = styled.ScrollView`
  padding: 0px 15px;
  flex: 1;
`;

S.SubContainer = styled.View`
  height: ${() => DeviceInfo.hasNotch() ? 100 : 80}px;
  background: white;
  padding: 0px 15px;
  padding-top: 10px;
  border-top-width: 1px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
`;
