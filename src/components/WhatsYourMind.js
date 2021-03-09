import React from 'react';
import styled from 'styled-components/native';
import { StyleSheet } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import * as U from './Utils';
import * as T from './Typography';
import * as Icons from  './Icons';
import ImageInitials from './ImageInitials';
import * as AuthContext from './AuthContext';
import CreatePost from './CreatePost';


/**
 *
 *
 *
 *
 *
 */
export default function WhatsYourMind(props) {

  const auth = React.useContext(AuthContext.Context);
  const [ isOpen, setIsOpen ] = React.useState();

  return (
    <S.Container onPress={onOpenPost}>
      {isOpen && <CreatePost onClose={() => setIsOpen(false)} />}
      <ImageInitials size={'mid'} {...auth.info.USER} />
      <U.Space width={10} />
      <T.CL>What's on your mind?</T.CL>
      <S.IconWrapper>
        <Icons.Plus color={'rgb(6, 189, 182)'} />
      </S.IconWrapper>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onOpenPost() {
    setIsOpen(true);
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 60px;
  width: 100%;
  padding: 10px 10px;
  background: rgb(255, 255, 255);
  margin: 10px 0px;
  border-color: rgb(242, 231, 223);
  border-top-width: 0.5px;
  border-bottom-width: 0.5px;
`;

S.IconWrapper = styled.View`
  margin-left: auto;
`;
