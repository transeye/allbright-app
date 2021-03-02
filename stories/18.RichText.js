import React from 'react';
import styled from 'styled-components/native';

import * as Utils from './_utils';
import RichText from '../src/components/RichText';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const subProps = Utils.getEditorContent();

  return (
    <S.Container>
      <RichText {...subProps} />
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
