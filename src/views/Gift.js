import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import axios from 'axios';
import { StatusBar, Platform, Keyboard, Dimensions, StyleSheet } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';
import FastImage from 'react-native-fast-image';

import config from '../../config';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as U from '../components/Utils';
import * as theme from '../components/Theme';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';
import Modal from '../components/Modal';
import GiftImage from '../assets/images/allbright-gift.png';
import CourseImage from '../assets/images/digital-home-box-4.png';
import MMImage from '../assets/images/MM_modal.png';
import EventImage from '../assets/images/events-modal.png';

const NOTCH = DeviceInfo.hasNotch();

export default function Gift(props) {
  const nav = Navi.useNavigation();
  const [userState, setUserState] = Recoil.useRecoilState(A.userState);
  const [voucherCode, setVoucherCode] = React.useState('');
  const [error, setError] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [showModal, setShowModal] = React.useState(false);
  const [successModal, setSuccessModal] = React.useState(false);

  return (
    <S.SuperContainer>
      <StatusBar animated={true} hidden={false} />
      <S.Container onPress={Keyboard.dismiss} activeOpacity={1}>
        <BasicHeader {...props} name={'Claim a Gift Membership'} />
        <S.InnerContainer>
          <S.Row>
            <FastImage source={GiftImage} style={SS.img} />
          </S.Row>
          <U.Space height={10} />
          <T.H4 weight={'bold'}>Claim Gift Membership</T.H4>
          <U.Space height={10} />
          <T.CXL>If you have been gifted a membership,
            you can claim it here. You will not be charged
            for AllBright Plus membership for 12 months from
            the date you claim your gift.</T.CXL>
        </S.InnerContainer>
        <S.SubContainer>
          <Button
            name={'Claim'}
            onPress={() => setShowModal(true)}
          />
        </S.SubContainer>
      </S.Container>

      {showModal ?
        <Modal
          title = "Claim your Year of AllBright Plus"
          confirmLabel = 'Register gift'
          buttonDisable={!voucherCode || loading}
          isLoading={loading}
          onConfirmClick={() => claimMembership()}
          onCancelClick={() => setShowModal(false)}
        >
          <T.CMX>You’ve been gifted a membership to AllBright Plus!
        Enjoy one full year of courses, events and networking.</T.CMX>

          <U.Space height={30} />
          <T.CXS opacity={0.5} >Email</T.CXS>
          <S.ReadOnly>{userState.email}</S.ReadOnly>
          <U.Space height={20} />

          <T.CXS opacity={0.5}>Voucher Code</T.CXS>
          <S.Input value={voucherCode} onChangeText={setVoucherCode} placeholder={'Voucher Code*'} />
          <U.Space height={30} />
          <T.CS>Note: if you are an existing AllBright Plus member,
            your gifted subscription will begin at the end of your
            current payment period, and be vaid for 12 months from
            that date.</T.CS>
          <U.Space height={20} />
          <T.CM colour={theme.colours.errorRed}>{error}</T.CM>
          <U.Space height={10} />
        </Modal> : null
      }

      {successModal ?
        <Modal
          isUpsell
          titleRox = {`You're all set!`}
          colour={theme.dark.bg.overlay}
          onCancelClick={() => setSuccessModal(false)}
        >
        <S.Scroll>
          <S.ModalContainer>
            <I.TickRound size={50} color={theme.colours.plusLime} tickColour={theme.colours.charcoal}/>
            <U.Space height={10} />
            <T.CXL weight={'bold'}>Gift activation successful!</T.CXL>
            <T.CL textAlign={'center'}>You have claimed your gift of one year of AllBright Plus.</T.CL>
            <U.Space height={10} />
            <T.CM>Enjoy the following benefits, plus many more!</T.CM>

            <U.Space height={20} />
            <S.Row>
              <FastImage source={CourseImage} style={{width: 100, height: 75}} objectFit="cover" objectPosition="top"/>
              <S.Button onPress={() => clickButton({view: 'Academy'})} background={theme.colours.plusLime} >Take a course</S.Button>
            </S.Row>
            <U.Space height={10} />
            <S.Row>
              <FastImage source={MMImage} style={{width: 100, height: 75}} />
              <S.Button onPress={() => clickButton({view: 'Connect', params: { screen: 'Mentor matching'}})} background={theme.colours.plusLime} >Find a mentor</S.Button>
            </S.Row>
            <U.Space height={10} />
            <S.Row>
              <FastImage source={EventImage} style={{width: 100, height: 75}} />
              <S.Button onPress={() => clickButton({view: 'Events'})} background={theme.colours.plusLime} >Attend an event</S.Button>
            </S.Row>

            <U.Space height={20} /> 
            <T.Link fontStyle={'italic'} onPress={() => clickButton({view: 'Feed'})}>Continue to home page</T.Link>

          </S.ModalContainer>
        </S.Scroll>
        </Modal> : null
      }
    </S.SuperContainer>
  );

  async function claimMembership() {
    setLoading(true);
    setError('');
    const body = {voucherCode};
    const headers = { authorization: `Bearer ${await f.getAccessToken()}`};
    const {data} = await axios.post(`${config.BASE_PATH}/api/voucher.apply`, body, {headers});
    if (data.error) setError(data.error);
    if (data?.status === 200) {
      const nextState = await f.patch('users', userState.id, {isPaid: true});
      setUserState(nextState);
      setShowModal(false);
      setSuccessModal(true);
    }
    setLoading(false);
  }

  function clickButton(screenInfo){
    nav.navigate(screenInfo.view, screenInfo.params);
    setSuccessModal(false);
  }
}

const SS = StyleSheet.create({
  img: { width: (Dimensions.get('window').width), height: (Dimensions.get('window').width) },
});

const S = {};

S.SuperContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: NOTCH ? -30 : -10,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

S.Row = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: space-evenly;
  margin-bottom: 20px;
`;

S.Button = styled(Button)`
  width: 150px;
  margin: 15px;
`;

S.Container = styled.TouchableOpacity`
  flex: 1;
`;

S.InnerContainer = styled.View`
  position: relative;
  flex: 1;
  padding: 0px 10px;
  margin: 0 25px 0;
`;

S.SubContainer = styled.View`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  width: 100%;
  height: ${NOTCH ? 100 : 80}px;
  padding: 10px 15px;
  border-top-width: 1px;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
`;

S.ModalContainer = styled.View`
  display: flex;
  align-items: center;
  width: 100%;
`;

S.ReadOnly = styled(T.CL)`
  padding: 10px;
  opacity: 1;
`;

S.Input = styled.TextInput`
  height: 50px;
  font-family: 'HK Grotesk';
  margin-top: 10px;
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border: 0.5px solid ${p => p.theme.bg.overlay};
  border-radius: 4px;
  padding-left: 15px;
`;


S.Scroll = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`
  flex: 1;
`;