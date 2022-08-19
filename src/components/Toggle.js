import React from 'react';
import styled from 'styled-components/native';

import * as T from './Typography'
import * as U from '../components/Utils';


export default function Toggle(props) {

  return (
    <S.Container>
      {props.title && <><T.H4>{props.title}</T.H4><U.Space width={10}/></>}
      <S.ToggleHolder onPress={() => props.setIsTrue(!props.isTrue)} isTrue={props.isTrue}>
        <S.Toggle/>
      </S.ToggleHolder>
    </S.Container>
  );
}


const S = {};

S.Container = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 10px 0;
`

S.ToggleHolder = styled.TouchableOpacity`
  height: 20px;
  width: 50px;
  border-radius: 50px;
  background-color: ${p => p.isTrue ? p.theme.colours.teal : p.theme.bg.overlay};
  display: flex;
  justify-content: center;
  align-items: ${p => p.isTrue ? 'flex-end' : 'flex-start'};
`;

S.Toggle = styled.View`
  height: 30px;
  width: 30px;
  border-radius: 50px;
  background-color: white;
`
