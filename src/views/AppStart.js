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
const NOTCH = DeviceInfo.hasNotch();
const SCALE = NOTCH ? 1.2 : 1;


/**
 *
 *
 *
 */
const STORE = [
  { img: Imgs.FB, xyc: [ '42%',  '7%', 80 * SCALE ] },
  { img: Imgs.FC, xyc: [ '78%', '14%', 50 * SCALE ] },
  { img: Imgs.FD, xyc: [ '18%', '18%', 60 * SCALE ] },
  { img: Imgs.FE, xyc: [ '5%',  '28%', 60 * SCALE ] },
  { img: Imgs.FF, xyc: [ '37%', '28%', 55 * SCALE ] },
  { img: Imgs.FG, xyc: [ '82%', '30%', 45 * SCALE ] },
  { img: Imgs.FH, xyc: [ '4%',  '12%', 40 * SCALE ] },
  { img: Imgs.FI, xyc: [ '62%', '23%', 65 * SCALE ] },
  { img: Imgs.FJ, xyc: [ '81%', '63%', 50 * SCALE ] },
  { img: Imgs.GA, xyc: [ '72%', '74%', 65 * SCALE ] },
  { img: Imgs.GB, xyc: [ '55%', '61%', 65 * SCALE ] },
  // { img: Imgs.GC, xyc: [ '56%', '71%', 50 * SCALE ] },
  { img: Imgs.GD, xyc: [ '36%', '74%', 78 * SCALE ] },
  { img: Imgs.GE, xyc: [ '32%', '65%', 50 * SCALE ] },
  { img: Imgs.GF, xyc: [ '11%', '75%', 50 * SCALE ] },
  { img: Imgs.GG, xyc: [  '5%', '59%', 65 * SCALE ] },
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
        <U.Space height={NOTCH ? 0 : 50} />
        <Animated.View style={{opacity: nameAnim, transform: [{translateY: animY}]}}>
          <T.H1B textAlign={'center'}>
            Welcome to{'\n'}AllBright.
          </T.H1B>
          <U.Space height={10} />
          <T.CXL textAlign={'center'}>
            A professional community for
            {'\n'} smart-minded women
          </T.CXL>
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
  background: ${p => p.theme.bg.zero};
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
