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
import API from '../utils/API';
import * as c from '../constants';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import * as Atoms from '../atoms';
import { BasicHeader } from '../components/Header';
import SubMode from '../components/SubMode';
import Loading from '../components/Loading';
const LINK_TERMS = `${config.BASE_PATH}/terms-conditions`;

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
  const [ password, setPassword ] = React.useState();
  const [ termsAgreed, setTermsAgreed ] = React.useState(false);
  const [ communityRulesAgreed, setCommunityRulesAgreed ] = React.useState(false);
  const [ marketingAgreed, setMarketingAgreed ] = React.useState(false);
  const [ thirdPartyAgreed, setThirdPartyAgreed ] = React.useState(false);
  const [ emailWarning, setEmailWarning ] = React.useState('');

  return (
    <S.Container isLocOpen={isLocOpen}>
      {isLoading && <Loading />}
      <StatusBar animated={true} hidden={false} />
      {isLocOpen && (
        <SubMode onClose={() => setIsLocOpen(false)}>
          <React.Fragment>
            <SM.InnerTop>
              <T.H4>Country</T.H4>
              <SM.TouchClose onPress={() => setIsLocOpen(false)}>
                <I.Cross width={32} height={32} />
              </SM.TouchClose>
            </SM.InnerTop>
            <SM.ScrollView>{countries.map(getCountry)}</SM.ScrollView>
          </React.Fragment>
        </SubMode>
      )}
      <BasicHeader name={'Register'} />
      <S.KeyboardAvoidingView>
        <S.ScrollView>
          {__DEV__ && <Button name={'RANDOM'} onPress={onSetRandom} />}
          <U.Space height={10} />
          <T.H4>Account set-up</T.H4>
          <U.Space height={10} />
          <T.CM>We just need a few details to set up your account</T.CM>
          <U.Space height={20} />
          <S.Input
            value={firstName}
            onChangeText={(txt) => setFirstName(txt)}
            hasError={hasErrors.firstName}
            placeholder={'First name'}
            autoCapitalize={'words'}
          />
          <U.Space height={10} />
          <S.Input
            value={lastName}
            onChangeText={(txt) => setLastName(txt)}
            hasError={hasErrors.lastName}
            placeholder={'Last name'}
            autoCapitalize={'words'}
          />
          <U.Space height={10} />
          <S.Input
            value={email}
            onChangeText={(txt) => {
              setEmailWarning('');
              setEmail(txt);
            }}
            onBlur={handleEmailBlur}
            hasError={hasErrors.email || emailWarning}
            placeholder={'Email address'}
            keyboardType={'email-address'}
            autoCapitalize={'none'}
            autoCompleteType={'email'}
            autoCorrect={false}
          />
          {emailWarning ? (
            <>
              <U.Space height={10} />
              <T.CM>{emailWarning}</T.CM>
            </>
          ) : null}
          <U.Space height={10} />
          <S.Input value={city} onChangeText={(txt) => setCity(txt)} placeholder={'City'} autoCapitalize={'words'} />
          <TouchableWithoutFeedback onPress={onOpenLocation}>
            <S.InnerView hasError={hasErrors.country}>
              <TT.CXL opacity={country?.Name ? 1 : 0.3}>{country?.Name || 'Country'}</TT.CXL>
              <I.ShortArrow width={20} height={20} transform={[{rotate: '-90deg'}]} />
            </S.InnerView>
          </TouchableWithoutFeedback>
          <U.Space height={10} />
          <S.Input
            value={password}
            hasError={hasErrors.password}
            onChangeText={(txt) => setPassword(txt)}
            placeholder={'Set password'}
            secureTextEntry={true}
          />
          <U.Space height={10} />
          <S.TickContainer onPress={() => setTermsAgreed(!termsAgreed)}>
            <S.TickWrapper hasError={hasErrors.termsAgreed}>{termsAgreed && <I.Tick />}</S.TickWrapper>
            <T.CS>I agree to the AllBright <T.Link onPress={() => RN.Linking.openURL(LINK_TERMS)}>Terms of Use</T.Link></T.CS>
          </S.TickContainer>
          <S.TickContainer onPress={() => setCommunityRulesAgreed(!communityRulesAgreed)}>
            <S.TickWrapper hasError={hasErrors.communityRulesAgreed}>{communityRulesAgreed && <I.Tick />}</S.TickWrapper>
            <T.CS>I confirm that I identify as female or non-binary</T.CS>
          </S.TickContainer>
          <S.TickContainer onPress={() => setMarketingAgreed(!marketingAgreed)}>
            <S.TickWrapper hasError={hasErrors.marketingAgreed}>{marketingAgreed && <I.Tick />}</S.TickWrapper>
            <T.CS>I would like to receive relevant information, newsletters and opportunities updates from AllBright by email</T.CS>
          </S.TickContainer>
          <S.TickContainer onPress={() => setThirdPartyAgreed(!thirdPartyAgreed)}>
            <S.TickWrapper hasError={hasErrors.thirdPartyAgreed}>{thirdPartyAgreed && <I.Tick />}</S.TickWrapper>
            <T.CS>I would like to receive news and special offers from carefully selected partners of AllBright by email to surprise and delight me</T.CS>
          </S.TickContainer>
        </S.ScrollView>
      </S.KeyboardAvoidingView>
      <S.SubContainer>
        <Button isLoading={isLoading} onPress={onRegister}>
          Sign up
        </Button>
      </S.SubContainer>
    </S.Container>
  );


  async function handleEmailBlur(e) {
    e.preventDefault();

    // RFC2822 compliant regex
    const emailRegex = new RegExp(
      /[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?/,
    );

    if (!emailRegex.test(email)) {
      setEmailWarning('Please enter a valid email');
      return;
    }

    try {
      const {data} = await API.post('email.validate', {email}, {noAuth: true});
      if (!data.isValid) {setEmailWarning('Looks like there\'s a typo, please double check your email.');}
    } catch (err) {
      console.error(err);
      Sentry.captureException(err);
    }
  }


  async function onRegister() {
    if (isLoading || checkHasErrors()) {return;}
    setIsLoading(true);

    try {
      const displayName = `${firstName?.trim()} ${lastName?.trim()}`;
      const extras = {displayName};
      const [authRes, authError] = await firebase.signup(email, password, extras);
      if (authRes.error || authError) {
        return onAuthError(authRes);
      }
      console.info('✔ firebase signup, auth user:', authRes.localId);

      await AsyncStorage.setItem(c.REFRESH_TOKEN, authRes.refreshToken);
      await AsyncStorage.setItem(c.REFRESH_TOKEN_TIME, String(dayjs().unix()));
      await AsyncStorage.setItem(c.ACCESS_TOKEN, authRes.idToken);
      await AsyncStorage.setItem(c.ACCESS_TOKEN_TIME, String(dayjs().unix()));
      await AsyncStorage.setItem(c.CAN_TRACK, 'true');

      const signUpType = await AsyncStorage.getItem(c.SIGNUP_TYPE);

      const body = {
        accessToken: authRes.idToken,
        city: city,
        termsAgreed,
        communityRulesAgreed,
        marketingAgreed,
        thirdPartyAgreed,
        country: country?.Name,
        email: email.trim(),
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        name: displayName,
        registrationSource: 'ios',
        registrationType: signUpType ?? 'FREE',
      };

      const {data} = await API.post('user.register-for-digital', body);
      console.info('✔ user.register-for-digital');

      await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(data.userInfo));
      await AsyncStorage.setItem(c.IS_BOARDING, JSON.stringify(true));
      await AsyncStorage.setItem(c.FEED_TOKEN, data.tokens.feed);
      await AsyncStorage.setItem(c.CHAT_TOKEN, data.tokens.chat);

      try {
        await Purchases.setup(config.CAT_PUBLIC_KEY, data.userInfo.id);
        console.info('✔ Apple Purchases');
      } catch (error) {
        console.error(error);
        Sentry.captureException(error);
      }

      await analytics().logSignUp({method: 'app'});

      setUserState(data.userInfo);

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
      console.error(err);
      Sentry.captureException(err);
      setIsLoading(false);
      Alert.alert('Error', 'There was a problem registering you at this time. Please contact us at digital@allbright.co for assistance.');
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
    const countryRandom = {Code: 'GB', Name: 'United Kingdom'};
    const passwordRandom = 'Correct123';

    RN.unstable_batchedUpdates(() => {
      setFirstName(firstRandom);
      setLastName(lastRandom);
      setEmail(emailRandom);
      setCountry(countryRandom);
      setPassword(passwordRandom);
      setTermsAgreed(true);
      setCommunityRulesAgreed(true);
    });
  }


  function getCountry(elm) {

    const onPress = () => {
      setCountry(elm);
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
    if (!termsAgreed) {maybeErrors.termsAgreed = 'Terms of Use are required';}
    if (!communityRulesAgreed) {maybeErrors.communityRulesAgreed = 'Community rules are required';}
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
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
`;

S.Input = styled.TextInput`
  height: 50px;
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border: ${p => p.hasError ? 1 : 0.5}px solid ${p => p.hasError ? 'rgb(235, 87, 87)' : p.theme.bg.overlay};
  border-radius: 4px;
  padding-left: 15px;
`;

S.InnerView = styled.View`
  margin: 10px 0px;
  height: 50px;
  background: ${p => p.theme.bg.card};
  border: ${p => p.hasError ? 1 : 0.5}px solid ${p => p.hasError ? 'rgb(235, 87, 87)' : p.theme.bg.overlay};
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
  background: ${p => p.theme.bg.card};
  border: ${p => p.hasError ? 1 : 0.5}px solid ${p => p.hasError ? 'rgb(235, 87, 87)' : p.theme.bg.overlay};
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
  border-color: ${p => p.theme.bg.overlay};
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
  /* background: ${p => p.theme.bg.overlay}; */
  width: 35px;
  height: 35px;
  border-radius: 20px;
`;
