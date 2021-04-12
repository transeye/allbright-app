import React from 'react';
import styled from 'styled-components/native';
import { TextInput } from 'react-native';
import * as I from './Icons';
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
export function Tick(props) {

  return (
    <ST.Container onPress={props.onChange} style={props.style}>
      <ST.TickWrapper>
        {props.isTrue && <I.Tick />}
      </ST.TickWrapper>
      <T.C>{props.children}</T.C>
    </ST.Container>
  );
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
  font-size: 18px;
  color: ${p => p.theme.txt.primo};
`;


/**
 *
 *
 *
 */
const ST = {};

ST.Container = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

ST.TickWrapper = styled.View`
  width: 22px;
  height: 22px;
  border-radius: 2px;
  background: ${p => p.theme.bg.primo};
  border: 0.5px solid ${p => p.theme.bg.due};
  margin-right: 10px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

ST.Placeholder = styled.View`
  font-size: 14px;
  color: rgba(65, 65, 67, 0.6);
`;
