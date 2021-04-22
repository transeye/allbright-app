import React from 'react';
import styled from 'styled-components/native';
import { ActivityIndicator, useColorScheme } from 'react-native';
import * as R from 'ramda';
import * as T from './Typography';


/**
 *
 *
 *
 */
export default function Button(props) {

  const currScheme = useColorScheme();
  const isDark = (currScheme === 'dark');

  return (
    <S.Container {...props}>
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
      return <S.ActivityIndicator />;
    }

    const arrayChildren = React.Children.toArray(props.children);
    if (!R.isEmpty(arrayChildren) && R.all(React.isValidElement, arrayChildren)) {
      return props.children;
    }

    if (props.isWhite || props.isTertiary) {
      return (
        <TT.C>{props.name || props.children}</TT.C>
      );
    }

    return (
      <TT.C color={'rgb(255, 255, 255)'}>
        {props.name || props.children}
      </TT.C>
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
      return <S.ActivityIndicator />;
    }

    if (React.isValidElement(props.children)) {
      return props.children;
    }

    return (
      <TT.C>
        {props.name || props.children}
      </TT.C>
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
  flex-direction: row;
  align-items: center;
  justify-content: center;
  opacity: ${props => props.isDisable ? 0.4 : 1};
  background: ${props => {
    if (props.background) return props.background;
    if (props.isSecondary) return 'rgb(40, 83, 107)';
    if (props.isTertiary) return props.theme.bg.due;
    if (props.isWhite) return props.theme.bg.primo;
    return 'rgb(6, 189, 182)';
  }};
`;

S.ActivityIndicator = styled.ActivityIndicator.attrs(p => ({
  size: 'small',
  color: p.theme.bg.primo,
}))`

`;


/**
 *
 *
 *
 */
const TT = {};

TT.C = styled(T.C)`
  line-height: 18px;
`;


/**
 *
 *
 *
 */
const SS = {};

SS.Container = styled.TouchableOpacity`
  border-radius: 24px;
  background: ${p => p.theme.bg.due};
  align-items: center;
  justify-content: center;
  padding: 10px 15px;
`;
