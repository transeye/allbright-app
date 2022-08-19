import React from 'react';
import styled from 'styled-components/native';
import { Platform, TouchableWithoutFeedback } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { Modal } from 'react-native';

import * as I from './Icons';
import * as T from './Typography';
import SubMode from '../components/SubMode';

const NOTCH = DeviceInfo.hasNotch();

export function DropdownInput(props) {

  return (
    <S.TouchableWithoutFeedback onPress={() => {if(!props.disabled) props.setIsTypesOpen(true)}}>
      <S.InnerView>
        <T.CL opacity={props.disabled ? 0.5 : 1}>
          {props.hint ? props.hint : 'Please select from the following:'}
        </T.CL>
        <I.ShortArrow width={20} height={20} transform={[{rotate: '-90deg'}]} />
      </S.InnerView>
    </S.TouchableWithoutFeedback>
  )
}

export function DropdownSelect(props) {

  return (
    <>
      {props.isTypesOpen && (
      <React.Fragment>
          <Modal transparent={true} animationType={'slide'}>
            <S.SuperContainer>
              <S.CloseArea onPress={() => props.setIsTypesOpen(false)}>
                <S.Line />
              </S.CloseArea>
              <S.InnerTop>
                <T.B1>{props.title}</T.B1>
                <S.TouchClose onPress={() => props.setIsTypesOpen(false)}>
                  <I.Cross width={32} height={32} />
                </S.TouchClose>
              </S.InnerTop>
              <S.InnerContainer>
                  {props.types.map(getType)}
              </S.InnerContainer>
            </S.SuperContainer>
          </Modal>
      </React.Fragment>
      )}
    </>
  );


  function getType(elm) {

    const onPress = () => {
      props.setType(elm);
      props.setIsTypesOpen(false);
    };

    const subProps = {
      key: elm,
      onPress: onPress,
    };

    return (
      <S.TouchOption {...subProps}>
        <T.CMX>{elm}</T.CMX>
      </S.TouchOption>
    );
  }
}


const S = {};

//Input
S.TouchableWithoutFeedback = styled(TouchableWithoutFeedback)`
  position: absolute;
`;

S.InnerView = styled.View`
  margin: 10px 0px;
  height: 50px;
  background: ${p => p.theme.bg.card};
  border: 0.5px solid ${p => p.theme.bg.overlay};
  padding: 0px 15px;
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;


//Select
S.InnerTop = styled.View`
  align-items: center;
  background: ${p => p.theme.bg.card};
  border-bottom-width: 0.5px;
  border-color: ${p => p.theme.bg.overlay};
  border-top-left-radius: 15px;
  border-top-right-radius: 15px;
  display: flex;
  flex-direction: row;
  height: 65px;
  justify-content: space-between;
  padding: 0px 15px;
  `;

S.TouchOption = styled.TouchableOpacity`
  align-items: center;
  display: flex;
  flex-direction: row;
  height: 50px;
  padding: 0px 15px;
`;

S.TouchClose = styled.TouchableOpacity`
  align-items: center;
  /* background: ${p => p.theme.bg.overlay}; */
  border-radius: 20px;
  display: flex;
  flex-direction: row;
  height: 35px;
  justify-content: center;
  width: 35px;
`;

S.SuperContainer = styled.View`
  background: rgba(0, 0, 0, 0.5);
  flex: 1;
  height: 100%;
  padding-top: ${NOTCH ? 250 : 200}px;
  width: 100%;
`;
  
S.Close = styled(I.Close)`
  alignSelf: flex-end;
  margin-right: 25px;
`;

S.InnerContainer = styled.ScrollView`
  background: ${p => p.theme.bg.card};
  flex: 1;
  position: relative;
`;

S.Header = styled.View`
  display: flex;
  flex-direction: row;
  margin-bottom: 25px;
`;

S.CloseArea = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  margin-top: 25px;
`;

S.Line = styled.View`
  background: ${p => p.theme.bg.card};
  border-radius: 10px;
  height: 6px;
  margin-bottom: 8px;
  width: 60px;
`;