import React from 'react';
import styled from 'styled-components/native';

import Profile from '../src/views/Profile';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <Profile />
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
`;
