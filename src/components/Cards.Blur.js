import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Image } from 'react-native';
import { BlurView } from 'expo-blur';

import * as U from '../components/Utils';
import * as Imgs from '../assets/example/_index.js';


/**
 *
 *
 *
 */
const FAKE_IMGS = [ Imgs.AA, Imgs.AJ, Imgs.CE, Imgs.AC ];


/**
 *
 *
 *
 */
export default function Fade(props) {

  return (
    <S.Container>
      <S.Image source={FAKE_IMGS[props.idx]} />
      <U.Space height={30} />
      <S.Line height={15} width={'80%'} />
      <S.Line width={'75%'} />
      <S.Line width={'65%'} />
      <S.BlurView />
    </S.Container>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  width: 200px;
  height: 300px;
  display: flex;
  position: relative;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.primo};
  margin-right: 10px;
  padding: 20px 0px;
  border-radius: 5px;
  border-color: ${p => p.theme.bg.due};
  border-width: 0.5px;
`;

S.Image = styled.Image.attrs(p => ({
  blurRadius: 30,
  resizeMode: 'cover',
}))`
  width: 135px;
  height: 135px;
  border-radius: 80px;
  background: ${p => p.theme.bg.due};
`;

S.Line = styled.View`
  height: ${p => p.height ?? 10}px;
  background: ${p => p.theme.bg.due};
  width: ${p => p.width ?? '100%'};
  border-radius: 3px;
  margin-bottom: 15px;
`;

S.BlurView = styled(BlurView).attrs(p => ({
  tint: p.theme.isDark ? 'dark' : 'light',
  intensity: 35,
}))`
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
`;
