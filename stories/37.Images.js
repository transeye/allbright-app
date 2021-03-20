import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet, Animated } from 'react-native';
import FastImage from 'react-native-fast-image';

import * as T from '../src/components/Typography';
import * as Imgs from '../src/assets/example/_index.js';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      {Object.getOwnPropertyNames(Imgs).reverse().map(getImg)}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getImg(name) {

    return (
      <S.SquareContainer key={name}>
        <FastImage
          source={Imgs[name]}
          style={SS.one}
          resizeMode={'cover'}
        />
        <T.CM>{name}</T.CM>
      </S.SquareContainer>
    );
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  one: {
    height: 100,
    width: 100,
    borderRadius: 50,
    marginBottom: 10
  }
});


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.ScrollView.attrs(() => ({
  contentContainerStyle: [{
    flexDirection: 'row',
    alignItems: 'flex-start',
    flexWrap: 'wrap',
  }]
}))`
  flex: 1;
  margin-top: 50px;
  background: ${p => p.theme.bg.primo};
`;

S.SquareContainer = styled.View`
  width: 33%;
  height: 150px;
  display: flex;
  justify-content: center;
  align-items: center;
`;
