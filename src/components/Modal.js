import React from 'react';
import styled from 'styled-components/native';
import { Modal } from 'react-native';
import DeviceInfo from 'react-native-device-info';

import Button from './Button';
import * as T from './Typography';
import * as I from './Icons';
import * as U from './Utils';

const NOTCH = DeviceInfo.hasNotch();

export default function ModalContainer(props) {

  return (
    <React.Fragment>
        <Modal transparent={true} animationType={'slide'}>
          <S.SuperContainer>
            <S.HeaderContainer backgroundColour={props.colour}>
              <S.Close onPress={props.onCancelClick}/>
              <S.Container>
                {props.isUpsell && <I.AllBrightPlus width={200} height={50}/>}
                <T.H2Rox>{props.titleRox}</T.H2Rox>
                <T.H2>{props.title}</T.H2>
              </S.Container>
            </S.HeaderContainer>
            <S.InnerContainer backgroundColour={props.colour}>
              {props.children}
              {props.confirmLabel ?
                <>
                  <Button
                    onPress={props.onConfirmClick}
                    disabled={props.buttonDisable}
                    isLoading={props.isLoading}
                  >
                    {props.confirmLabel}
                  </Button> 
                  <U.Space height={20} />
                </> : null
              }
              {props.cancelLabel ?
                <Button
                  onPress={props.onCancelClick}
                  isSecondary
                  isLoading={props.isLoading}
                >
                  {props.cancelLabel}
                </Button> : null
              }
            </S.InnerContainer>
          </S.SuperContainer>
        </Modal>
    </React.Fragment>
  );
}

const S = {};

S.SuperContainer = styled.View`
  flex: 1;
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.2);
`;

S.Close = styled(I.Close)`
  alignSelf: flex-end;
  margin-right: 25px;
`;

S.HeaderContainer = styled.View`
  margin-top: ${NOTCH ? 80 : 50}px;
  background: ${p => p.theme.bg.overlay};
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
  padding-top: 40px;
`;

S.InnerContainer = styled.ScrollView`
  flex: 1;
  position: relative;
  background: ${p => p.theme.bg.overlay};
  padding: 0px 15px;
`;

S.Container = styled.View`
  display: flex;
  flex-direction: column;
  align-items: center;
  padding-top: 10px;
  padding-bottom: 20px;
`;


S.Header = styled.View`
  display: flex;
  flex-direction: row;
  margin-bottom: 25px;
`;
