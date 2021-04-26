import React from 'react';
import styled from 'styled-components/native';
import RN, { Modal, TouchableWithoutFeedback } from 'react-native';

import * as T from './Typography';
import * as I from './Icons';
import SubMode from './SubMode';


/**
 *
 *
 *
 */
export default function Select(props) {

  const [ isOpen, setIsOpen ] = React.useState(false);

  return (
    <React.Fragment>
      {isOpen && (
        <Modal transparent={true}>
          <SubMode onClose={() => setIsOpen(false)}>
            <React.Fragment>
              <S.InnerTop>
                <T.B1>{props.title}</T.B1>
                <S.TouchClose onPress={() => setIsOpen(false)}>
                  <I.Cross size={32} />
                </S.TouchClose>
              </S.InnerTop>
              <S.ScrollView>
                {props.options?.map(getOption)}
              </S.ScrollView>
            </React.Fragment>
          </SubMode>
        </Modal>
      )}
      <TouchableWithoutFeedback>
        <S.Container onPress={() => setIsOpen(true)} style={props.style}>
          <TT.CXL opacity={props.isMulti ? 0.3 : props.value ? 1 : 0.3}>
            {props.isMulti ? props.placeholder : props.value ?? props.placeholder}
          </TT.CXL>
          <I.ShortArrow size={20} transform={[{rotate: '-90deg'}]} />
        </S.Container>
      </TouchableWithoutFeedback>
    </React.Fragment>
  );

  /**
   *
   *
   *
   */
  function getOption(elm) {

    const isActive = props.isMulti ? props.values.includes(elm) : props.value === elm;
    const onPress = props.isMulti ? onPressMulti : onPressSingle;

    const subProps = {
      key: elm,
      isActive,
      onPress,
    };

    return (
      <S.TouchOption {...subProps}>
        <T.CMX>{elm}</T.CMX>
      </S.TouchOption>
    );

    /**
     *
     *
     */
    function onPressMulti() {
      if (isActive) {
        props.onSelect(props.values.filter(e => e !== elm));
      } else {
        props.onSelect(props.values.concat(elm));
      }
    }

    /**
     *
     *
     */
    function onPressSingle() {

      props.onSelect(elm);
      setIsOpen(false);
    }
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.TouchableOpacity`
  margin-top: 10px;
  height: 50px;
  background: ${p => p.theme.bg.primo};
  border: ${p => p.hasError ? 1 : 0.5}px solid ${p => p.hasError ? 'rgb(235, 87, 87)' : p.theme.bg.due};
  padding: 0px 15px;
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

S.InnerTop = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 65px;
  padding: 0px 15px;
  border-bottom-width: 0.5px;
  border-color: ${p => p.theme.bg.due};
`;

S.ScrollView = styled.ScrollView`

`;

S.TouchOption = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 50px;
  padding: 0px 15px;
  ${p => p.isActive && `background: ${p.theme.bg.due};`}
`;

S.TouchClose = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  /* background: ${p => p.theme.bg.due}; */
  width: 35px;
  height: 35px;
  border-radius: 20px;
`;


/**
 *
 *
 *
 */
const TT = {};

TT.CXL = styled(T.CXL)`
  font-size: 16px;
`;
