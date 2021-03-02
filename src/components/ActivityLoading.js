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
        <S.Line width={'95%'} />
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
  height: 250px;
  background: rgb(255, 255, 255);
  border: 1px solid rgb(242, 231, 223);
  padding: 40px;
  border-radius: 4px;
  margin-top: 20px;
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
  width: 80px;
  height: 80px;
  border-radius: 40px;
  background: rgb(243, 233, 226);
  margin-right: 20px;
`;

S.Line = styled.View`
  height: 10px;
  background: rgb(243, 233, 226);
  width: ${p => p.width ?? '100%'};
  border-radius: 4px;
  margin-bottom: 20px;
  :last-child { margin-bottom: 0px; }
`;
