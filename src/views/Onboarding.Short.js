import React from 'react';
import RN from 'react-native';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet, Animated, ActivityIndicator } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import * as Navi from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import FastImage from 'react-native-fast-image';
import * as MediaLibrary from 'expo-media-library';
import ImagePicker from 'react-native-image-crop-picker';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';

import CONTENT_TAGS from '../utils/content-tags';
import * as firebase from '../utils/firebase';
import * as utils from '../utils';
import * as s from '../utils/stream';
import * as c from '../constants';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as theme from '../components/Theme';
import * as T from '../components/Typography';
import Button from '../components/Button';
import * as Imgs from '../assets/example/_index.js';


const Tab = createMaterialTopTabNavigator();
const NOTCH = DeviceInfo.hasNotch();


const OPTS_PICKER = {
  cropperCircleOverlay: true,
  width: 600,
  height: 600,
  cropping: true,
  forceJpg: true,
};


const currImageState = Recoil.atom({key: 'imageState', default: false});
const currContentTagsState = Recoil.atom({key: 'contentTagsState', default: []});


export default function OnShort() {

  return (
    <Tab.Navigator {...subProps()}>
      <Tab.Screen name="Welcome" component={Welcome} />
      <Tab.Screen name="ContentTags"   component={ContentTags}   />
      <Tab.Screen name="Photo"   component={Photo}   />
    </Tab.Navigator>
  );


  function subProps() {

    return {
      swipeEnabled: false,
      tabBarPosition: 'bottom',
      initialRouteName: 'Welcome',
      tabBar: sub => <CustomTabBar {...sub} />,
    };
  }
}



export function CustomTabBar(props) {

  const idx = props.state.index;
  const subKey = (Math.random() * 10000).toFixed(0);
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const setIsBoarding = Recoil.useSetRecoilState(A.isBoarding);
  const currImage = Recoil.useRecoilValue(currImageState);
  const currContentTags = Recoil.useRecoilValue(currContentTagsState);
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ isOk, setIsOk ] = React.useState(idx === 0);
  React.useEffect(getIsOk, [idx, currContentTags, currImage]);
  const isImageOk = (idx === 2) && currImage;

  return (
    <SS.Container>
      <SS.Progress>
        {Array(3).fill().map(getDot)}
      </SS.Progress>
      <SS.InnerContainer>
        <Button {...subProps()}>
          {props.state.index === 2 ? 'Finish' : 'Next'}
        </Button>
      </SS.InnerContainer>
    </SS.Container>
  );


  function subProps() {

    return {
      isLoading,
      key: subKey,
      onPress: onPressNext,
      disabled: !isOk,
    };
  }


  function getIsOk() {

    const timeIdx = setTimeout(() => {
      if (idx === 0) setIsOk(true);
      if (idx === 1) setIsOk(currContentTags.length > 0);
      if (idx === 2) setIsOk(currImage);
    }, 100);

    return () => clearTimeout(timeIdx);
  }


  async function onPressNext() {

    if (idx === 0) return props.navigation.navigate('ContentTags');
    if (idx === 1) return await onConfirmContentTags();
    return await onConfirmPhoto();
  }


  async function onConfirmContentTags() {

    if (R.isEmpty(currContentTags)) return;
    setIsLoading(true);
    try {
      const currUser = await firebase.patch('users', userState.id, {contentTags: currContentTags});
      await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(currUser));
      props.navigation.navigate('Photo');
      setIsLoading(false);
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  async function onConfirmPhoto() {

    if (!currImage) return;
    try {
      const currUser = await firebase.get('users', userState.id);
      const newAuthUser = await firebase.authUpdate({ photoURL: currUser.imageSrc });
      await AsyncStorage.setItem(c.IS_BOARDING, JSON.stringify(false));
      await AsyncStorage.setItem(c.USER_INFO, JSON.stringify(currUser));
      RN.unstable_batchedUpdates(() => {
        setIsBoarding(false);
        setUserState(currUser);
      });
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function getDot(_, idx) {

    const stateIdx = props.state.index;
    const isSelect = (stateIdx === idx);

    return (
      <SS.Dot isSelect={isSelect} key={idx} />
    );
  }
}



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
          <T.H1 weight={'bold'}>Hi {userState.firstName}!</T.H1>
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



export function ContentTags(props) {

  const isFocused = Navi.useIsFocused();
  const userState = Recoil.useRecoilValue(A.userState);
  const [ currContentTags, setCurrContentTags ] = React.useState([]);
  const setRecoilContentTags = Recoil.useSetRecoilState(currContentTagsState);
  React.useEffect(() => { setRecoilContentTags(currContentTags); }, [currContentTags]);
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
        <T.H2>What are your interests?</T.H2>
        <U.Space height={10} />
        <T.CXL>
          Help us personalise your experience
          based on your interests.
        </T.CXL>
        <S.ContentTagOptionContainer>
          {getContentTags(CONTENT_TAGS)}
        </S.ContentTagOptionContainer>
      </S.BasicContainer>
    </S.ScrollView>
  );


  async function getMaybeSaved() {

    if (!isFocused) return;
    const maybeUser = await firebase.get('users', userState.id);
    if (maybeUser.contentTags) setCurrContentTags(maybeUser.contentTags);
  }

  function getContentTags(contentTagsList) {

    const allContentTags = [];

    for (const [category, items] of Object.entries(contentTagsList)) {
      allContentTags.push(...items);
    }

    return allContentTags.map(getOption);
  }

  function getOption(elm) {

    const onPress = () => {
      setCurrContentTags(prev => {
        if (!prev.includes(elm)) return prev.concat(elm);
        return prev.filter(sub => sub !== elm);
      });
    };

    const isSelect = currContentTags.includes(elm);
    const subProps = { key: elm, onPress, isSelect };
    const color = isSelect ? theme.colours.charcoal : '';

    return (
      <S.ContentTagOption {...subProps}>
      <T.CMX colour={color}>
          {elm}
        </T.CMX>
      </S.ContentTagOption>
    );
  }
}



export function Photo(props) {

  const userState = Recoil.useRecoilValue(A.userState);
  const [ isLoading, setIsLoading ] = React.useState();
  const [ hasPermission, setHasPermission ] = React.useState();
  const [ imageUrl, setImageUrl ] = React.useState();
  const setCurrImage = Recoil.useSetRecoilState(currImageState);
  React.useEffect(() => { onInit(); }, []);
  const onBack = () => props.navigation.navigate('ContentTags');

  return (
    <S.SuperContainer>
      <S.HeaderContainer>
        <S.IconTouch onPress={onBack}>
          <I.ShortArrow />
        </S.IconTouch>
      </S.HeaderContainer>
      <S.BasicContainer>
        <T.H2>Choose a profile picture</T.H2>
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


  function getInnerImage() {

    if (isLoading) return <ActivityIndicator size={'large'} />;
    if (imageUrl) return <S.FastImage source={{uri: imageUrl}} />;
    return <I.Camera width={70} height={70} />;
  }


  async function onInit() {

    const maybeUser = await firebase.get('users', userState.id);
    if (maybeUser.imageSrc)
      RN.unstable_batchedUpdates(() => {
            setImageUrl(maybeUser.imageSrc);
            setCurrImage(maybeUser.imageSrc);
          });


    const perm = await MediaLibrary.getPermissionsAsync();
    if (!perm.granted) return;
    setHasPermission(true);
  }


  async function onPressCamera() {

    setIsLoading(true);
    try {
      const file = await ImagePicker.openPicker(OPTS_PICKER);
      const response = await firebase.upload(file);
      const IMAGE_URL = `${firebase.baseImage}/${response.name}_800x800?alt=media`;
      await firebase.patch('users', userState.id, {imageSrc: IMAGE_URL});
      await s.userUpdate(userState.id, {imageSrc: IMAGE_URL});
      await utils.pause(4000);

      RN.unstable_batchedUpdates(() => {
        setIsLoading(false);
        setImageUrl(IMAGE_URL);
        setCurrImage(IMAGE_URL);
      });
    } catch (err) {
      Sentry.captureException(err);
    }
  }
}



const SI = StyleSheet.create({
  one: { width: 250, height: 250 },
});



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
  background: ${p => p.theme.bg.base};
  margin-top: ${NOTCH ? -50 : -10}px;
  padding: 0px 15px;
`;

S.BasicContainer = styled.View`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: flex-start;
  align-items: flex-start;
  background: ${p => p.theme.bg.base};
  padding: 10px 15px;
`;

S.ContentTagOptionContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: flex-start;
  flex-wrap: wrap;
  padding: 15px 0 0 0;
  margin-right: -10px;
`;

S.ContentTagOption = styled.TouchableOpacity`
  height: 35px;
  align-items: center;
  justify-content: center;
  background: ${p => p.theme.bg.overlay};
  border-radius: 50px;
  display: flex;
  margin: 0 8px 10px 0;
  padding: 0 15px;
  ${p => p.isSelect && `
    background: ${p.theme.colours.pillTeal};
    font-weight: 500;
    }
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
  ${p => p.isLoading && `background: ${p.theme.bg.overlay}`}
`;

S.FastImage = styled(FastImage).attrs(() => ({
  resizeMode: 'cover',
}))`
  width: ${NOTCH ? 240 : 160}px;
  height: ${NOTCH ? 240 : 160}px;
  border-radius: 120px;
`;


const SS = {};

SS.Container = styled.View`
  position: relative;
  height: ${NOTCH ? 125 : 100}px;
  background: ${p => p.theme.bg.base};
`;

SS.InnerContainer = styled.View`
  position: absolute;
  bottom: 0;
  width: 100%;
  height: ${NOTCH ? 100 : 80}px;
  padding: 10px 15px 0px 15px;
  background: ${p => p.theme.bg.card};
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
  background: ${p => p.isSelect ? p.theme.colours.teal : p.theme.bg.overlay};
  margin: 0px 5px;
`;
