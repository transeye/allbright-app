import React from 'react';
import * as Recoil from 'recoil';
import * as Sentry from '@sentry/react-native';
import styled from 'styled-components/native';
import {Keyboard, Modal, Linking} from 'react-native';
import * as Navi from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import axios from 'axios';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import * as A from '../atoms';
import * as f from '../utils/firebase';
import * as I from '../components/Icons';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';
import Select from '../components/Select';
import {BasicHeader} from '../components/Header';
import CANCELLATION_OPTIONS from '../utils/cancellationOptions';

const NOTCH = DeviceInfo.hasNotch();

export default function DeleteAccount(props) {
  const nav = Navi.useNavigation();
  const [currUser, setCurrUser] = Recoil.useRecoilState(A.userState);

  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [reason, setReason] = React.useState('');
  const [details, setDetails] = React.useState('');
  const [confirmed, setConfirmed] = React.useState(false);
  const [error, setError] = React.useState('');
  const [showSuccess, setShowSuccess] = React.useState(false);
  const [membershipInfo, setMembershipInfo] = React.useState();

  React.useEffect(() => { onInit(); }, []);

  return (
    <S.Container>
      <BasicHeader name={'Delete Account'} />
      <S.InnerContainer onPress={Keyboard.dismiss} activeOpacity={1}>
        <T.CM>Are you sure you want to say goodbye to the Sisterhood? It won't be the same without you!</T.CM>
        <U.Space height={10} />
        <T.CM>
          We'd really appreciate you letting us know why you're leaving our ready-made community of like-minded women
          and curated content for your career goals ...
        </T.CM>
        <U.Space height={10} />
        <Select value={reason} options={CANCELLATION_OPTIONS} onSelect={setReason} placeholder={'* Reason for cancelling (required)'} />
        <U.Space height={10} />
        <S.TextArea value={details} onChangeText={setDetails} />

        {membershipInfo?.provider === 'stripe' && (
          <>
            <U.Space height={10} />
            <T.CM weight={'bold'}>
              Deleting your account will also cancel your current paid subscription. You will not be charged on your
              next scheduled payment date.
            </T.CM>
            <U.Space height={10} />
          </>
        )}

        {membershipInfo?.provider === 'ios' && (
          <>
            <U.Space height={10} />
            <T.CM weight={'bold'}>Deleting your account will NOT cancel your current paid subscription through Apple.</T.CM>
            <U.Space height={10} />
            <T.CM weight={'bold'}>
              For more information on how to cancel your subscription visit{' '}
              <T.Link onPress={() => Linking.openURL('https://support.apple.com/en-gb/HT202039')}>this link</T.Link>
            </T.CM>
            <U.Space height={10} />
          </>
        )}

        <S.TickContainer onPress={() => setConfirmed(!confirmed)}>
          <S.TickWrapper>{confirmed && <I.Tick />}</S.TickWrapper>
          <T.CS>
            I confirm that by deleting my AllBright account I will permanently lose access to my profile and contacts
            and that this can't be undone
          </T.CS>
        </S.TickContainer>
      </S.InnerContainer>
      <S.SubContainer>
        <S.Button
          disabled={!reason || !confirmed || isSubmitting}
          isLoading={isSubmitting}
          name={'Delete account'}
          onPress={onSubmit}
          background="rgb(235, 87, 87)"
        />
      </S.SubContainer>

      {error ? <Dialog content={error} onConfirmClick={() => nav.navigate('AccountDetails')} /> : null}
      {showSuccess ? (
        <Dialog
          title="Your account has been successfully deleted and you will now be signed out."
          onConfirmClick={onLogout}
          confirmButton="Sign out">
          We hope to welcome you back soon!
        </Dialog>
      ) : null}
    </S.Container>
  );


  async function onInit() {
    try {
      const headers = { authorization: `Bearer ${await f.getAccessToken()}`};
      const {data: membership} = await axios.get(`${config.BASE_PATH}/api/user.get-membership`, {headers});
      setMembershipInfo(membership);
    } catch (err) {
      console.error(err);
      setMembershipInfo({id: null, isClub: false});
      Sentry.captureException(err);
    }
  }

  async function onSubmit() {
    setIsSubmitting(true);

    try {
      const headers = {authorization: `Bearer ${await f.getAccessToken()}`};
      const body = {reason, details};
      await axios.post(`${config.BASE_PATH}/api/user.delete-account`, body, {headers});

      await analytics().logEvent('User', {
        action: 'Click Submit',
        label: `Delete account`,
      });

      setShowSuccess(true);
    } catch (err) {
      console.error(err);
      setError('There was a problem deleting your account, please contact us.');
      Sentry.captureException(err);
    }

    setIsSubmitting(false);
  }

  async function onLogout() {
    await AsyncStorage.clear();
    setCurrUser(undefined);
  }
}

function Dialog(props) {
  return (
    <Modal transparent animationType="fade">
      <S.ModalOverlay>
        <S.ModalContentContainer>
          {props.title ? (
            <S.ModalContent>
              <T.H4>{props.title}</T.H4>
            </S.ModalContent>
          ) : null}

          <S.ModalContent>
            <T.CXL>{props.content}</T.CXL>
          </S.ModalContent>

          <S.ModalButtonContainer>
            <Button onPress={props.onConfirmClick}>{props.confirmButton || 'OK'}</Button>
          </S.ModalButtonContainer>
        </S.ModalContentContainer>
      </S.ModalOverlay>
    </Modal>
  );
}

const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.InnerContainer = styled.TouchableOpacity`
  flex: 1;
  padding: 15px 15px;
`;

S.TextArea = styled.TextInput.attrs((p) => ({
  multiline: true,
}))`
  margin-top: 10px;
  min-height: 130px;
  border-width: 0.5px;
  color: ${(p) => p.theme.txt.primo};
  background: ${(p) => p.theme.bg.card};
  border-color: ${(p) => p.theme.bg.card};
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 10px;
  font-size: 16px;
`;

S.SubContainer = styled.View`
  display: flex;
  justify-content: flex-start;
  align-items: center;
  margin-top: auto;
  width: 100%;
  height: ${NOTCH ? 100 : 80}px;
  padding: 10px 15px;
  border-top-width: 1px;
  background: ${(p) => p.theme.bg.card};
  border-color: ${(p) => p.theme.bg.overlay};
`;

S.Button = styled(Button)`
`;

S.TickContainer = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 10px 0px;
`;

S.TickWrapper = styled.View`
  width: 20px;
  height: 20px;
  border-radius: 2px;
  background: ${(p) => p.theme.bg.card};
  border: 0.5px solid ${(p) => p.theme.bg.overlay};
  margin-right: 10px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.ModalOverlay = styled.View`
  width: 100%;
  height: 100%;
  background: rgba(0, 0, 0, 0.2);
  display: flex;
  justify-content: center;
  align-items: center;
`;

S.ModalContentContainer = styled.View`
  background: ${(p) => p.theme.bg.card};
  padding: 40px;
`;

S.ModalContent = styled.View`
  margin: 10px 0;
`;

S.ModalButtonContainer = styled.View`
  margin-top: 30px;
`;
