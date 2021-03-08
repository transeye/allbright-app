/**
 *
 *
 *
 *
 */
import React from 'react';
import styled from 'styled-components/native';


/**
 *
 *
 *
 */
export const Space = styled.View`
  ${p => p.height ? `height: ${p.height}px` : ''}
  ${p => p.width ? `width: ${p.width}px` : ''}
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
