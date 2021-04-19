import React from 'react';
import styled from 'styled-components/native';
import dayjs from 'dayjs';

import * as U from './Utils';
import * as T from './Typography';
import * as I from './Icons';


/**
 *
 *
 *
 */
export default function Bubble(props) {

  return (
    <S.Container {...props}>
      <T.CM color={props.isMe && 'white'}>
        {props.message || props.text}
      </T.CM>
      <U.Space height={5} />
      <T.XS color={props.isMe ? 'white' : '#414143'} opacity={0.5}>
        {dayjs.unix(props.createdAt).format('HH:mm')}
      </T.XS>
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
  position: relative;
  border-radius: 10px;
  display: flex;
  margin-bottom: 10px;
  max-width: 65%;
  min-width: 70px;
  padding: 10px;
  ${props => props.isMe ? `
    background: ${props.theme.bg.msg.me};
    margin-left: auto;
  ` : `
    background: ${props.theme.bg.msg.em};
    margin-right: auto;
  `}
  ${props => (props.isMulti && !props.isMe) && `
    flex-direction: column;
    padding-top: 5px;
  `}
`;
