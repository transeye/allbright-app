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
    <ST.Container onClick={props.onChange}>
      <ST.Tick isTrue={props.isTrue} />
      <ST.Placeholder>
        {props.children}
      </ST.Placeholder>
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
  font-size: 16px;
  line-height: 22px;
  color: ${p => p.theme.txt.primo};
`;


/**
 *
 *
 *
 */
const ST = {};

ST.Container = styled.View`
  display: flex;
  align-items: center;
`;

ST.Tick = styled.View`
  width: 20px;
  height: 20px;
  background: ${props => props.isTrue ? 'rgb(6, 189, 182)' : 'white'};
  border-radius: 2px;
  border: 1px solid rgb(200, 200, 200);
  margin-right: 10px;
`;

ST.Placeholder = styled.View`
  flex: 1;
  font-size: 14px;
  color: rgba(65, 65, 67, 0.6);
`;
