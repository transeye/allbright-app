import React from 'react';
import styled from 'styled-components/native';
// import RN, { Modal, TouchableWithoutFeedback } from 'react-native';

import * as T from './Typography';
import {Space} from '../components/Utils';

export default function RadioInput(props) {

  return (
    <React.Fragment>
        {props.radioOptions.map(getRadioFields)}
    </React.Fragment>
  );


  function getRadioFields(elm) {
    const centreText = !elm.subheading;
    
    return (
        <S.RadioOption
          key={elm.title}
          onPress={() => props.onSelect(elm.name)}
          isSelected={props.selectedOption === elm.name}
        >
          <S.Text centre={centreText}>
            <T.H3 weight={'normal'}>{elm.title}</T.H3>
          </S.Text>
          {elm.subHeading ? 
          <><Space height={20} />
          <T.CM>{elm.subHeading}</T.CM></> : null }
        </S.RadioOption>
    );
  }
}



const S = {};

S.Container = styled.View`
  background: ${(p) => p.theme.bg.base};
`;

S.RadioOption = styled.TouchableOpacity`
  border: 2px solid ${(p) => p.theme.bg.overlay};
  margin: 13px 0;
  padding: 25px;
  background: ${(p) => (p.isSelected ? p.theme.bg.card : p.theme.bg.overlay)};
  text-align: center;
`;

S.Text = styled.View`
  ${(p) => (p.centre ? 'margin: auto;' : '')}
  
`;