import React from 'react';
import styled from 'styled-components/native';
import Feed from '../src/views/Feed';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <Feed />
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
  flex: 1;
  background: rgba(250, 125, 0, 0.5);
`;
