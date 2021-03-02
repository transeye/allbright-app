import React from 'react';
import styled from 'styled-components/native';

import * as T from './Typography';
import ActivityHeader from './ActivityHeader';


/**
 *
 *
 *
 */
export default function Activity(props) {

  return (
    <S.Container>
      <ActivityHeader {...props} />
      <S.InnerContainer />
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
  display: flex;
`;

S.InnerContainer = styled.View`

`;
