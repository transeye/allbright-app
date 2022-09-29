import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { Platform, TouchableWithoutFeedback } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import {RN, Linking} from 'react-native';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import * as f from '../utils/firebase';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import { BasicHeader } from '../components/Header';
import SubMode from '../components/SubMode';
import * as Atoms from '../atoms';
import Button from '../components/Button';

const LINK_FAQ = `${config.BASE_PATH}/FAQs`;

const types = [
  'Academy, Learning & Development Programmes',
  'Club Membership',
  'Corporate Club Memberships',
  'Digital Membership',
  'AllBright Events',
  'Private Hire Events',
  'Mayfair Club Reception',
  'Commercial Partnerships',
  'Press',
  'NFT',
  'Mentorship',
  'Report User',
  'Other',
];



const NOTCH = DeviceInfo.hasNotch();



export default function Support(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const nav = Navi.useNavigation();
  const [ isTypeOpen, setIsTypeOpen ] = React.useState(false);
  const [ reqType, setReqType ] = React.useState();
  const [ message, setMessage ] = React.useState();

  return (
    <S.Container>
      {isTypeOpen && (
        <SubMode onClose={() => setIsTypeOpen(false)}>
          <React.Fragment>
            <SM.InnerTop>
              <T.H4>Request</T.H4>
              <SM.TouchClose onPress={() => setIsTypeOpen(false)}>
                <I.Cross width={32} height={32} />
              </SM.TouchClose>
            </SM.InnerTop>
            <SM.ScrollView>
              {types.map(getType)}
            </SM.ScrollView>
          </React.Fragment>
        </SubMode>
      )}
      <BasicHeader {...props} name={'Contact Us'} />
        <S.AvoidingContainer>
          <S.ScrollView>
            <T.CM>
              If you are having trouble, send us a message and
              we’ll get back to you as soon as we can. Otherwise, try visiting
              our <TT.Link onPress={() => RN.Linking.openURL(LINK_FAQ)}>FAQs</TT.Link> for a quick answer.
            </T.CM>
            <TouchableWithoutFeedback onPress={() => setIsTypeOpen(true)}>
              <S.InnerView>
                <T.CL opacity={reqType ? 1 : 0.5}>
                  {reqType ? reqType : 'Request type'}
                </T.CL>
                <I.ShortArrow width={20} height={20} transform={[{rotate: '-90deg'}]} />
              </S.InnerView>
            </TouchableWithoutFeedback>
            <S.TextArea
              multiline={true}
              onChangeText={txt => setMessage(txt)}
              placeholder={'Enter your message'}
              value={message}
            />
          </S.ScrollView>
        </S.AvoidingContainer>
      <S.BottomContainer>
        <Button
          onPress={onPressAction}
          name={'Submit request'}
        />
      </S.BottomContainer>
    </S.Container>
  );


  function getType(elm) {

    const onPress = () => {
      if (elm === 'Private Hire Events') Linking.openURL('https://allbright.tripleseat.com/party_request/24934');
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


  async function onPressAction() {

    const authToken = await f.getAccessToken();
    const headers = { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'application/json'  };
    
    const body = JSON.stringify({ email: userState.email, phone: userState.phone, name: userState.name, type: reqType, message, source: 'iOS' });
    const opts = { method: 'POST', headers, body };
    
    try {
      const res = await fetch(`${config.BASE_PATH}/api/user.contact-allbright`, opts);
      if (!res.ok) throw new Error(res)
      setReqType();
      setMessage();

      await analytics().logEvent('User', {
        action: 'Click Submit',
        label: 'Contact Form: ' + reqType,
      });

      nav.push('Settings');
    } catch (err) {
      Sentry.captureException(err);
    }
  }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(() => ({
  contentContainerStyle: [{
    paddingHorizontal: 15,
    paddingVertical: 10,
  }],
}))`
  flex: 1;
  margin-top: 10px;
`;

S.AvoidingContainer = styled.KeyboardAvoidingView.attrs(() => ({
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
  background: ${p => p.theme.bg.card};
  border: 0.5px solid ${p => p.theme.bg.overlay};
  padding: 0px 15px;
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

S.TextArea = styled.TextInput.attrs(p => ({
  placeholderTextColor: p.theme.txt.placeholder,
}))`
  margin-top: 10px;
  min-height: 110px;
  border-width: 0.5px;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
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
  background: ${p => p.theme.bg.card};
`;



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
  border-color: ${p => p.theme.bg.overlay};
`;

S.KeyboardAvoidingView = styled.KeyboardAvoidingView.attrs(() => ({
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
  /* background: ${p => p.theme.bg.overlay}; */
  width: 35px;
  height: 35px;
  border-radius: 20px;
`;


const TT = {};

TT.Link = styled(T.Link)`
font-size: 16px
`;