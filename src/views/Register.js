import React from 'react';
import styled from 'styled-components/native';
import { Keyboard, Modal, Platform } from 'react-native';
import DeviceInfo from 'react-native-device-info';

import { default as countries } from '../utils/countries';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import Input, { Tick } from '../components/Input';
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
  const [ isLocOpen, setIsLocOpen ] = React.useState(false);
  const firstName = React.useRef();
  const lastName = React.useRef();
  const email = React.useRef();
  const location = React.useRef();
  const phone = React.useRef();
  const password = React.useRef();
  const [ isFemale, setIsFemale ] = React.useState(false);
  const [ isNews, setIsNews ] = React.useState(false);

  return (
    <S.Container isLocOpen={isLocOpen}>
      {isLocOpen && (
        <React.Fragment>
          <S.ContainerOpacity />
          <Modal transparent={true} animationType={'slide'}>
            <SM.TouchUpper onPress={() => setIsLocOpen(false)} />
            <SM.Container>
              <SM.InnerTop>
                <T.B1>Location</T.B1>
                <SM.TouchClose onPress={() => setIsLocOpen(false)}>
                  <I.Close />
                </SM.TouchClose>
              </SM.InnerTop>
              <SM.ScrollView>
                {countries.map(getCountry)}
              </SM.ScrollView>
            </SM.Container>
          </Modal>
        </React.Fragment>
      )}
      <BasicHeader name={'Register'} />
      <S.KeyboardAvoidingView>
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
            autoCapitalize={'words'}
          />
          <U.Space height={10} />
          <Input
            value={lastName.current}
            holder={'Last name'}
            txtRef={lastName}
            autoCapitalize={'words'}
          />
          <U.Space height={10} />
          <Input
            value={email.current}
            holder={'Email address'}
            txtRef={email}
            keyboardType={'email-address'}
          />
          <U.Space height={10} />
          <S.RelativeContainer>
            <S.TouchableOpacity onPressIn={onOpenLocation} />
            <Input value={location.current?.Name} holder={'Location'} />
          </S.RelativeContainer>
          <U.Space height={10} />
          <Input
            value={phone.current}
            holder={'Phone number (optional)'}
            txtRef={phone}
            keyboardType={'phone-pad'}
          />
          <U.Space height={10} />
          <Input
            value={password.current}
            holder={'Set password'}
            txtRef={password}
            secureTextEntry={true}
          />
          <U.Space height={10} />
          <T.CS>
            By creating an account with AllBright you agree to our Terms
            of Use and acknowledge that you’ve read our Privacy Policy.
          </T.CS>
          <S.TickContainer onPress={() => setIsFemale(!isFemale)}>
            <S.Tick isTrue={isFemale} />
            <T.CS>I agree to the above and confirm that I identify as female on non-binary</T.CS>
          </S.TickContainer>
          <T.CS>
            Keep me updated with the latest AllBright news and updates via
            email. It is possible to unsubscribe from these emails at any time.
          </T.CS>
          <S.TickContainer onPress={() => setIsNews(!isNews)}>
            <S.Tick isTrue={isNews} />
            <T.CS>Sign me up to receive news and updates via email</T.CS>
          </S.TickContainer>
        </S.ScrollView>
      </S.KeyboardAvoidingView>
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

  /**
   *
   *
   *
   */
  function onOpenLocation() {
    console.log('onOpenLocation');
    setIsLocOpen(true);
  }

  /**
   *
   *
   *
   */
  function getCountry(elm) {

    const onPress = () => {
      location.current = elm;
      setIsLocOpen(false);
    };

    const subProps = {
      key: elm.Code,
      onPress: onPress,
    };

    return (
      <SM.TouchOption {...subProps}>
        <T.CMX>{elm.Name}</T.CMX>
      </SM.TouchOption>
    );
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
  position: relative;
  flex: 1;
`;


S.ContainerOpacity = styled.View`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1;
  background: rgba(0, 0, 0, 0.3);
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

S.TouchableOpacity = styled.TouchableOpacity`
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  right: 0;
  z-index: 1;
  /* background: rgba(0, 0, 0, 0.1); */
  background: transparent;
`;

S.RelativeContainer = styled.View`
  position: relative;
`;

S.TickContainer = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 10px 0px;
`;

S.Tick = styled.View`
  width: 20px;
  height: 20px;
  background: ${props => props.isTrue ? 'rgb(6, 189, 182)' : 'white'};
  border-radius: 2px;
  border: 0.5px solid rgb(200, 200, 200);
  margin-right: 10px;
`;

/**
 *
 *
 *
 */
const SM = {};

SM.Container = styled.View`
  flex: 1;
  background: ${p => p.theme.bg.primo};
  border-top-right-radius: 5px;
  border-top-left-radius: 5px;
`;

SM.TouchUpper = styled.TouchableOpacity`
  flex: 1;
  background: transparent;
`;

SM.InnerTop = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 65px;
  padding: 0px 15px;
  border-bottom-width: 0.5px;
  border-color: ${p => p.theme.bg.due};
`;

S.KeyboardAvoidingView = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: 20,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

SM.ScrollView = styled.ScrollView`

`;

SM.TouchOption = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 50px;
  padding: 0px 15px;
`;

SM.TouchClose = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  width: 35px;
  height: 35px;
  border-radius: 20px;
`;
