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
  // console.log(`TabsHeader:props`, props);
  const name = props.scene.route.name;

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

    const name = props.scene.route.name;
    const isActive = (elm === name);
    const num = elm.length;

    return (
      <S.InnerContainer key={elm} num={num} isActive={isActive} onPress={onPress}>
        {isActive ? <T.H4>{elm}</T.H4> : <T.CL>{elm}</T.CL>}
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
  background: rgb(255, 255, 255);
`;

S.InnerContainer = styled.TouchableOpacity`
  display: flex;
  justify-content: center;
  align-items: center;
  margin-right: 5px;
  /* background: red; */
  width: ${props => props.num * 12}px;
  height: 25px;
  ${props => props.isActive && `
    border-bottom-width: 2px;
    border-color: rgb(65, 65, 67);
  `}
`;
