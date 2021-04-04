import React from 'react';
import styled from 'styled-components/native';
import OnShort from '../src/views/Onboarding.Short';
import * as Atoms from '../src/atoms';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <OnShort />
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
  position: relative;
`;

S.SideContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 100px 0px;
`;
