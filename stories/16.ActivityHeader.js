import React from 'react';
import styled from 'styled-components/native';

import * as Utils from './_utils';
import ActivityHeader from '../src/components/ActivityHeader';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const subProps = Utils.getActivityPost();

  return (
    <S.Container>
      <ActivityHeader {...subProps} />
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
  flex-direction: row;
  align-items: center;
  background: rgba(250, 125, 0, 0.5);
`;
