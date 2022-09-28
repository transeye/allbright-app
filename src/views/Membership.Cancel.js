import React from 'react';
import * as Sentry from '@sentry/react-native';
import styled from 'styled-components/native';
import { Keyboard } from 'react-native';
import * as Navi from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import axios from 'axios';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import * as f from '../utils/firebase';
import CANCELLATION_OPTIONS from '../utils/cancellationOptions';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';
import Select from '../components/Select';



const NOTCH = DeviceInfo.hasNotch();



export default function MembershipCancel(props) {

  const nav = Navi.useNavigation();
  const [ isSubmitting, setIsSubmitting ] = React.useState(false);
  const [ reason, setReason ] = React.useState('');
  const [ details, setDetails ] = React.useState('');

  if (props.route?.params?.membership?.isClub) return onClubCancel();

  return (
    <S.Container>
      <BasicHeader name={'Cancel Membership'} />
      <S.InnerContainer onPress={Keyboard.dismiss} activeOpacity={1}>
        <T.CM>
          We’re sorry to see you go. If you
          cancel your membership, you’ll be
          able to able to access AllBright
          basic functionality.
        </T.CM>
        <U.Space height={10} />
        <T.CM>
          If you’d like to return after that,
          you’ll be prompted to upgrade your
          membership when you sign in again.
        </T.CM>
        <U.Space height={10} />
        <Select value={reason} options={CANCELLATION_OPTIONS} onSelect={setReason} placeholder={'* Reason for cancelling (required)'} />
        <U.Space height={10} />
        <S.TextArea value={details} onChangeText={setDetails} />
      </S.InnerContainer>
      <S.SubContainer>
        <S.Button
          disabled={!reason || isSubmitting}
          isLoading={isSubmitting}
          name={'Cancel my membership'}
          onPress={onCancel}
          background="rgb(235, 87, 87)"
        />
      </S.SubContainer>
    </S.Container>
  );


  function onClubCancel() {

    return (
      <S.Container>
        <BasicHeader name={'Cancel Membership'} />
        <S.InnerContainer onPress={Keyboard.dismiss} activeOpacity={1}>
          <T.H4>Club Member</T.H4>
          <U.Space height={10} />
          <T.CM>
            Looks like you have a Club Membership, in order
            to cancel get in touch with our club team at:
          </T.CM>
          <U.Space height={20} />
          <T.CM weight={'bold'}>membership@allbright.co</T.CM>
        </S.InnerContainer>
      </S.Container>
    );
  }


  async function onCancel() {
    setIsSubmitting(true);

    try {
      const payload = { source: 'ios', details, reason, subscription: props.route?.params?.membership?.id};
      const URL_PATH = `${config.BASE_PATH}/api/user.cancel-membership`;
      const authToken = await f.getAccessToken();
      const headers = {Authorization: `Bearer ${authToken}`, 'Content-Type': 'application/json'};
      await fetch(URL_PATH, {method: 'POST', headers, body: JSON.stringify(payload)});

      await analytics().logEvent('User', {
        action: 'Click Submit',
        label: `Cancel subscription:  ${props.route?.params?.membership?.id}`,
      });

    } catch (err) {
      console.error(err);
      Sentry.captureException(err);
    }
    nav.navigate('Membership', { refresh: true });
    setIsSubmitting(false);

  }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.InnerContainer = styled.TouchableOpacity`
  flex: 1;
  padding: 15px 15px;
`;

S.TextArea = styled.TextInput.attrs(p => ({
  placeholderTextColor: p.theme.txt.placeholder,
  placeholder: 'Help us improve...',
  multiline: true,
}))`
  margin-top: 10px;
  min-height: 130px;
  border-width: 0.5px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.card};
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
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
`;

S.Button = styled(Button)`
`;
