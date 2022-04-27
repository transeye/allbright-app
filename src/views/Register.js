import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Alert, Keyboard, Platform, TouchableWithoutFeedback, StatusBar } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import * as Sentry from '@sentry/react-native';
import Purchases from 'react-native-purchases';
import * as Haptic from 'expo-haptics';
import { Chance } from 'chance';
import * as R from 'ramda';
import dayjs from 'dayjs';
import analytics from '@react-native-firebase/analytics';
import * as Navi from '@react-navigation/native';

import config from '../../config';
import countries from '../utils/countries';
import * as firebase from '../utils/firebase';
import * as u from '../utils';
import * as c from '../constants';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import * as Atoms from '../atoms';
import { BasicHeader } from '../components/Header';
import SubMode from '../components/SubMode';
import Loading from '../components/Loading';
const LINK_POLICY = `${config.BASE_PATH}/privacy`;


/**
 *  Register
 *
 *
 *
 */
export default function Register() {

  const nav = Navi.useNavigation();
  const setUserState = Recoil.useSetRecoilState(Atoms.userState);
  const setIsBoarding = Recoil.useSetRecoilState(Atoms.isBoarding);
  const [ isLoading, setIsLoading ] = React.useState();
  const [ hasErrors, setHasErrors ] = React.useState({});
  const [ isLocOpen, setIsLocOpen ] = React.useState(false);
  const [ firstName, setFirstName ] = React.useState();
  const [ lastName, setLastName ] = React.useState();
  const [ email, setEmail ] = React.useState();
  const [ city, setCity ] = React.useState();
  const [ country, setCountry ] = React.useState();
  const [ phone, setPhone ] = React.useState();
  const [ password, setPassword ] = React.useState();
  const [ communityRuleAgree, setCommunityRuleAgree ] = React.useState(false);
  const [ registerMarketing, setRegisterMarketing ] = React.useState(false);

  return (
    <S.Container isLocOpen={isLocOpen}>
      {isLoading && <Loading />}
      <StatusBar animated={true} hidden={false} />
      {isLocOpen && (
        <SubMode onClose={() => setIsLocOpen(false)}>
          <React.Fragment>
            <SM.InnerTop>
              <T.B1>Country</T.B1>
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
          {__DEV__ && <Button name={'RANDOM'} onPress={onSetRandom} />}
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
            hasError={hasErrors.firstName}
            placeholder={'First name'}
            autoCapitalize={'words'}
          />
          <U.Space height={10} />
          <S.Input
            value={lastName}
            onChangeText={txt => setLastName(txt)}
            hasError={hasErrors.lastName}
            placeholder={'Last name'}
            autoCapitalize={'words'}
          />
          <U.Space height={10} />
          <S.Input
            value={email}
            onChangeText={txt => setEmail(txt)}
            hasError={hasErrors.email}
            placeholder={'Email address'}
            keyboardType={'email-address'}
            autoCapitalize={'none'}
            autoCompleteType={'email'}
            autoCorrect={false}
          />
          <U.Space height={10} />
          <S.Input
            value={city}
            onChangeText={txt => setCity(txt)}
            placeholder={'City'}
            autoCapitalize={'words'}
          />
          <TouchableWithoutFeedback onPress={onOpenLocation}>
            <S.InnerView hasError={hasErrors.country}>
              <TT.CXL opacity={country?.Name ? 1 : 0.3}>
                {country?.Name || 'Country'}
              </TT.CXL>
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
            hasError={hasErrors.phone}
            placeholder={'Phone number (optional)'}
            keyboardType={'phone-pad'}
          />
          <U.Space height={10} />
          <S.Input
            value={password}
            hasError={hasErrors.password}
            onChangeText={txt => setPassword(txt)}
            placeholder={'Set password'}
            secureTextEntry={true}
          />
          <U.Space height={10} />
          <T.CS>
            By creating an account with AllBright you agree to our Terms
            of Use and acknowledge that you’ve read and agree to our <T.Link onPress={() => RN.Linking.openURL(LINK_POLICY)}>Privacy Policy</T.Link>.
          </T.CS>
          <S.TickContainer onPress={() => setCommunityRuleAgree(!communityRuleAgree)}>
            <S.TickWrapper hasError={hasErrors.communityRuleAgree}>
              {communityRuleAgree && <I.Tick />}
            </S.TickWrapper>
            <T.CS>
              I agree to the above and confirm that I identify
              as female or non-binary
            </T.CS>
          </S.TickContainer>
        </S.ScrollView>
      </S.KeyboardAvoidingView>
      <S.SubContainer>
        <Button isLoading={isLoading} onPress={onRegister}>Sign up</Button>
      </S.SubContainer>
    </S.Container>
  );


  async function onRegister() {


    if (isLoading || checkHasErrors()) {return;}
    setIsLoading(true);


    const displayName = `${firstName?.trim()} ${lastName?.trim()}`;
    const extras = { displayName, phoneNumber: phone };
    const [ authRes, authError ] = await firebase.signup(email, password, extras);
    const maybeError = authRes.error || authError;
    if (maybeError) {return onAuthError(authRes);}


    const stripeBody = JSON.stringify({email, name: displayName});
    const stripeOpts = { method: 'POST', body: stripeBody };
    const PATH_STRIPE = `${config.BASE_PATH}/api/stripe/customer`;
    const [ stripeRes, stripeError ] = await u.fetchy(PATH_STRIPE, stripeOpts);
    if (stripeError) {Sentry.captureException(stripeError);}


    await AsyncStorage.setItem(c.REFRESH_TOKEN, authRes.refreshToken);
    await AsyncStorage.setItem(c.REFRESH_TOKEN_TIME, String(dayjs().unix()));
    await AsyncStorage.setItem(c.ACCESS_TOKEN, authRes.idToken);
    await AsyncStorage.setItem(c.ACCESS_TOKEN_TIME, String(dayjs().unix()));
    await AsyncStorage.setItem(c.CAN_TRACK, 'true');

    const signUpType = await AsyncStorage.getItem(c.SIGNUP_TYPE);

    const location = (city ? city + ', ' : '') + country?.Name;

    const dot = {
      registeredDate: dayjs().format('DD/MM/YYYY'),
      listName: 'Digital Members Test',
      membership: 'Digital Membership',
      status: 'Registered',
      source: 'Digital Application',
      city: city,
      country: country?.Name,
      location: location,
      book: 'digital_members',
      email: email.trim(),
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      phoneNumber: phone.trim(),
    };


    const PATH_URL_DOT = `${config.BASE_PATH}/api/dot-digital/contact/create`;
    const dotOpts = { method: 'POST', 'Content-Type': 'application/json', body: JSON.stringify(dot) };
    const currDotId = await (await fetch(PATH_URL_DOT, dotOpts)).json();
    try {
      await u.fetchy(`${config.BASE_PATH}/api/dot-digital/email/digital-registration?dotDigitalId=${currDotId}`);
    } catch (err) {
      Sentry.captureException(err);
    }

    const newUser = {
      city: city,
      communityRulesAgreed: communityRuleAgree,
      country: country?.Name,
      createdAt: dayjs().unix(),
      dotDigitalId: currDotId,
      email: email.trim(),
      firstName: firstName.trim(),
      id: authRes.localId,
      lastActiveAt: dayjs().unix(),
      lastName: lastName.trim(),
      location: location,
      name: displayName,
      phoneNumber: phone.trim(),
      registerForMarketingEmails: registerMarketing,
      registrationSource: 'ios',
      registrationType: signUpType ?? 'FREE',
      stripeCustomerId: stripeRes?.id,
    };


    try {
    const currOwnInfo = await firebase.create('users', authRes.localId, newUser);
      await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(currOwnInfo));
      await AsyncStorage.setItem(c.IS_BOARDING, JSON.stringify(true));


      const PATH_URL = `${config.BASE_PATH}/api/user.tokens`;
      const body = JSON.stringify(currOwnInfo);
      const headers = { authorization: `Bearer ${authRes.idToken}`, 'Content-Type': 'application/json' };
      const opts = { method: 'POST', headers, body };
      const [ tokensRes, tokensError ] = await u.fetchy(PATH_URL, opts);
      if (tokensError) {Sentry.captureException(tokensError);}
      await AsyncStorage.setItem(c.FEED_TOKEN, tokensRes?.feed);
      await AsyncStorage.setItem(c.CHAT_TOKEN, tokensRes?.chat);

      await Purchases.setup(config.CAT_PUBLIC_KEY, currOwnInfo?.id);

      await analytics().logSignUp({method: 'app'});

      setUserState(currOwnInfo);

      if (signUpType === 'DIGITAL_PLUS') {
      setTimeout(() => {
          nav.push('Membership');
          nav.push('Subscribe');
        }, 0);
      } else {
        setIsBoarding(true);
        setIsLoading(false);
      }

    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function onOpenLocation() {
    Haptic.impactAsync('light');
    setIsLocOpen(true);
  }


  function onSetRandom() {

    const inst = Chance();
    const firstRandom = inst.first({gender: 'female'});
    const lastRandom = inst.last({nationality: 'en'});
    const emailRandom = `${firstRandom}.${lastRandom}@example.com`.toLowerCase();
    const phoneRandom = '+44 ' + inst.phone({country: 'uk', mobile: true});
    const countryRandom = {Code: 'GB', Name: 'United Kingdom'};
    const passwordRandom = 'Correct123';

    RN.unstable_batchedUpdates(() => {
      setFirstName(firstRandom);
      setLastName(lastRandom);
      setEmail(emailRandom);
      setCountry(countryRandom);
      setPhone(phoneRandom);
      setPassword(passwordRandom);
      setCommunityRuleAgree(true);
      setRegisterMarketing(true);
    });
  }


  function getCountry(elm) {

    const onPress = () => {
      setCountry(elm);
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


  function checkHasErrors() {

    const maybeErrors = {};
    if (!firstName?.trim()) {maybeErrors.firstName = 'First name is required';}
    if (!lastName?.trim()) {maybeErrors.lastName = 'Last name is required';}
    if (!email?.trim()) {maybeErrors.email = 'Email is required';}
    if (!password?.trim()) {maybeErrors.password = 'Password is required';}
    if (!communityRuleAgree) {maybeErrors.communityRuleAgree = 'Community rules are required';}
    if (!country) {maybeErrors.country = 'Country is required';}
    if (R.isEmpty(maybeErrors)) {return;}
    setHasErrors(maybeErrors);
    setIsLoading(false);
    return true;
  }


  async function onAuthError(currAuthRes) {

    if (currAuthRes.error.message === 'EMAIL_EXISTS') {
      Alert.alert('Error', 'Email already exists');
      setHasErrors({ email: 'Email already exists' });
      return setIsLoading(false);
    }

    Sentry.captureException(currAuthRes);
    return setIsLoading(false);
  }
}



const S = {};

S.Container = styled.TouchableOpacity.attrs(() => ({
  onPress: Keyboard.dismiss,
  activeOpacity: 1,
}))`
  position: relative;
  flex: 1;
`;

S.KeyboardAvoidingView = styled.KeyboardAvoidingView.attrs(() => ({
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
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
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.primo};
  border: ${p => p.hasError ? 1 : 0.5}px solid ${p => p.hasError ? 'rgb(235, 87, 87)' : p.theme.bg.due};
  border-radius: 4px;
  padding-left: 15px;
`;

S.InnerView = styled.View`
  margin: 10px 0px;
  height: 50px;
  background: ${p => p.theme.bg.primo};
  border: ${p => p.hasError ? 1 : 0.5}px solid ${p => p.hasError ? 'rgb(235, 87, 87)' : p.theme.bg.due};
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
  border: ${p => p.hasError ? 1 : 0.5}px solid ${p => p.hasError ? 'rgb(235, 87, 87)' : p.theme.bg.due};
  margin-right: 10px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;



const TT = {};

TT.CXL = styled(T.CXL)`
  font-size: 16px;
`;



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
