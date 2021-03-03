import React from 'react';
import styled from 'styled-components/native';

import * as U from './Utils';
import * as T from './Typography';
import ImageInitials from './ImageInitials';

/**
 *
 *
 *
 */
export default function WhatsYourMind(props) {

  return (
    <S.Container>
      <ImageInitials size={'mid'} />
      <U.Space width={10} />
      <T.CL>What's on your mind?</T.CL>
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
  flex-direction: row;
  align-items: center;
  height: 60px;
  padding: 10px 10px;
  background: rgb(255, 255, 255);
  margin: 10px 0px;
  border-color: rgb(242, 231, 223);
  border-top-width: 0.5px;
  border-bottom-width: 0.5px;
`;
