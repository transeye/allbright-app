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

    if (props.name) {
      return (
        <T.C>{props.name}</T.C>
      );
    }

    if (React.isValidElement(props.children)) {
      return props.children;
    }

    if (props.isWhite || props.isTertiary) {
      return (
        <T.C color={'rgb(65, 65, 67)'}>
          {props.children}
        </T.C>
      );
    }

    return (
      <T.C>{props.children}</T.C>
    );
  }
}


/**
 *
 *
 *
 */
export function TinyButton(props) {

  const subProps = {
    onPress: props.onPress,
    ...props
  };

  return (
    <SS.Container {...subProps}>
      {getChildren()}
    </SS.Container>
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

    if (React.isValidElement(props.children)) {
      return props.children;
    }

    return (
      <T.C color={'rgb(0, 0, 0)'}>
        {props.children}
      </T.C>
    );
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  width: 100%;
  height: 45px;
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


/**
 *
 *
 *
 */
const SS = {};

SS.Container = styled.TouchableOpacity`
  border-radius: 24px;
  background: rgb(243, 233, 226);
  align-items: center;
  justify-content: center;
  padding: 10px 15px;
`;
