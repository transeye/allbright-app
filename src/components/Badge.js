import React from 'react';
import styled from 'styled-components/native';


/**
 *
 *
 *
 */
export default function Badge(props) {

  return (
    <S.Container>
      {props.children}
      <S.SubContainer>
        <S.T>2</S.T>
      </S.SubContainer>
    </S.Container>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  position: relative;
`;

S.SubContainer = styled.View`
  position: absolute;
  right: -5px;
  top: -5px;
  width: 20px;
  height: 20px;
  justify-content: center;
  align-items: center;
  border-radius: 10px;
  background: rgb(255, 30, 78);
  padding-left: 1px;
`;

S.T = styled.Text`
  font-size: 14px;
  color: rgb(255, 255, 255);
  font-weight: 600;
`;
