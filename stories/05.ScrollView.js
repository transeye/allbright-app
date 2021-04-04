import React from 'react';
import styled from 'styled-components/native';
import { ScrollView, Keyboard, StyleSheet } from 'react-native';


import * as T from '../src/components/Typography';
import Input from '../src/components/Input';
import Button from '../src/components/Button';


/**
 *
 *
 *
 */
const FAKE = Array(15).fill().map((_, idx) => idx);


/**
 *
 *
 *  Resources:
 *  - https://github.com/facebook/react-native/issues/3422
 */
export default function CurrentStory() {

  return (
    <S.SuperContainer>
      <S.Container>
        {FAKE.map(getOne)}
      </S.Container>
    </S.SuperContainer>
  );

  /**
   *
   *
   *
   */
  function getOne(elm, idx) {

    if (elm === 5) {
      return (
        <S.RowContainer key={idx}>
          <Input />
        </S.RowContainer>
      );
    }

    return (
      <S.RowContainer key={idx}>
        <T.H1>{elm}</T.H1>
      </S.RowContainer>
    );
  }
}


/**
 *
 *
 *
 */
 const styles = StyleSheet.create({
  scroll: {
    backgroundColor: 'pink',
    marginHorizontal: 20,
    height: 200,
    width: 200
  },
});


/**
 *
 *
 *
 */
const S = {};

S.SuperContainer = styled.ScrollView`
  flex: 1;
  background: rgb(250, 125, 0);
`;

S.Container = styled.View`
  position: absolute;
  bottom: 0px;
  height: 100px;
  width: 100%;
  background: rgb(125, 250, 0);
`;

S.RowContainer = styled.View`
  width: 100%;
  height: 100px;
  background: rgb(0, 125, 250);
  justify-content: center;
  align-items: center;
`;
