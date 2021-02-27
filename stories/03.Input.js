import React from 'react';
import styled from 'styled-components/native';
import { Keyboard } from 'react-native';

import * as U from '../src/components/Utils';
import * as T from '../src/components/Typography';
import Input from '../src/components/Input';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return (
    <S.Container onPress={Keyboard.dismiss} activeOpacity={1}>
      <Input />
    </S.Container>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  flex: 1;
  justify-content: center;
  padding: 0px 20px;
  background: rgba(250, 125, 0, 0.5)
`;
