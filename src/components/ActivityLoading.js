import React from 'react';
import styled from 'styled-components/native';


/**
 *
 *
 *
 */
export default function ActivityLoading() {

  return (
    <S.Container>
      <S.HeaderContainer>
        <S.Circle />
        <S.HeaderInner>
          <S.Line width={'45%'} />
          <S.Line width={'25%'} />
        </S.HeaderInner>
      </S.HeaderContainer>
      <S.InnerContainer>
        <S.Line width={'85%'} />
        <S.Line />
        <S.Line width={'50%'} />
      </S.InnerContainer>
    </S.Container>
  );
}

/**
 *
 *
 *
 */
export function Placeholders(props) {

  return (
    <React.Fragment>
      <ActivityLoading />
      <ActivityLoading />
      <ActivityLoading />
      <ActivityLoading />
      <ActivityLoading />
    </React.Fragment>
  );
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  height: 200px;
  background: ${p => p.theme.bg.primo};
  padding: 15px;
  border-radius: 4px;
  margin-bottom: 20px;
`;

S.HeaderContainer = styled.View`
  display: flex;
  flex-direction: row;
  margin-bottom: 25px;
`;

S.HeaderInner = styled.View`
  flex: 1;
`;

S.InnerContainer = styled.View`

`;

S.Circle = styled.View`
  width: 60px;
  height: 60px;
  border-radius: 40px;
  background: ${p => p.theme.bg.due};
  margin-right: 20px;
`;

S.Line = styled.View`
  height: 10px;
  background: ${p => p.theme.bg.due};
  width: ${p => p.width ?? '100%'};
  border-radius: 4px;
  margin-bottom: 20px;
`;
