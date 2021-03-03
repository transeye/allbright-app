import React from 'react';
import styled from 'styled-components/native';

import * as Utils from './_utils';
import ActivityComment from '../src/components/ActivityComment';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const subProps = Utils.getActivityPost();

  return (
    <S.Container>
      <ActivityComment {...subProps} />
    </S.Container>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.ScrollView`
  flex: 1;
  background: rgba(250, 125, 0, 0.5);
  padding-top: 100px;
`;
