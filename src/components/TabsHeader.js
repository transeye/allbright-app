import React from 'react';
import styled from 'styled-components/native';
import { getFocusedRouteNameFromRoute } from '@react-navigation/native';

import * as T from './Typography';

/**
 *
 *
 *
 */
export default function TabsHeader(props) {

  return (
    <S.Container>
      {props.tabs.map(getTab)}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getTab(elm) {

    const num = elm.length;
    const name = props.tabs[props.state.index];
    const isActive = (elm === name);
    const isLabs = (elm === 'Labs');
    const subProps = { key: elm, num, onPress, isLabs };

    return (
      <S.InnerContainer {...subProps}>
        <S.InnerWrapper isActive={isActive}>
          {isActive ? <T.H4>{elm}</T.H4> : <T.CL>{elm}</T.CL>}
          {isActive && <S.Line />}
        </S.InnerWrapper>
      </S.InnerContainer>
    );

    /**
     *
     *
     *
     */
    function onPress() {
      props.navigation.navigate(elm);
    }
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 10px 15px;
  background: ${p => p.theme.bg.primo};
`;

S.InnerContainer = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  margin-right: 10px;
  height: 25px;
  ${props => props.isLabs && `
    margin-left: auto;
    margin-right: 5px;
  `}
`;

S.InnerWrapper = styled.View`
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
`;


S.Line = styled.View`
  position: absolute;
  bottom: -2px;
  width: 100%;
  height: 2px;
  background: ${p => p.theme.bg.primo};
`;
