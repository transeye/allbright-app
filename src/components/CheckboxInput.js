import React from 'react';
import styled from 'styled-components/native';

import * as T from './Typography';
import * as I from './Icons';
import {Space} from '../components/Utils';

export default function CheckboxInput(props) {

  return (
    <React.Fragment>
        <Space height={10} />
        {props.checkboxOptions.map(getCheckboxFields)}
    </React.Fragment>
  );


  function getCheckboxFields(elm) {
    
    return (
      <>
        <S.CheckboxWrap onPress={() => props.onSelect(elm.name)}>
          {props.selectedOptions.includes(elm.name) ? <S.TickRound size='42'/> : <S.Checkbox/>}
          <Space width={10} />
          <T.CM>{elm.title}</T.CM>
        </S.CheckboxWrap>
        <Space height={10} />
        <S.Line/>
        <Space height={10} />
      </>
    );
  }
}


const S = {};

S.CheckboxWrap = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 50px;
  width: 80%;
  margin: 10px;
`;

S.Line = styled.View`
  height: 2px;
  width: 100%;
  background: white;
`;

S.Checkbox = styled.View`
  border: 2px solid #00605C;
  border-radius: 50px;
  height: 40px;
  width: 40px;
`;

S.TickRound = styled(I.TickRound)`
margin-bottom: 8px;
`;