import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { Platform, Keyboard } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as R from 'ramda';

import * as s from '../utils/stream';
import * as Atoms from '../atoms';
import * as T from '../components/Typography';
import { TinyButton } from '../components/Button';
import { BasicHeader } from '../components/Header';
import Activity from '../components/Activity';
import ActivityLoading from '../components/ActivityLoading';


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
 *
 */
export default function ActivityPage(props) {

  const params = props.route.params;
  const [ store, setStore ] = React.useState(params);
  const [ textValue, setText ] = React.useState();
  React.useEffect(() => { onMountUpdate(); }, []);

  return (
    <S.SuperContainer>
      <BasicHeader {...props} name={'Post'} />
      <S.ScrollView>
        {getInnerContent()}
      </S.ScrollView>
      <S.TextAreaContainer>
        <S.TextArea
          onChangeText={setText}
          value={textValue}
        />
        <S.PostWrapper>
          <TinyButton
            name={'POST'}
            onPress={onPost}
            width={55}
          />
        </S.PostWrapper>
      </S.TextAreaContainer>
    </S.SuperContainer>
  );

  /**
   *
   *
   *
   */
  function getInnerContent() {

    const { id, ...info } = store;
    if (R.isEmpty(info)) return <ActivityLoading />;
    const subProps = { ...store, noLink: true, isShort: false };
    return <Activity {...subProps} />;
  }

  /**
   *
   *
   *
   */
  async function onMountUpdate(isForce) {

    const { id, ...info } = store;
    if (!R.isEmpty(info) && !isForce) return;

    const reactions = {
      own: true,
      counts: true,
      recent: true
    };

    const opts = {
      enrich: true,
      id_gte: id,
      id_lte: id,
      reactions,
    };

    const client = await s.connect();
    const ref = client.feed('public', 'base');
    const [ data = {} ] = (await ref.get(opts)).results;
    setStore(data);
  }

  /**
   *
   *
   *
   */
  async function onPost() {

    const client = await s.connect();
    const targetFeeds = ['notification:' + store.actor.id];
    const args = ['comm', store.id, {text: textValue}, {targetFeeds}];
    await client.reactions.add(...args);
    Keyboard.dismiss();
    setText(undefined);
    return await onMountUpdate(true);
  }
}


/**
 *
 *
 *
 */
const S = {};

S.SuperContainer = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: NOTCH ? -30 : 0,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

S.InnerContainer = styled.TouchableOpacity`
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`

`;

S.TextAreaContainer = styled.View`
  margin-top: auto;
  display: flex;
  flex-direction: row;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
  border-top-width: 0.5px;
`;

S.TextArea = styled.TextInput.attrs(p => ({
  placeholderTextColor: p.theme.isDark ? 'rgba(185, 185, 187, 0.5)' : 'rgba(65, 65, 67, 0.5)',
  placeholder: 'Write a comment...',
  multiline: true,
}))`
  flex: 1;
  min-height: 30px;
  padding: 10px 10px;
  color: ${p => p.theme.txt.primo};
  margin-bottom: ${NOTCH ? 40 : 10}px;
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  line-height: 22px;
`;

S.PostWrapper = styled.TouchableOpacity`
  width: 80px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-end;
  padding-bottom: ${NOTCH ? 40 : 10}px;
`;
