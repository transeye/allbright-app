import React from 'react';
import styled from 'styled-components/native';

import ImageInitials from '../src/components/ImageInitials';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const subPropsArr = [
    { size: 'mid', imageSrc: getImageSrc() },
    { size: 'mid', inits: 'BS' },
    { size: 'big', inits: 'BB' },
    { inits: 'IS' },
    { size: 'big', imageSrc: getImageSrc(), inits: 'AA' },
    { imageSrc: getImageSrc() },
  ];

  return (
    <S.Container>
      {subPropsArr.map(getImage)}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getImage(elm, idx) {

    return (
      <S.InnerContainer key={idx}>
        <ImageInitials {...elm} />
      </S.InnerContainer>
    );
  }

  /**
   *
   *
   *
   */
  function getImageSrc() {

    const pixel = Math.floor(((Math.random() * 2) + 1) * 100);
    return 'https://picsum.photos/' + pixel;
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
    alignItems: 'center',
    justifyContent: 'center'
  }]
}))`
  flex: 1;
  margin-top: 150px;
`;

S.InnerContainer = styled.View`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 20px;
`;
