import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { Keyboard } from 'react-native';
import * as Navi from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import * as R from 'ramda';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';



const NOTCH = DeviceInfo.hasNotch();



export default function MembershipCancel(props) {

  const nav = Navi.useNavigation();
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const [ currPayInfo, setCurrPayInfo ] = React.useState();
  const [ reasonText, setReasonText ] = React.useState();
  React.useEffect(() => { onInit(); }, []);
  const subProps = { setReasonText, reasonText };
  if (userState.isClub) return onClubCancel();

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
        <S.TextArea {...subProps} />
      </S.InnerContainer>
      <S.SubContainer>
        <S.Button
          disabled={isLoading}
          isLoading={isLoading}
          name={'CANCEL MY MEMBERSHIP'}
          onPress={onCancel}
        />
      </S.SubContainer>
    </S.Container>
  );


  function onClubCancel() {

    return (
      <S.Container>
        <BasicHeader name={'Cancel Membership'} />
        <S.InnerContainer onPress={Keyboard.dismiss} activeOpacity={1}>
          <T.B1>Club Member</T.B1>
          <U.Space height={10} />
          <T.CM>
            Looks like you have a Club Membership, in order
            to cancel get in touch with our club team at:
          </T.CM>
          <U.Space height={20} />
          <T.CMB>
            membership@allbright.co
          </T.CMB>
        </S.InnerContainer>
      </S.Container>
    );
  }


  async function onInit() {

    const stripeId = userState?.stripeCustomerId;
    const URL_PATH = `${config.BASE_PATH}/api/stripe/subscription?stripe_id=${stripeId}&status=all`;
    const { data:currentSubs } = await (await fetch(URL_PATH)).json();
    currentSubs.filter((s) => s.status === 'active' || s.status === 'trialing');
    return setCurrPayInfo(currentSubs);
  }


  async function onCancel() {
    const subscriptions = currPayInfo.map(elm => elm.id);
    if (R.isEmpty(subscriptions)) return;

    setIsLoading(true);
    const payload = { reason: reasonText };
    const URL_PATH = `${config.BASE_PATH}/api/user.cancel-membership`;
    const authToken = await f.getAccessToken();
    const headers = { 'Authorization': `Bearer ${authToken}`, 'Content-Type': 'application/json'  };
    await fetch(URL_PATH, {method: 'POST', headers, body: JSON.stringify(payload)});

    await analytics().logEvent('User', {
      action: 'Click Submit',
      label: 'Cancel subscription: ' + subscriptions,
    });

    setIsLoading(false);
    return nav.goBack();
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
  placeholderTextColor: p.theme.isDark ? 'rgba(185, 185, 187, 0.5)' : 'rgba(65, 65, 67, 0.5)',
  placeholder: 'Help us improve...',
  multiline: true,
}))`
  margin-top: 10px;
  min-height: 130px;
  border-width: 0.5px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.primo};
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
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
`;

S.Button = styled(Button)`
  background: rgb(235, 87, 87);
`;
