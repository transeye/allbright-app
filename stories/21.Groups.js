import React from 'react';
import styled from 'styled-components/native';
import Groups from '../src/views/Groups';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <Groups />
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
  background: ${p => p.theme.bg.zero};
  padding-top: 100px;
`;
