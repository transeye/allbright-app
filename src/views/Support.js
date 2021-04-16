import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Platform, TouchableWithoutFeedback } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';

import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import SubMode from '../components/SubMode';
import * as Atoms from '../atoms';
import Button from '../components/Button';


/**
 *
 *
 *
 */
const TYPES = [
  'Club membership inquiry',
  'Digital membership inquiry',
  'Events',
  'Technical support',
  'Mayfair reservations',
  'Diversity & Inclusion',
  'London memberships',
  'London events & Private hire',
  'Academy',
  'Press',
  'Other',
];


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();


/**
 *
 *
 *
 */
export default function Support(props) {

  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isTypeOpen, setIsTypeOpen ] = React.useState(false);
  const [ reqType, setReqType ] = React.useState();
  const [ text, setText ] = React.useState();

  return (
    <S.Container>
      {isTypeOpen && (
        <SubMode onClose={() => setIsTypeOpen(false)}>
          <React.Fragment>
            <SM.InnerTop>
              <T.B1>Request</T.B1>
              <SM.TouchClose onPress={() => setIsTypeOpen(false)}>
                <I.Cross width={32} height={32} />
              </SM.TouchClose>
            </SM.InnerTop>
            <SM.ScrollView>
              {TYPES.map(getType)}
            </SM.ScrollView>
          </React.Fragment>
        </SubMode>
      )}
      <BasicHeader {...props} name={'Support'} />
        <S.AvoidingContainer>
          <S.ScrollView>
            <T.CM>
              Habing trouble? Send us a message and
              we’ll aim to get back to you within 24
              hours. Otherwise, try visiting our
              FAQs for a quick answer.
            </T.CM>
            <TouchableWithoutFeedback onPress={() => setIsTypeOpen(true)}>
              <S.InnerView>
                <T.CL opacity={reqType ? 1 : 0.5}>
                  Request type
                </T.CL>
                <I.ShortArrow width={20} height={20} transform={[{rotate: '-90deg'}]} />
              </S.InnerView>
            </TouchableWithoutFeedback>
            <S.TextArea
              multiline={true}
              onChangeText={txt => setText(txt)}
              placeholder={'Enter your message'}
              value={text}
            />
          </S.ScrollView>
        </S.AvoidingContainer>
      <S.BottomContainer>
        <Button name={'SUBMIT REQUEST'} />
      </S.BottomContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getType(elm) {

    const onPress = () => {
      setReqType(elm);
      setIsTypeOpen(false);
    };

    const subProps = {
      key: elm,
      onPress: onPress,
    };

    return (
      <SM.TouchOption {...subProps}>
        <T.CMX>{elm}</T.CMX>
      </SM.TouchOption>
    );
  }

  /**
   *
   *
   *
   */
  function onPressAction() {

    if (!userState.isPaid) return nav.navigate('Subscribe');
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
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  contentContainerStyle: [{
    paddingHorizontal: 15,
    paddingVertical: 10,
  }]
}))`
  flex: 1;
  margin-top: 10px;
`;

S.AvoidingContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: NOTCH ? -25 : 0,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
  contentContainerStyle: [{ flex: 1 }],
}))`
  flex: 1;
  position: relative;
`;

S.InnerView = styled.View`
  margin: 10px 0px;
  height: 50px;
  background: ${p => p.theme.bg.primo};
  border: 0.5px solid ${p => p.theme.bg.due};
  padding: 0px 15px;
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

S.TextArea = styled.TextInput.attrs(p => ({
  placeholderTextColor: p.theme.isDark ? 'rgba(185, 185, 187, 0.5)' : 'rgba(65, 65, 67, 0.5)',
}))`
  margin-top: 10px;
  min-height: 110px;
  border-width: 0.5px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 10px;
  font-size: 16px;
  font-family: 'HK Grotesk';
  color: ${p => p.theme.txt.primo};
`;

S.BottomContainer = styled.View`
  margin-top: auto;
  padding: 10px 15px;
  height: ${NOTCH ? 100 : 70}px;
  background: ${p => p.theme.bg.primo};
`;


/**
 *
 *
 *
 */
const SM = {};

SM.Container = styled.View`

`;

SM.TouchUpper = styled.TouchableOpacity`
  flex: 1;
  background: transparent;
`;

SM.InnerTop = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 65px;
  padding: 0px 15px;
  border-bottom-width: 0.5px;
  border-color: ${p => p.theme.bg.due};
`;

S.KeyboardAvoidingView = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: 20,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

SM.ScrollView = styled.ScrollView`

`;

SM.TouchOption = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  height: 50px;
  padding: 0px 15px;
`;

SM.TouchClose = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  /* background: ${p => p.theme.bg.due}; */
  width: 35px;
  height: 35px;
  border-radius: 20px;
`;
