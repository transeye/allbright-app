import React from 'react';
import styled from 'styled-components/native';

import * as T from '../components/Typography';
import Button from '../components/Button';

/**
 *
 *
 *
 */
export default function MyCourses(props) {

  return (
    <S.Container>
      <T.H1>MyCourses</T.H1>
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
  display: flex;
  justify-content: center;
  align-items: center;
`;
