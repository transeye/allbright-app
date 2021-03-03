import React from 'react';
import styled from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';

import * as Utils from './_utils';
import { Connect } from '../src/views/_index';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const subProps = Utils.getActivityPost();

  return (
    <S.Container>
      <NavigationContainer>
        <Connect {...subProps} />
      </NavigationContainer>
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
  padding-top: 100px;
`;
