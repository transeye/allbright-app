import React from 'react';
import styled from 'styled-components/native';

import * as U from '../src/components/Utils';
import * as T from '../src/components/Typography';
import Button from '../src/components/Button';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <Button>
        <T.C>HELLO</T.C>
      </Button>
      <U.Space height={20} />
      <Button isSecondary={true}>
        <T.C>HELLO</T.C>
      </Button>
      <U.Space height={20} />
      <Button isTertiary={true}>
        <T.C>HELLO</T.C>
      </Button>
      <U.Space height={20} />
      <Button isWhite={true}>
        <T.C>HELLO</T.C>
      </Button>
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
  justify-content: center;
  padding: 0px 20px;
  background: rgba(250, 125, 0, 0.5);
`;
