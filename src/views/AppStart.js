import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, Animated, Easing } from 'react-native';
import FastImage from 'react-native-fast-image';
import DeviceInfo from 'react-native-device-info';
import { BlurView } from 'expo-blur';

import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import Input from '../components/Input';
import * as Imgs from '../assets/example/_index.js';


/**
 *
 *
 *
 */
const AnimFastImage = Animated.createAnimatedComponent(FastImage);
const AnimBlurImage = Animated.createAnimatedComponent(BlurView);
const SCALE = DeviceInfo.hasNotch() ? 1.4 : 1;


/**
 *
 *
 *
 */
const STORE = [
  { img: Imgs.AJ, xyc: [ '42%', '10%', 40 * SCALE ] },
  { img: Imgs.BI, xyc: [ '10%', '10%', 50 * SCALE ] },
  { img: Imgs.BA, xyc: [ '78%', '12%', 45 * SCALE ] },
  { img: Imgs.EG, xyc: [ '50%', '20%', 50 * SCALE ] },
  { img: Imgs.DJ, xyc: [ '81%', '56%', 30 * SCALE ] },
  { img: Imgs.DI, xyc: [ '50%', '55%', 60 * SCALE ] },
  { img: Imgs.AF, xyc: [ '75%', '65%', 40 * SCALE ] },
  { img: Imgs.DF, xyc: [ '32%', '60%', 30 * SCALE ] },
  { img: Imgs.ED, xyc: [ '20%', '23%', 50 * SCALE ] },
  { img: Imgs.CE, xyc: [ ' 8%', '34%', 35 * SCALE ] },
  { img: Imgs.BD, xyc: [ '10%', '68%', 60 * SCALE ] },
  { img: Imgs.DD, xyc: [ '70%', '30%', 50 * SCALE ] },
  { img: Imgs.BG, xyc: [ ' 3%', '55%', 45 * SCALE ] },
  { img: Imgs.AA, xyc: [ '50%', '35%', 30 * SCALE ] },
  { img: Imgs.AC, xyc: [ '40%', '75%', 50 * SCALE ] },
];


/**
 *
 *
 *
 *
 */
export default function AppStart(props) {

  const imgaAnim = React.useRef(new Animated.Value(0)).current;
  const nameAnim = React.useRef(new Animated.Value(0)).current;
  React.useEffect(() => onInit(), []);
  const { push } = props.navigation;
  const size = DeviceInfo.hasNotch() ? {h: 50, w: 320} : {h: 35, w: 260};
  const animY = nameAnim.interpolate({inputRange: [0, 1], outputRange: [5, -15]});

  return (
    <S.Container>
      {STORE.map(getImage)}
      <S.BlurWrapper>
        {DeviceInfo.hasNotch() || <U.Space height={20} />}
        <Animated.View style={{opacity: nameAnim, transform: [{translateY: animY}]}}>
          <Icons.Logo
            // fill={'rgb(228, 230, 235)'}
            height={size.h}
            width={size.w}
          />
        </Animated.View>
        <S.SubContainer>
          <Button onPress={() => push('Register')}>
            JOIN ALLBRIGHT
          </Button>
          <U.Space height={10} />
          <Button
            background={'rgb(58, 59, 61)'}
            isTertiary={true}
            onPress={() => push('Login')}
          >
            <T.C color={'rgb(228, 230, 235)'}>
              LOGIN
            </T.C>
          </Button>
        </S.SubContainer>
      </S.BlurWrapper>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getImage(elm, idx) {

    const [ x, y, c ] = elm.xyc;
    const deltaY = DeviceInfo.hasNotch() ? 0 : -15;

    const currStyle = [
      SS.one,
      { left: x, top: y },
      { width: c, height: c },
      { opacity: imgaAnim },
      { transform: [{translateY: deltaY}] }
    ];

    return (
      <AnimFastImage
        key={idx}
        style={currStyle}
        source={elm.img}
        resizeMode={'cover'}
        blurRadius={10}
      />
    );
  }

  /**
   *
   *
   *
   */
  function onInit() {

    Animated.timing(imgaAnim, {
      useNativeDriver: true,
      toValue: 1,
      delay: 500,
      duration: 1000,
    }).start();

    Animated.timing(nameAnim, {
      useNativeDriver: true,
      toValue: 1,
      duration: 1000,
      delay: 1500,
      // easing: Easing.sin,
    }).start();
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  one: { position: 'absolute', borderRadius: 50 }
});


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.SafeAreaView`
  flex: 1;
  /* background: rgb(24, 26, 27); */
`;

S.SubContainer = styled.View`
  position: absolute;
  bottom: 0px;
  width: 100%;
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding: 0px 15px;
  margin-bottom: 20px;
`;

S.BlurWrapper = styled.View`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding-bottom: 100px;
`;
