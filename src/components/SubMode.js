import React from 'react';
import styled from 'styled-components/native';


/**
 *
 *
 *
 */
export default function SubMode(props) {

  return (
    <S.Container>
      <S.CloseArea onPress={props.onClose}>
        <S.Line />
      </S.CloseArea>
      <S.InnerContainer flex={props.flex}>
        {props.children}
      </S.InnerContainer>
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
  position: absolute;
  width: 100%;
  height: 100%;
  z-index: 2;
  background: rgba(0, 0, 0, 0.5);
`;

S.CloseArea = styled.TouchableOpacity`
  flex: 20;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-end;
`;

S.InnerContainer = styled.View`
  position: relative;
  flex: ${p => p.flex ?? 30};
  background: ${p => p.theme.bg.primo};
  border-top-right-radius: 15px;
  border-top-left-radius: 15px;
`;

S.Line = styled.View`
  width: 60px;
  height: 6px;
  border-radius: 10px;
  background: ${p => p.theme.bg.primo};
  margin-bottom: 8px;
`;
