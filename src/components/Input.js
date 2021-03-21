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

  const [ isActive, setIsActive ] = React.useState(!!props.value);
  const [ value, setValue ] = React.useState(props.value);

  return (
    <React.Fragment>
      <S.Container onPress={onPress}>
        {getInner()}
      </S.Container>
    </React.Fragment>
  );

  /**
   *
   *
   *
   */
  function getInner() {

    if (isActive || value || true) {
      return (
        <S.Input
          value={value}
          onChangeText={onChange}
          autoFocus={props.autoFocus ?? false}
          autoCorrect={false}
          autoCompleteType={'email'}
          onBlur={() => setIsActive(false)}
          autoCapitalize={'none'}
          placeholder={props.holder}
          {...props}
        />
      );
    }

    return (
      <T.CL>
        {props.holder}
      </T.CL>
    );
  }

  /**
   *
   *
   *
   */
  function onPress() {
    if (isActive) return;
    setIsActive(true);
  }

  /**
   *
   *
   *
   */
  function onChange(txt) {
    props.txtRef.current = txt;
    setValue(txt);
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  display: flex;
  justify-content: center;
  width: 100%;
  height: 50px;
  padding-left: 16px;
  background: ${p => p.theme.bg.due};
  /* border: 1px solid rgb(242, 231, 223); */
  border-radius: 4px;
`;

S.Input = styled.TextInput`
  height: 50px;
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  line-height: 22px;
  color: ${p => p.theme.txt.primo};
`;
