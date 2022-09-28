import React from 'react';
import styled from 'styled-components/native';
import dayjs from 'dayjs';

import * as U from './Utils';
import * as T from './Typography';



export default function Bubble(props) {


  function calculateHSL(string) {
    const hue = string.split('').map(col => col.charCodeAt(0)).join('') % 255;
    if (hue > 32 && hue < 200) {return  `hsl(${hue}, 60%, 20%)`}
    return `hsl(${hue}, 80%, 25%)`
  }


  const isNamedMessage = !props.isMe && props.isGroup && (!props.isFollowUp || props.isAfterDivider);

  return (
    <S.Container {...props}>
      {isNamedMessage && (
        <S.TouchContainer onPress={() => props.onClick(props.user)}>
          <T.CXS colour={calculateHSL(props.user.id)} opacity={1}>{props.user.name}</T.CXS>
        </S.TouchContainer>
      )}
      <T.CM colour={props.isMe ? 'white' : (p) => p.theme.colours.charcoal}>{props.message || props.text}</T.CM>
      <U.Space height={5} />
      <T.CXS colour={props.isMe ? 'white' : (p) => p.theme.colours.charcoal} opacity={0.5}>
        {dayjs.unix(props.createdAt).format('HH:mm')}
      </T.CXS>
    </S.Container>
  );
}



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

S.TouchContainer = styled.TouchableOpacity`
  display: flex;
  width: 100%;
  border-radius: 200px;
`;
