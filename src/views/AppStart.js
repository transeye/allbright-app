import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, Animated } from 'react-native';
import FastImage from 'react-native-fast-image';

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


/**
 *
 *
 *
 */
const STORE = [
  { img: Imgs.EG, xy: [  50, 100 ] },
  { img: Imgs.DJ, xy: [ 100, 100 ] },
  { img: Imgs.DI, xy: [ 150, 100 ] },
  { img: Imgs.AF, xy: [ 200, 100 ] },
  { img: Imgs.DF, xy: [ 250, 100 ] },
  { img: Imgs.ED, xy: [ 300, 100 ] },
  { img: Imgs.CE, xy: [  50, 150 ] },
  { img: Imgs.BD, xy: [ 150, 350 ] },
  { img: Imgs.DD, xy: [  50, 350 ] },
  { img: Imgs.BG, xy: [ 50,  200 ] },
  { img: Imgs.AA, xy: [ '50%', '35%' ] },
  { img: Imgs.AC, xy: [ '40%', '60%' ] },
];


/**
 *
 *
 *
 */
export default function AppStart(props) {

  const sizeAnim = React.useRef(new Animated.Value(1)).current;
  const nameAnim = React.useRef(new Animated.Value(1)).current;
  const { push } = props.navigation;
  React.useEffect(() => onInit(true), []);

  return (
    <S.Container>
      <S.Carousel>
        <Icons.Logo />
        {STORE.map(getImage)}
      </S.Carousel>
      <S.SubContainer>
        <Button onPress={() => push('Register')}>
          JOIN ALLBRIGHT
        </Button>
        <U.Space height={10} />
        <Button isTertiary={true} onPress={() => push('Login')}>
          LOGIN
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getImage(elm, idx) {

    return (
      <AnimFastImage
        key={idx}
        style={[SS.one, { left: elm.xy[0], top: elm.xy[1]}]}
        source={elm.img}
        resizeMode={'cover'}
      />
    );
  }

  /**
   *
   *
   *
   */
  function onInit(isExp) {

    Animated.timing(sizeAnim, {
      useNativeDriver: true,
      toValue: isExp ? 1.1 : 1,
      duration: 1000,
    }).start(() => onInit(!isExp));
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  one: {
    position: 'absolute',
    top: 100,
    left: 50,
    height: 40,
    width: 40,
    borderRadius: 20
  }
});


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.SafeAreaView`
  flex: 1;
  width: 100%;
  align-items: center;
`;

S.Carousel = styled.View`
  position: relative;
  flex: 1;
  width: 100%;
  justify-content: center;
  align-items: center;
  padding: 0px 15px;
`;

S.BoxView = styled.View`
  background: rgb(242, 231, 223);
  width: 100%;
  height: 300px;
`;

S.SubContainer = styled.View`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  padding: 0px 15px;
  width: 100%;
  margin-bottom: 20px;
`;
