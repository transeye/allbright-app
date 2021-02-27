/**
 *
 *
 *
 */
import React from 'react';
import styled from 'styled-components/native';
import { ActivityIndicator } from 'react-native';

import * as T from './Typography';


/**
 *
 *
 *
 */
export default function Button(props) {

  const subProps = {
    onPress: props.onPress,
    disabled: props.disabled,
    ...props
  };

  return (
    <S.Container {...subProps}>
      {getChildren()}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getChildren() {

    if (props.isLoading) {
      return <ActivityIndicator size={'small'} />;
    }

    return props.children;
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  height: 44px;
  border-radius: 50px;
  align-items: center;
  justify-content: center;
  background: ${props => {
    if (props.isSecondary) return 'rgb(40, 83, 107)';
    if (props.isTertiary) return 'rgb(243, 233, 226)';
    if (props.isWhite) return 'rgb(255, 255, 255)';
    return 'rgb(6, 189, 182)';
  }};
`;
