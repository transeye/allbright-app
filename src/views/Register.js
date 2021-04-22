import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Keyboard, Modal, Platform, TouchableWithoutFeedback } from 'react-native';
import { StreamChat } from 'stream-chat';
import * as stream from 'getstream';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import * as Haptic from 'expo-haptics';
import { Chance } from 'chance';
import dayjs from 'dayjs';

import config from '../../config';
import countries from '../utils/countries';
import * as firebase from '../utils/firebase';
import * as c from '../constants';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import * as Atoms from '../atoms';
import { BasicHeader } from '../components/Header';
import SubMode from '../components/SubMode';


/**
 *  Register
 *
 *
 *
 */
export default function Register(props) {

  const setUserState = Recoil.useSetRecoilState(Atoms.userState);
  const setIsBoarding = Recoil.useSetRecoilState(Atoms.isBoarding);
  const [ isLoading, setIsLoading ] = React.useState();
  const [ isLocOpen, setIsLocOpen ] = React.useState(false);
  const [ firstName, setFirstName ] = React.useState();
  const [ lastName, setLastName ] = React.useState();
  const [ email, setEmail ] = React.useState();
  const [ location, setLocation ] = React.useState();
  const [ phone, setPhone ] = React.useState();
  const [ password, setPassword ] = React.useState();
  const [ communityRuleAgree, setCommunityRuleAgree ] = React.useState(false);
  const [ registerMarketing, setRegisterMarketing ] = React.useState(false);
  const [ errors, setErrors ] = React.useState();

  return (
    <S.Container isLocOpen={isLocOpen}>
      {isLocOpen && (
        <SubMode onClose={() => setIsLocOpen(false)}>
          <React.Fragment>
            <SM.InnerTop>
              <T.B1>Location</T.B1>
              <SM.TouchClose onPress={() => setIsLocOpen(false)}>
                <I.Cross width={32} height={32} />
              </SM.TouchClose>
            </SM.InnerTop>
            <SM.ScrollView>
              {countries.map(getCountry)}
            </SM.ScrollView>
          </React.Fragment>
        </SubMode>
      )}
      <BasicHeader name={'Register'} />
      <S.KeyboardAvoidingView>
        <S.ScrollView>
          <U.Space height={10} />
          <Button onPress={onSetRandom}>
            Generate Random
          </Button>
          <U.Space height={10} />
          <T.H3>Account set-up</T.H3>
          <U.Space height={10} />
          <T.CM>
            We just need a few details
            to set up your account
          </T.CM>
          <U.Space height={20} />
          <S.Input
            value={firstName}
            onChangeText={txt => setFirstName(txt)}
            placeholder={'First name'}
            autoCapitalize={'words'}
          />
          <U.Space height={10} />
          <S.Input
            value={lastName}
            onChangeText={txt => setLastName(txt)}
            placeholder={'Last name'}
            autoCapitalize={'words'}
          />
          <U.Space height={10} />
          <S.Input
            value={email}
            onChangeText={txt => setEmail(txt)}
            placeholder={'Email address'}
            keyboardType={'email-address'}
          />
          <TouchableWithoutFeedback onPress={onOpenLocation}>
            <S.InnerView>
              <T.CXL opacity={location?.Name ? 1 : 0.3}>
                {location?.Name || 'Location'}
              </T.CXL>
              <I.ShortArrow
                width={20}
                height={20}
                transform={[{rotate: '-90deg'}]}
              />
            </S.InnerView>
          </TouchableWithoutFeedback>
          <S.Input
            value={phone}
            onChangeText={txt => setPhone(txt)}
            placeholder={'Phone number (optional)'}
            keyboardType={'phone-pad'}
          />
          <U.Space height={10} />
          <S.Input
            value={password}
            onChangeText={txt => setPassword(txt)}
            placeholder={'Set password'}
            secureTextEntry={true}
          />
          <U.Space height={10} />
          <T.CS>
            By creating an account with AllBright you agree to our Terms
            of Use and acknowledge that you’ve read our Privacy Policy.
          </T.CS>
          <S.TickContainer onPress={() => { Haptic.impactAsync('light'); setCommunityRuleAgree(!communityRuleAgree); }}>
            <S.TickWrapper>
              {communityRuleAgree && <I.Tick />}
            </S.TickWrapper>
            <T.CS>
              I agree to the above and confirm that I identify
              as female or non-binary
            </T.CS>
          </S.TickContainer>
          <T.CS>
            Keep me updated with the latest AllBright news and updates via
            email. It is possible to unsubscribe from these emails at any time.
          </T.CS>
          <S.TickContainer onPress={() => { Haptic.impactAsync('light'); setRegisterMarketing(!registerMarketing); }}>
            <S.TickWrapper>
              {registerMarketing && <I.Tick />}
            </S.TickWrapper>
            <T.CS>Sign me up to receive news and updates via email</T.CS>
          </S.TickContainer>
        </S.ScrollView>
      </S.KeyboardAvoidingView>
      <S.SubContainer>
        <Button isLoading={isLoading} onPress={onRegister}>
          SIGN UP
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function onRegister() {

    /**
     *
     *
     *
     */
    setIsLoading(true);
    const extras = { displayName: `${firstName} ${lastName}`, phoneNumber: phone };
    const authRes = await firebase.signup(email, password, extras);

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
    const newUser = {
      id: authRes.localId,
      firstName: firstName,
      lastName: lastName,
      name: `${firstName} ${lastName}`,
      email: email,
      country: location?.Code,
      phoneNumber: phone,
      communityRulesAgreed: communityRuleAgree,
      registerForMarketingEmails: registerMarketing,
      createdAt: dayjs().unix(),
      lastActiveAt: dayjs().unix(),
    };

    /**
     *
     *
     *
     */
    const currOwnInfo = await firebase.create('users', authRes.localId, newUser);
    await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(currOwnInfo));
    await AsyncStorage.setItem(c.IS_BOARDING, JSON.stringify(true));
    await fetch(`${config.BASE_ANALYTICS}/refresh`);

    /**
     *
     *
     *
     */
    const PATH_URL = `${config.BASE_PATH}/api/user.tokens`;
    const body = JSON.stringify(currOwnInfo);
    const headers = { authorization: `Bearer ${authRes.idToken}`, 'Content-Type': 'application/json' };
    const opts = { method: 'POST', headers, body };
    const tokens = await (await fetch(PATH_URL, opts)).json();
    await AsyncStorage.setItem(c.FEED_TOKEN, tokens.feed);
    await AsyncStorage.setItem(c.CHAT_TOKEN, tokens.chat);

    /**
     *
     *
     *
     */
    RN.unstable_batchedUpdates(() => {
      setUserState(currOwnInfo);
      setIsBoarding(true);
      setIsLoading(false);
    });
  }

  /**
   *
   *
   *
   */
  function onOpenLocation() {
    Haptic.impactAsync('light');
    setIsLocOpen(true);
  }

  /**
   *
   *
   *
   */
  function onSetRandom() {

    const inst = Chance();
    const first = inst.first({gender: 'female'});
    const last = inst.last({nationality: 'en'});
    const email = `${first}.${last}@example.com`.toLowerCase();
    const phone = '+44 ' + inst.phone({country: 'uk', mobile: true});
    const location = {Code: 'GB', Name: 'United Kingdom'};
    const password = 'Correct123';

    RN.unstable_batchedUpdates(() => {
      setFirstName(first);
      setLastName(last);
      setEmail(email);
      setLocation(location);
      setPhone(phone);
      setPassword(password);
      setCommunityRuleAgree(true);
      setRegisterMarketing(true);
    });
  }

  /**
   *
   *
   *
   */
  function getCountry(elm) {

    const onPress = () => {
      setLocation(elm);
      setPhone(elm.Prefix + ' ');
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

S.InnerView = styled.View`
  margin: 10px 0px;
  height: 50px;
  background: ${p => p.theme.bg.primo};
  border: 0.5px solid ${p => p.theme.bg.due};
  padding: 0px 15px;
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

S.TickContainer = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 10px 0px;
`;

S.TickWrapper = styled.View`
  width: 20px;
  height: 20px;
  border-radius: 2px;
  background: ${p => p.theme.bg.primo};
  border: 0.5px solid ${p => p.theme.bg.due};
  margin-right: 10px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;


/**
 *
 *
 *
 */
const SM = {};

SM.Container = styled.View`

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
  /* background: ${p => p.theme.bg.due}; */
  width: 35px;
  height: 35px;
  border-radius: 20px;
`;
