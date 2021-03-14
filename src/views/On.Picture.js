import React from 'react';
import styled from 'styled-components/native';

import LogoImage from '../assets/images/allbright-a.png';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import Input from '../components/Input';
import * as AuthContext from '../components/AuthContext';


/**
 *
 *
 *
 */
export default function OnPicture(props) {

  const auth = React.useContext(AuthContext.Context);

  return (
    <S.Container>
      <S.InnerContainer source={LogoImage}>
        <T.H1>OnPicture</T.H1>
      </S.InnerContainer>
      <S.SubContainer>
        <Button onPress={onContinue} isWhite={true}>
          CONTINUE
        </Button>
      </S.SubContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onContinue() {
    auth.onRegister();
  }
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
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.SubContainer = styled.View`
  height: 130px;
  padding: 0px 15px;
`;
