import React from 'react';
import styled from 'styled-components/native';

import * as T from './Typography';
import ActivityHeader from './ActivityHeader';
import RichText from './RichText';


/**
 *
 *
 *
 */
export default function Activity(props) {
  console.log(`Activity:props`, props);

  return (
    <S.Container>
      <ActivityHeader {...props} />
      <S.InnerContainer>

      </S.InnerContainer>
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
