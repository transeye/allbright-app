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
    const isActive = (elm.name === name);
    const num = elm.name.length;

    return (
      <S.InnerContainer num={num} isActive={isActive} onPress={onPress}>
        {isActive ? <T.H4>{elm.name}</T.H4> : <T.CL>{elm.name}</T.CL>}
      </S.InnerContainer>
    );

    /**
     *
     *
     *
     */
    function onPress() {
      props.navigation.navigate(elm.name);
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
    border-bottom-width: 1px;
    border-color: rgb(65, 65, 67);
  `}
`;
