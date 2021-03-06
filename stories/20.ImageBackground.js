import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';

import ImageUrl from '../src/assets/images/chat-pane.dark.png';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <FastImage source={ImageUrl} style={SS.background} />
      <S.InnerContainer />
    </S.Container>
  );
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  background: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    opacity: 0.2
  }
});


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  /* background-color: rgb(230, 221, 213); */
  background-color: rgb(13, 20, 24);
  position: relative;
`;

S.InnerContainer = styled.View`
  width: 100px;
  height: 100px;
`;
