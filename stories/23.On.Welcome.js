import React from 'react';
import styled from 'styled-components/native';

import Welcome from '../src/views/On.Welcome';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <Welcome />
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
