import React from 'react';
import styled from 'styled-components/native';
import { Chance } from 'chance';
import ChatPane from '../src/views/ChatPane';
import * as AuthContext from '../src/components/AuthContext';


/**
 *
 *
 *
 */
const LUI = [{
  name: 'AllBright',
  id: 'f6effedad55debd98fbdc801cf03a407',
  imageSrc: 'https://digital-production-uploads-bucket.s3.amazonaws.com/ad33ca60-2cc9-405e-937a-ac5a87f8b0f1',
}];

/**
 *
 *
 *
 */
export default function CurrentStory() {

  const route = { params: { users: LUI } };
  const subProps = { route };

  return (
    <ChatPane {...subProps} />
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
  /* background: rgba(250, 125, 0, 0.5); */
`;
