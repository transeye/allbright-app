import React from 'react';
import styled from 'styled-components/native';
import CreatePost from '../src/components/CreatePost';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container>
      <CreatePost />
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
`;
