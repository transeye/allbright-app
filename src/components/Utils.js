import React from 'react';
import styled from 'styled-components/native';

import * as I from './Icons';


/**
 *
 *
 *
 */
export const Space = styled.View`
  ${p => p.height ? `height: ${p.height}px` : ''}
  ${p => p.width ? `width: ${p.width}px` : ''}
`;


export const Line = styled.View`
  height: ${p => p.height ?? 10}px;
  background: ${p => p.theme.bg.due};
  width: ${p => p.width ?? '100%'};
  border-radius: 3px;
`;


/**
 *
 *
 *
 */
export const Row = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  ${p => p.margin && `
    margin: 0px 10px;
  `}
`;


/**
 *
 *
 *
 */
export const Column = styled.View`
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  justify-content: center;
`;


/**
 *
 *
 *
 */
export const SpaceBetween = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;


/**
 *
 *
 *
 */
export function ThreeColumns(props) {

  return (
    <TC.Container>
      <TC.SubContainer content={'left'}>
        {props.children[0]}
      </TC.SubContainer>
      <TC.SubContainer content={'center'}>
        {props.children[1]}
      </TC.SubContainer>
      <TC.SubContainer content={'right'}>
        {props.children[2]}
      </TC.SubContainer>
    </TC.Container>
  );
}


/**
 *
 *
 *
 */
const TC = {};

TC.Container = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

TC.SubContainer = styled.View`
  flex: 1;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: ${p => {
    if (p.content === 'left') return 'flex-start';
    if (p.content === 'center') return 'center';
    if (p.content === 'right') return 'flex-end';
  }}
`;


/**
 *
 *
 *
 */
export function Box(props) {

  return (
    <B.Container>
      {props.isOpen && (
        <B.CloseWrapper onPress={props.onClose}>
          <I.Close />
        </B.CloseWrapper>
      )}
      {props.children}
    </B.Container>
  );
}


/**
 *
 *
 *
 */
const B = {};

B.Container = styled.View`
  position: relative;
  border-width: 1px;
  border-color: rgb(200, 200, 200);
  background: rgb(250, 125, 0);
  padding: 10px;
  border-radius: 20px;
  margin-bottom: 20px;
`;

B.CloseWrapper = styled.TouchableOpacity`
  z-index: 1;
  position: absolute;
  width: 35px;
  height: 35px;
  background: rgb(150, 150, 150);
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  border-radius: 20px;
  top: 5px;
  right: 5px;
`;
