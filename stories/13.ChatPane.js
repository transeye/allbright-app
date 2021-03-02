import React from 'react';
import styled from 'styled-components/native';
import ChatPane from '../src/views/ChatPane';


/**
 *
 *
 *
 */
const URL = 'sendbird_group_channel_77217281_3757188ec3ee09e7d1acc5954f6a19177149d2c2';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const channel = { url: URL };
  const subProps = { route: { params: channel } };

  return (
    <S.Container>
      <ChatPane {...subProps} />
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
`;
