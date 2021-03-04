import React from 'react';
import styled from 'styled-components/native';

import LogoImage from '../assets/images/allbright-a.png';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import Input from '../components/Input';


/**
 *
 *
 *
 */
export default function Welcome(props) {

  return (
    <S.Container>
      <S.InnerContainer source={LogoImage} />
      <S.SubContainer>
        <Button isWhite={true}>
          CONTINUE
        </Button>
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
  flex: 1;
  background-color: rgb(6, 189, 182);
`;

S.InnerContainer = styled.ImageBackground`
  flex: 1;
`;

S.SubContainer = styled.View`
  height: 130px;
`;
