import React from 'react';
import RN from 'react-native';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet, Animated, Easing, ActivityIndicator } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import * as Navi from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import FastImage from 'react-native-fast-image';
import * as MediaLibrary from 'expo-media-library';
import ImagePicker from 'react-native-image-crop-picker';
import { StreamChat } from 'stream-chat';
import * as R from 'ramda';

import config from '../../config';
import * as firebase from '../utils/firebase';
import * as utils from '../utils';
import * as s from '../utils/stream';
import * as c from '../constants';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';
import * as Imgs from '../assets/example/_index.js';


/**
 *
 *
 *
 */
const Tab = createMaterialTopTabNavigator();
const NOTCH = DeviceInfo.hasNotch();


/**
 *
 *
 *
 */
const GOALS = [
  'Looking for a new role',
  'Expand my network',
  'Start my own business',
  'Be inspired by other women',
  'Explore opportunities to pivot',
  'Grow my business',
  'Raising capital',
  'Make new friends',
  'Explore new industries',
  'Learn new skills',
  'Become more confident',
  'Get a promotion',
  'Navigate the work ecosystem',
  'Connect with other parents',
  'Raise my hand more',
  'Find a mentee',
  'Become a better negotiator',
  'Pay it forward to the sisterhood',
  'Develop my business toolkit',
  'Connect with other founders',
  'Build a support system',
  'Find a mentor'
];


/**
 *
 *
 *
 */
const GOALS_B = [
  'Expand my network',
  'Explore opportunities to pivot',
  'Work on my entrepreneurial mindset',
  'Work on my work-life balance',
  'Be inspired by other women',
  'Become more confident',
  'Explore my values and motivations',
  'Develop my business toolkit',
  'Work on my personal brand',
  'Become a better negotiator',
  'Grow my business',
  'Connect with other founders',
  'Start my own business',
  'Become more resilient',
  'Find a mentor',
  'Pay it forward to the sisterhood',
  'Find a mentee',
];


/**
 *
 *
 *
 */
const OPTS_PICKER = {
  cropperCircleOverlay: true,
  width: 600,
  height: 600,
  cropping: true,
  forceJpg: true,
};


/**
 *
 *
 *
 */
const currImageState = Recoil.atom({key: 'imageState', default: false});
const currGoalsState = Recoil.atom({key: 'goalsState', default: []});


/**
 *
 *
 *
 */
export default function OnShort() {

  return (
    <Tab.Navigator {...subProps()}>
      <Tab.Screen name="Welcome" component={Welcome} />
      <Tab.Screen name="Goals"   component={Goals}   />
      <Tab.Screen name="Photo"   component={Photo}   />
    </Tab.Navigator>
  );

  /**
   *
   *
   *
   */
  function subProps() {

    return {
      swipeEnabled: false,
      tabBarPosition: 'bottom',
      initialRouteName: 'Welcome',
      tabBar: sub => <CustomTabBar {...sub} />,
    };
  }
}


/**
 *
 *
 *
 */
export function CustomTabBar(props) {

  const idx = props.state.index;
  const subKey = (Math.random() * 10000).toFixed(0);
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const setIsBoarding = Recoil.useSetRecoilState(A.isBoarding);
  const currImage = Recoil.useRecoilValue(currImageState);
  const currGoals = Recoil.useRecoilValue(currGoalsState);
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ isOk, setIsOk ] = React.useState(idx === 0);
  React.useEffect(getIsOk, [idx, currGoals, currImage]);
  const isImageOk = (idx === 2) && currImage;

  return (
    <SS.Container>
      <SS.Progress>
        {Array(3).fill().map(getDot)}
      </SS.Progress>
      <SS.InnerContainer>
        <Button {...subProps()}>
          {props.state.index === 2 ? 'FINISH' : 'NEXT'}
        </Button>
      </SS.InnerContainer>
    </SS.Container>
  );

  /**
   *
   *
   *
   */
  function subProps() {

    return {
      isLoading,
      key: subKey,
      onPress: onPressNext,
      isDisable: !isOk,
    };
  }

  /**
   *
   *
   *
   */
  function getIsOk() {

    const timeIdx = setTimeout(() => {
      if (idx === 0) setIsOk(true);
      if (idx === 1) setIsOk(currGoals.length > 0);
      if (idx === 2) setIsOk(currImage);
    }, 100);

    return () => clearTimeout(timeIdx);
  }

  /**
   *
   *
   *
   */
  async function onPressNext() {

    if (idx === 0) return props.navigation.navigate('Goals');
    if (idx === 1) return await onConfirmGoals();
    return await onConfirmPhoto();
  }

  /**
   *
   *
   *
   */
  async function onConfirmGoals() {

    if (R.isEmpty(currGoals)) return;
    setIsLoading(true);
    const currUser = await firebase.patch('users', userState.id, {goals: currGoals});
    await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(currUser));
    props.navigation.navigate('Photo');
    setIsLoading(false);
  }

  /**
   *
   *
   *
   */
  async function onConfirmPhoto() {

    if (!currImage) return;
    const currUser = await firebase.get('users', userState.id);
    const newAuthUser = await firebase.authUpdate({ photoURL: currUser.profileImageUrl });
    await AsyncStorage.setItem(c.IS_BOARDING, JSON.stringify(false));
    await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(currUser));
    RN.unstable_batchedUpdates(() => {
      setIsBoarding(false);
      setUserState(currUser);
    });
  }

  /**
   *
   *
   *
   */
  function getDot(_, idx) {

    const stateIdx = props.state.index;
    const isSelect = (stateIdx === idx);

    return (
      <SS.Dot isSelect={isSelect} key={idx} />
    );
  }
}


/**
 *
 *
 *
 */
export function Welcome(props) {

  const nameAnim = React.useRef(new Animated.Value(0)).current;
  const textAnim = React.useRef(new Animated.Value(0)).current;
  const nameY = nameAnim.interpolate({inputRange: [0, 1], outputRange: [5, -10]});
  const textY = textAnim.interpolate({inputRange: [0, 1], outputRange: [5, -10]});
  const userState = Recoil.useRecoilValue(A.userState);
  React.useEffect(() => onInit(), []);

  return (
    <S.SuperContainer>
      <S.Container>
        <FastImage
          source={Imgs.FA}
          style={SI.one}
          resizeMode={'cover'}
        />
        <U.Space height={NOTCH ? 50 : 30} />
        <Animated.View style={{opacity: nameAnim, transform: [{translateY: nameY}]}}>
          <T.H1>Hi {userState.firstName}!</T.H1>
        </Animated.View>
        <U.Space height={20} />
        <Animated.View style={{opacity: textAnim, transform: [{translateY: textY}]}}>
          <T.CXL style={{textAlign: 'center'}}>
            Welcome to AllBright! You’ve just made
            the AllBright Sisterhood stronger.
          </T.CXL>
          <U.Space height={20} />
          <T.CXL style={{textAlign: 'center'}}>
            Let’s find out a bit more about you to help
            you get the most out of your experience.
          </T.CXL>
        </Animated.View>
      </S.Container>
    </S.SuperContainer>
  );

  /**
   *
   *
   *
   */
  function onInit() {

    Animated.timing(nameAnim, {
      useNativeDriver: true,
      toValue: 1,
      duration: 1000,
      delay: 500,
    }).start();

    Animated.timing(textAnim, {
      useNativeDriver: true,
      toValue: 1,
      duration: 1000,
      delay: 2000,
    }).start();
  }
}


/**
 *
 *
 *
 */
export function Goals(props) {

  const isFocused = Navi.useIsFocused();
  const userState = Recoil.useRecoilValue(A.userState);
  const [ currGoals, setCurrGoals ] = React.useState([]);
  const setRecoilGoals = Recoil.useSetRecoilState(currGoalsState);
  React.useEffect(() => { setRecoilGoals(currGoals); }, [currGoals]);
  React.useEffect(() => { getMaybeSaved(); }, [isFocused]);
  const onBack = () => props.navigation.navigate('Welcome');

  return (
    <S.ScrollView>
      <S.HeaderContainer>
        <S.IconTouch onPress={onBack}>
          <I.ShortArrow />
        </S.IconTouch>
      </S.HeaderContainer>
      <S.BasicContainer>
        <T.H1B>What are your goals?</T.H1B>
        <U.Space height={10} />
        <T.CXL>
          Help us personalise your experience
          based on your goals.
        </T.CXL>
        <S.GoalOptionContainer>
          {GOALS.map(getOption)}
        </S.GoalOptionContainer>
      </S.BasicContainer>
    </S.ScrollView>
  );

  /**
   *
   *
   *
   */
  async function getMaybeSaved() {

    if (!isFocused) return;
    const maybeUser = await firebase.get('users', userState.id);
    if (maybeUser.goals) setCurrGoals(maybeUser.goals);
  }

  /**
   *
   *
   *
   */
  function getOption(elm) {

    const onPress = () => {
      setCurrGoals(prev => {
        if (!prev.includes(elm)) return prev.concat(elm);
        return prev.filter(sub => sub !== elm);
      })
    };

    const isSelect = currGoals.includes(elm);
    const subProps = { key: elm, onPress, isSelect };
    const color = isSelect ? 'rgb(255, 255, 255)' : '';

    return (
      <S.GoalOption {...subProps}>
        <T.CMX weight={'bold'} color={color}>
          {elm}
        </T.CMX>
      </S.GoalOption>
    );
  }
}


/**
 *
 *
 *
 */
export function Photo(props) {

  const userState = Recoil.useRecoilValue(A.userState);
  const [ isLoading, setIsLoading ] = React.useState();
  const [ hasPermission, setHasPermission ] = React.useState();
  const [ imageUrl, setImageUrl ] = React.useState();
  const setCurrImage = Recoil.useSetRecoilState(currImageState);
  React.useEffect(() => { onInit(); }, []);
  const onBack = () => props.navigation.navigate('Goals');

  return (
    <S.SuperContainer>
      <S.HeaderContainer>
        <S.IconTouch onPress={onBack}>
          <I.ShortArrow />
        </S.IconTouch>
      </S.HeaderContainer>
      <S.BasicContainer>
        <T.H1B>Choose a profile picture</T.H1B>
        <U.Space height={20} />
        <T.CXL>
          Help other members see who you are,
          choose an image where your face can be seen.
        </T.CXL>
        <U.Space height={NOTCH ? 60 : 30} />
        <S.ImagePlace isLoading={isLoading} onPress={onPressCamera}>
          {getInnerImage()}
        </S.ImagePlace>
      </S.BasicContainer>
    </S.SuperContainer>
  );

  /**
   *
   *
   *
   */
  function getInnerImage() {

    if (isLoading) return <ActivityIndicator size={'large'} />;
    if (imageUrl) return <S.FastImage source={{uri: imageUrl}} />;
    return <I.Camera width={70} height={70} />;
  }

  /**
   *
   *
   *
   */
  async function onInit() {

    const maybeUser = await firebase.get('users', userState.id);
    if (maybeUser.profileImageUrl) RN.unstable_batchedUpdates(() => {
      setImageUrl(maybeUser.profileImageUrl);
      setCurrImage(maybeUser.profileImageUrl);
    });

    const perm = await MediaLibrary.getPermissionsAsync();
    if (!perm.granted) return;
    setHasPermission(true);
  }

  /**
   *
   *
   *
   */
  async function onPressCamera() {

    setIsLoading(true);
    const file = await ImagePicker.openPicker(OPTS_PICKER);
    const response = await firebase.upload(file);
    const IMAGE_URL = `${firebase.baseImage}/${response.name}_400x400?alt=media`;
    await firebase.patch('users', userState.id, {profileImageUrl: IMAGE_URL});
    await s.userUpdate(userState.id, {profileImageUrl: IMAGE_URL});
    await utils.pause(4000);

    RN.unstable_batchedUpdates(() => {
      setIsLoading(false);
      setImageUrl(IMAGE_URL);
      setCurrImage(IMAGE_URL);
    });
  }
}


/**
 *
 *
 *
 */
const SI = StyleSheet.create({
  one: { width: 250, height: 250 }
});


/**
 *
 *
 *
 */
const S = {};

S.SuperContainer = styled.View`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
`;

S.ScrollView = styled.ScrollView`

`;

S.HeaderContainer = styled.View`
  height: ${NOTCH ? 90 : 70}px;
  width: 100%;
  display: flex;
  flex-direction: row;
  align-items: flex-end;
  padding: 0px 15px;
`;

S.IconTouch = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  width: 50px;
  height: 40px;
`;

S.Container = styled.View`
  background: green;
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.zero};
  margin-top: ${NOTCH ? -50 : -10}px;
  padding: 0px 15px;
`;

S.BasicContainer = styled.View`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  background: ${p => p.theme.bg.zero};
  padding: 10px 15px;
`;

S.GoalOptionContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: flex-start;
  flex-wrap: wrap;
  margin-right: -10px;
`;

S.GoalOption = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 10px 10px;
  border-radius: 20px;
  margin: 10px 10px 0px 0px;
  border: 0.5px solid rgba(85, 85, 87, 0.3);
  ${p => p.isSelect && `
    background: rgb(6, 189, 182);
    border: 0.5px solid rgba(6, 189, 182, 0.3);
  `}
`;

S.ImagePlace = styled.TouchableOpacity`
  width: ${NOTCH ? 240 : 160}px;
  height: ${NOTCH ? 240 : 160}px;
  border-radius: 120px;
  border: 0.5px solid rgba(85, 85, 87, 0.3);
  margin: 0px auto;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  ${p => p.isLoading && `background: ${p.theme.bg.due}`}
`;

S.FastImage = styled(FastImage).attrs(() => ({
  resizeMode: 'cover',
}))`
  width: ${NOTCH ? 240 : 160}px;
  height: ${NOTCH ? 240 : 160}px;
  border-radius: 120px;
`;

/**
 *
 *
 *
 */
const SS = {};

SS.Container = styled.View`
  position: relative;
  height: ${NOTCH ? 125 : 100}px;
  background: ${p => p.theme.bg.zero};
`;

SS.InnerContainer = styled.View`
  position: absolute;
  bottom: 0;
  width: 100%;
  height: ${NOTCH ? 100 : 80}px;
  padding: 10px 15px 0px 15px;
  background: ${p => p.theme.bg.primo};
`;

SS.Progress = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

SS.Dot = styled.View`
  width: ${p => p.isSelect ? 30 : 12}px;
  height: 12px;
  border-radius: 10px;
  background: ${p => p.isSelect ? 'rgb(6, 189, 182)' : p.theme.bg.due};
  margin: 0px 5px;
`;
