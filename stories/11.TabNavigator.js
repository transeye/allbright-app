import React from 'react';
import styled from 'styled-components/native';
import { TabNavigator } from '../src/views/_index';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <TabNavigator />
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
  padding-top: 50px;
  background: ${p => p.theme.bg.zero};
`;
