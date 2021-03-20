import React from 'react';
import styled from 'styled-components/native';
import FastImage from 'react-native-fast-image';
import { BlurView } from 'expo-blur';
import DeviceInfo from 'react-native-device-info';

import LogoImage from '../assets/images/allbright-a.png';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import Input from '../components/Input';
import * as AuthContext from '../components/AuthContext';


/**
 *
 *
 *
 */
export function Background(props) {

  return (
    <S.SuperContainer>
      <FastImage
        style={{flex: 1}}
        resizeMode={'cover'}
        source={LogoImage}
      />
      <S.BlurWrapper
        tint="dark"
        intensity={10}
      />
    </S.SuperContainer>
  );
}


/**
 *
 *
 *
 */
export function Welcome(props) {

  const nav = props.navigation;

  return (
    <S.Container>
      <S.HeaderContainer>
        <U.Space height={10} />
        <Progress steps={0} />
      </S.HeaderContainer>
      <S.InnerContainer>
        <T.H1B color={'rgb(228, 230, 235)'}>
          Welcome to AllBright.
        </T.H1B>
        <U.Space height={10} />
        <T.CXL color={'rgb(228, 230, 235)'}>
          Welcome Jane! You’ve just made the
          AllBright Sisterhood stronger.
        </T.CXL>
        <U.Space height={10} />
        <T.CXL color={'rgb(228, 230, 235)'}>
          Let’s complete your profile to help
          you get the most out your experience.
        </T.CXL>
      </S.InnerContainer>
      <S.SubContainer>
        <Button onPress={onContinue} isWhite={true}>
          CONTINUE
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onContinue() {
    nav.navigate('On.Goals');
  }
}


/**
 *
 *
 *
 */
export function Goals(props) {

  const nav = props.navigation;

  return (
    <S.Container>
      <S.HeaderContainer>
        <S.IconWrapper onPress={() => nav.goBack()}>
          <I.ShortArrow stroke={'rgb(228, 230, 235)'} />
        </S.IconWrapper>
        <U.Space height={10} />
        <Progress steps={1} />
      </S.HeaderContainer>
      <S.InnerContainer>
        <T.H1B color={'rgb(228, 230, 235)'}>
          Welcome are your goals?
        </T.H1B>
        <U.Space height={10} />
        <T.CXL color={'rgb(228, 230, 235)'}>
          Help us personalise your experience
          based on your goals.
        </T.CXL>
      </S.InnerContainer>
      <S.SubContainer>
        <Button onPress={onContinue} isWhite={true}>
          CONTINUE
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onContinue() {
    nav.navigate('On.Location');
  }
}


/**
 *
 *
 *
 */
export function Location(props) {

  const nav = props.navigation;

  return (
    <S.Container>
      <S.HeaderContainer>
        <S.IconWrapper onPress={() => nav.goBack()}>
          <I.ShortArrow stroke={'rgb(228, 230, 235)'} />
        </S.IconWrapper>
        <U.Space height={10} />
        <Progress steps={2} />
      </S.HeaderContainer>
      <S.InnerContainer>
        <T.H1B color={'rgb(228, 230, 235)'}>
          Where are you based?
        </T.H1B>
        <U.Space height={10} />
        <T.CXL color={'rgb(228, 230, 235)'}>
          Set your location to help us
          find you tailored content and
          people to connect you with.
        </T.CXL>
      </S.InnerContainer>
      <S.SubContainer>
        <Button onPress={onContinue} isWhite={true}>
          CONTINUE
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onContinue() {
    props.navigation.navigate('On.UserBio');
  }
}


/**
 *
 *
 *
 */
export function UserBio(props) {

  const nav = props.navigation;

  return (
    <S.Container>
      <S.HeaderContainer>
        <S.IconWrapper onPress={() => nav.goBack()}>
          <I.ShortArrow stroke={'rgb(228, 230, 235)'} />
        </S.IconWrapper>
        <U.Space height={10} />
        <Progress steps={3} />
      </S.HeaderContainer>
      <S.InnerContainer>
        <T.H1B color={'rgb(228, 230, 235)'}>
          Tell us about yourself
        </T.H1B>
        <U.Space height={10} />
        <T.CXL color={'rgb(228, 230, 235)'}>
          Your bio will appear to other
          users on your public profile.
        </T.CXL>
      </S.InnerContainer>
      <S.SubContainer>
        <Button onPress={onContinue} isWhite={true}>
          CONTINUE
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onContinue() {
    nav.navigate('On.Industry');
  }
}


/**
 *
 *
 *
 */
export function Industry(props) {

  const nav = props.navigation;

  return (
    <S.Container>
      <S.HeaderContainer>
        <S.IconWrapper onPress={() => nav.goBack()}>
          <I.ShortArrow stroke={'rgb(228, 230, 235)'} />
        </S.IconWrapper>
        <U.Space height={10} />
        <Progress steps={4} />
      </S.HeaderContainer>
      <S.InnerContainer>
        <T.H1B color={'rgb(228, 230, 235)'}>
          Tell us about your work
        </T.H1B>
        <U.Space height={10} />
        <T.CXL color={'rgb(228, 230, 235)'}>
          Some copy here to ask users to input
          their industry and possibly job level
          if we want to include that too.
        </T.CXL>
      </S.InnerContainer>
      <S.SubContainer>
        <Button onPress={onContinue} isWhite={true}>
          CONTINUE
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onContinue() {
    nav.navigate('On.Picture');
  }
}


/**
 *
 *
 *
 */
export function Picture(props) {

  const auth = React.useContext(AuthContext.Context);
  const nav = props.navigation;

  return (
    <S.Container>
      <S.HeaderContainer>
        <S.IconWrapper onPress={() => nav.goBack()}>
          <I.ShortArrow stroke={'rgb(228, 230, 235)'} />
        </S.IconWrapper>
        <U.Space height={10} />
        <Progress steps={5} />
      </S.HeaderContainer>
      <S.InnerContainer>
        <T.H1B color={'rgb(228, 230, 235)'}>
          Choose your profile picture
        </T.H1B>
      </S.InnerContainer>
      <S.SubContainer>
        <Button onPress={onContinue} isWhite={true}>
          CONTINUE
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onContinue() {
    auth.onRegister();
  }
}


/**
 *
 *
 *
 */
function Progress(props) {

  return (
    <S.BarContainer>
      {Array(6).fill().map((_, idx) => (
        <S.BarInner
          key={idx}
          isDone={props.steps >= idx}
        />
      ))}
    </S.BarContainer>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.SuperContainer = styled.View`
  position: relative;
  background: rgb(6, 189, 182);
  flex: 1;
`;

S.BlurWrapper = styled(BlurView)`
  position: absolute;
  width: 100%;
  height: 100%;
`;

S.Container = styled.View`
  flex: 1;
  padding: 0px 15px;
`;

S.HeaderContainer = styled.View`
  height: ${p => DeviceInfo.hasNotch() ? 90 : 70}px;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
`;

S.InnerContainer = styled.View`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  margin-top: 20px;
`;

S.SubContainer = styled.View`
  height: 130px;
  height: ${p => DeviceInfo.hasNotch() ? 90 : 75}px;
  padding: 0px 15px;
`;

S.BarContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  width: 100%;
  height: 3px;
`;

S.BarInner = styled.View`
  flex: 1;
  height: 3px;
  background: rgb(255, 255, 255);
  opacity: ${props => props.isDone ? 1 : 0.3};
  border-radius: 10px;
  margin-right: 4px;
`;

S.IconWrapper = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
`;
