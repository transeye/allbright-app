import React from 'react';
import styled from 'styled-components/native';
import { Chance } from 'chance';
import Bubble from '../src/components/Chat.Bubble';


/**
 *
 *
 *
 */
const chance = Chance();


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const subProps = [
    {isMe: true,  message: chance.sentence({words: 15})},
    {isMe: false, message: chance.sentence({words: 15})},
    {isMe: true,  message: chance.sentence({words: 15})},
    {isMe: false, message: chance.sentence({words: 15})},
  ];

  return (
    <S.Container>
      {subProps.map((elm, idx) => <Bubble key={idx} {...elm} />)}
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
  flex-direction: column-reverse;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.zero};
  padding: 0px 15px;
`;
