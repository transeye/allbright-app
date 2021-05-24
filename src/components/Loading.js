import React from 'react';
import { Modal, ActivityIndicator } from 'react-native';
import styled from 'styled-components/native';


/**
 *
 *
 *
 */
export default function Loading(props) {

  return (
    <Modal style={{flex: 1}} animationType={false} transparent={true}>
      <S.Container>
        <ActivityIndicator size={'large'} />
      </S.Container>
    </Modal>
  )
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: rgb(180, 180, 180);
  opacity: 0.5;
`;
