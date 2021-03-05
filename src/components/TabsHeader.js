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
      <S.InnerContainer key={elm} num={num} onPress={onPress}>
        <S.InnerWrapper isActive={isActive}>
          {isActive ? <T.H4>{elm}</T.H4> : <T.CL>{elm}</T.CL>}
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
  background: rgb(255, 255, 255);
`;

S.InnerContainer = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  margin-right: 5px;
  width: ${props => props.num * 10}px;
  height: 25px;
`;

S.InnerWrapper = styled.View`
  display: flex;
  justify-content: center;
  align-items: center;
  position: relative;
  ${props => props.isActive && `
    border-bottom-width: 2px;
    border-color: rgb(65, 65, 67);
    margin-bottom: -2px;
  `}
`;
