/**
 *
 *
 *
 */
import React from 'react';
import styled from 'styled-components/native';
import { TextInput } from 'react-native';
import * as T from './Typography';


/**
 *
 *
 *
 */
export default function Input(props) {

  const [ value, setValue ] = React.useState('Placeholder');

  return (
    <React.Fragment>
      <S.Container>
        <TextInput
          style={{height: 40, borderColor: 'gray', borderWidth: 1}}
          value={value}
          onChangeText={txt => setValue(txt)}
        />
        {/*
        <S.Input
          value={value}
          onChangeText={txt => setValue(txt)}
        />
        */}
      </S.Container>
    </React.Fragment>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  width: 100%;
`;

S.Input = styled.TextInput`
  height: 40px;
  border-color: gray;
  border-width: 1px;
`;
