import React from 'react';
import styled from 'styled-components/native';

import * as AuthContext from '../src/components/AuthContext';
import CameraRoll from '../src/components/CameraRoll';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <CameraRoll isSingle={true} />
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
