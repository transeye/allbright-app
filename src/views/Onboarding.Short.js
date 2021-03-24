import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, Animated, Easing, ActivityIndicator } from 'react-native';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import DeviceInfo from 'react-native-device-info';
import FastImage from 'react-native-fast-image';
import * as MediaLibrary from 'expo-media-library';

import config from '../../config';
import firebase from '../../firebase.client';
import * as utils from '../utils';
import * as AuthContext from '../components/AuthContext';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';
import * as Imgs from '../assets/example/_index.js';
import CameraRoll from '../components/CameraRoll';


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
  'Start my own business',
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
  'Fend a mentee',
  'Pay it forward to the sisterhood',
  'Connect with other founders',
];


/**
 *
 *
 *
 */
export default function OnShort(props) {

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
      initialRouteName: 'Photo',
      tabBarPosition: 'bottom',
      tabBar: CustomTabBar,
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
  const isLast = idx === 2;

  return (
    <SS.Container>
      <SS.Progress>
        {Array(3).fill().map(getDot)}
      </SS.Progress>
      <SS.InnerContainer>
        <Button onPress={onPressNext}>
          {isLast ? 'FINISH' : 'NEXT'}
        </Button>
      </SS.InnerContainer>
    </SS.Container>
  );

  /**
   *
   *
   *
   */
  async function onPressNext() {

    if (idx === 0) return props.navigation.navigate('Goals');
    if (idx === 1) return props.navigation.navigate('Photo');
    props.navigation.navigate('Welcome');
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
  const auth = React.useContext(AuthContext.Context);
  const firstName = auth.info?.USER?.firstName;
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
          <T.H1>Hi {firstName}!</T.H1>
        </Animated.View>
        <U.Space height={20} />
        <Animated.View style={{opacity: textAnim, transform: [{translateY: textY}]}}>
          <T.CXL style={{textAlign: 'center'}}>
            Welcome to AllBright {firstName}! You’ve just
            made the AllBright Sisterhood stronger.
          </T.CXL>
          <U.Space height={20} />
          <T.CXL style={{textAlign: 'center'}}>
            Let’s find out a bit more about you to help
            you get the most out your experience.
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

  const [ options, setOptions ] = React.useState([]);

  return (
    <S.ScrollView>
      <S.HeaderContainer>
        <S.IconTouch onPress={() => props.navigation.navigate('Welcome')}>
          <I.ShortArrow />
        </S.IconTouch>
      </S.HeaderContainer>
      <S.BasicContainer>
        <T.H1B>What are your goals?</T.H1B>
        <U.Space height={10} />
        <T.CXL>Help us personalise your experience based on your goals.</T.CXL>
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
  function getOption(elm) {

    const onPress = () => {
      setOptions(prev => {
        if (!prev.includes(elm)) return prev.concat(elm);
        return prev.filter(sub => sub !== elm);
      })
    };

    const isSelect = options.includes(elm);
    const subProps = { key: elm, onPress, isSelect };
    const color = isSelect ? 'rgb(255, 255, 255)' : '';

    return (
      <S.GoalOption {...subProps}>
        <T.C color={color}>{elm}</T.C>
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

  const auth = React.useContext(AuthContext.Context);
  const [ isOpen, setIsOpen ] = React.useState();
  const [ isLoading, setIsLoading ] = React.useState();
  const [ hasPermission, setHasPermission ] = React.useState();
  const [ imageUrl, setImageUrl ] = React.useState();
  React.useEffect(() => { onInit(); }, []);
  console.log(`imageUrl`, imageUrl);

  return (
    <S.SuperContainer>
      <S.HeaderContainer>
        <S.IconTouch onPress={() => props.navigation.navigate('Welcome')}>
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
        <S.ImagePlace onPress={onPressCamera}>
          {getInnerImage()}
        </S.ImagePlace>
        {isOpen && (
          <CameraRoll
            onDone={onDoneCamera}
            onClose={() => setIsOpen(false)}
            isSingle={true}
          />
        )}
      </S.BasicContainer>
    </S.SuperContainer>
  );

  /**
   *
   *
   *
   */
  function getInnerImage() {

    if (imageUrl) return <S.FastImage source={imageUrl} />;
    if (isLoading) return <ActivityIndicator size={'large'} />;
    return <I.Camera width={70} height={70} />;
  }

  /**
   *
   *
   *
   */
  async function onInit() {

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

    const res = await MediaLibrary.requestPermissionsAsync();
    if (!res.granted) return;
    setHasPermission(true);
    setIsOpen(true);
  }

  /**
   *
   *
   *
   */
  async function onDoneCamera(photoUri) {

    setIsOpen(false);
    setIsLoading(true);
    const photoInfo = await MediaLibrary.getAssetInfoAsync(photoUri);
    photoInfo.localUri = photoInfo.localUri.replace('.HEIC', '.jpg');
    const uriParts = photoInfo.localUri.split('.');
    const fileType = uriParts[uriParts.length - 1];
    const randomName = utils.uuid();
    console.log(`fileType`, fileType, photoInfo.localUri);

    const store = new FormData();
    store.append('photo', {
      uri: photoInfo.localUri,
      name: `photo.${fileType}`,
      type: `image/${fileType}`
    });

    const STORAGE_BASE = 'https://firebasestorage.googleapis.com/v0/b';
    const STORAGE_APP = '/delete-14bd8.appspot.com/o';
    const QUERY = '?uploadType=multipart&name=' + randomName;
    const STORAGE_URL = STORAGE_BASE + STORAGE_APP + QUERY;

    const Authorization = `Bearer ${auth.info.FIRE_TOKEN}`;
    const Accept = 'application/json';
    const headers = { Authorization, Accept, 'Content-Type': 'multipart/form-data' };
    const opts = { method: 'POST', body: store, headers };

    /*
      bucket: "delete-14bd8.appspot.com"
      contentDisposition: "inline; filename*=utf-8''ad464359-579e-2c38-d4a4-101a5e39d886"
      contentEncoding: "identity"
      contentType: "image/heic"
      crc32c: "L+JpCA=="
      downloadTokens: "4612aad4-ddb2-465c-89ab-a089703b5523"
      etag: "COfkkZ//yO8CEAE="
      generation: "1616591127343719"
      md5Hash: "JP6HpQhAejyl8Z6Bt4NfAQ=="
      metageneration: "1"
      name: "ad464359-579e-2c38-d4a4-101a5e39d886"
      size: "2808983"
      storageClass: "STANDARD"
      timeCreated: "2021-03-24T13:05:27.405Z"
      updated: "2021-03-24T13:05:27.405Z"
    */
    const response = await (await fetch(STORAGE_URL, opts)).json();
    console.log(`response`, response);
    const IMAGE_URL = STORAGE_BASE + STORAGE_APP + response.name + '_800x800?alt=media';
    console.log(`IMAGE_URL`, IMAGE_URL);
    await utils.pause(5000);
    setIsLoading(false);
    setImageUrl(IMAGE_URL);
    // https://firebasestorage.googleapis.com/v0/b/
    // delete-14bd8.appspot.com/o/d9fa6ecf-927a-0305-5f6b-de80a0440095?alt=media&token=f593a739-a95f-447c-b51c-4249ed186ff6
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
  width: 160px;
  height: 160px;
  border-radius: 80px;
  border: 0.5px solid rgba(85, 85, 87, 0.3);
  margin: 0px auto;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.FastImage = styled(FastImage).attrs(() => ({
  resizeMode: 'cover',
}))`
  width: 160px;
  height: 160px;
  border-radius: 80px;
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
