import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { Platform, StyleSheet, Alert } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';
import * as R from 'ramda';
import dayjs from 'dayjs';

import config from '../../config';
import * as f from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';


/**
 *
 *
 *
 */
const REASONS_PROFILE = [
  'Fake account',
  'Fake name',
  'Pretending to be someone',
  'Posting inappropriate things',
  'Harassment or bullying',
  'Something else',
];


/**
 *
 *
 *
 */
const REASONS_FEED = [
  'Spam',
  'False information',
  'Violence',
  'Unauthorised sales',
  'Harassment',
  'Something else',
];


/**
 *
 *
 *
 */
const ALERT_MSG = [
  'Thank you for keeping the AllBright',
  'community safe. We received your',
  'report and will be in touch soon.',
].join('');


/**
 *
 *
 *
 */
const USER_KEYS = [
  'id',
  'name',
  'firstName',
  'lastName',
  'profileImageUrl',
  'imageSrc',
  'email',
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
export default function Report(props) {

  const params = props.route.params;
  const nav = Navi.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ currReasons, setCurrReasons ] = React.useState([]);
  const [ text, setText ] = React.useState('');
  const OPTS = params.type === 'feed' ? REASONS_FEED : REASONS_PROFILE;

  return (
    <S.Container>
      <BasicHeader name={'Report'} />
      <S.AvoidingContainer>
        <S.ScrollView>
          <T.H3>
            Thank you for keeping the
            AllBright community safe
          </T.H3>
          <U.Space height={20} />
          <S.OptionContainer>
            {OPTS.map(getOption)}
          </S.OptionContainer>
          <U.Space height={20} />
          <S.TextArea
            multiline={true}
            onChangeText={txt => setText(txt)}
            placeholder={'Add a note'}
            value={text}
          />
        </S.ScrollView>
        <S.SubContainer>
          <Button onPress={onSubmit}>
            SUBMIT
          </Button>
        </S.SubContainer>
      </S.AvoidingContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function onSubmit() {

    const payload = {
      id: u.getRandomStr(28),
      type: params.type,
      user: await getUserInfo(),
      reporter: R.pick(USER_KEYS, userState),
      reasons: currReasons,
      feed: params.feed?.id,
      text: text.trim(),
      createdAt: dayjs().unix(),
    };

    await f.create('reports', payload.id, payload);
    const opts = {text: 'OK', onPress: () => nav.goBack()};
    Alert.alert('Thank you!', ALERT_MSG, [opts]);
  }

  /**
   *
   *
   *
   */
  async function getUserInfo() {

    const maybeId = params.feed?.actor?.id ?? params?.profile?.id;
    const info = await f.get('users', maybeId);
    return R.pick(USER_KEYS, info);
  }

  /**
   *
   *
   *
   */
  function getOption(elm) {

    const onPress = () => {
      setCurrReasons(prev => {
        if (!prev.includes(elm)) return prev.concat(elm);
        return prev.filter(sub => sub !== elm);
      })
    };

    const isSelect = currReasons.includes(elm);
    const color = isSelect ? 'rgb(255, 255, 255)' : '';
    const subProps = { key: elm, onPress, isSelect };
    const txtProps = { color, weight: 'bold' };

    return (
      <S.Option {...subProps}>
        <T.CMX {...txtProps}>
          {elm}
        </T.CMX>
      </S.Option>
    );
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  shadow: { shadowOffset: { width: 0, height: 10 }, shadowOpacity: 1, shadowRadius: 10 },
});


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.InnerContainer = styled.View`
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  contentContainerStyle: [{
    paddingHorizontal: 15,
    paddingTop: 25,
  }]
}))`
  flex: 1;
`;

S.OptionContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: flex-start;
  flex-wrap: wrap;
  border-bottom-width: 2px;
  border-color: ${p => p.theme.bg.due};
  padding-bottom: 20px;
`;

S.Option = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 10px 15px;
  border-radius: 20px;
  margin: 10px 10px 0px 0px;
  border: 0.5px solid rgba(85, 85, 87, 0.3);
  background: ${p => p.theme.bg.primo};
  ${p => p.isSelect && `
    background: rgb(6, 189, 182);
    border: 0.5px solid rgba(6, 189, 182, 0.3);
  `}
`;

S.TextArea = styled.TextInput.attrs(p => ({
  placeholderTextColor: p.theme.isDark ? 'rgba(185, 185, 187, 0.5)' : 'rgba(65, 65, 67, 0.5)',
}))`
  font-size: 16px;
  min-height: 150px;
  border-width: 1px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 10px;
  margin-top: auto;
  color: ${p => p.theme.txt.primo};
`;

S.SubContainer = styled.View`
  margin-top: auto;
  padding-top: 15px;
  padding-horizontal: 15px;
  padding-bottom: ${NOTCH ? 35 : 15}px;
  background: ${p => p.theme.bg.primo};
`;

S.AvoidingContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: NOTCH ? -25 : 0,
  // behavior: Platform.OS === 'ios' ? 'padding' : 'height',
  contentContainerStyle: [{ flex: 1 }],
  behavior: 'position',
}))`
  flex: 1;
`;
