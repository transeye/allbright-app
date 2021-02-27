import React from 'react';
import styled from 'styled-components/native';
import * as Icons from '../src/components/Icons';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      {Object.getOwnPropertyNames(Icons).map(getIcon)}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getIcon(name) {

    if (typeof Icons[name] !== 'function') return null;
    const CurrIcon = Icons[name];

    return (
      <S.SquareContainer key={name}>
        <CurrIcon />
        <S.Name>{name}</S.Name>
      </S.SquareContainer>
    );
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.ScrollView.attrs(() => ({
  contentContainerStyle: [{
    justifyContent: 'center'
  }]
}))`
  flex: 1;
  margin-top: 50px;
`;

S.InnerContainer = styled.View`
  display: flex;
  flex-wrap: wrap;
  width: 800px;
`;

S.SquareContainer = styled.View`
  position: relative;
  flex-shrink: 0;
  height: 150px;
  display: flex;
  justify-content: center;
  align-items: center;
`;

S.Name = styled.Text`
  position: absolute;
  bottom: 15px;
`;
