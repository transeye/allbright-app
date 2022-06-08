import React from "react";
import styled from "styled-components";

export default function ProgressBar(props) {

  return (
    <S.Container>
      <S.OuterBar width={props.width} complete={props.complete}>
        <S.InnerBar progress={props.progress} complete={props.complete}/>
      </S.OuterBar>
    </S.Container>
  );
}

const S = {};

S.Container = styled.View`
  width: ${p => p.width || '100%'};
  padding: 20px 20px 10px;
`

S.OuterBar = styled.View`
  width: 100%;
  height: 18px;
  background-color: #F2E7DF;
  border-radius: 50px;
  overflow: hidden;
  ${p => p.complete && `
    opacity: 0;
`}
`

S.InnerBar = styled.View`
  width: ${p => p.progress || '8'}%;
  height: 100%;
  background-color: #00605C;
  border-radius: 50px;
  ${p => p.complete && `
    opacity: 0;
  `}
`
