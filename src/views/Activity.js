import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Platform, Keyboard } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';
import analytics from '@react-native-firebase/analytics';

import * as s from '../utils/stream';
import * as A from '../atoms';
import * as T from '../components/Typography';
import { TinyButton } from '../components/Button';
import { BasicHeader } from '../components/Header';
import Activity from '../components/Activity';
import ActivityLoading from '../components/ActivityLoading';



const NOTCH = DeviceInfo.hasNotch();



export default function ActivityPage(props) {

  const params = props.route.params;
  const [ activity, setActivity ] = Recoil.useRecoilState(A.onActivityWithId(params.id));
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ currReply, setCurrReply ] = React.useState();
  const [ textValue, setText ] = React.useState();
  React.useEffect(() => { onMountUpdate(); }, []);

  return (
    <S.SuperContainer>
      <BasicHeader name={'Post'} />
      <S.ScrollView>
        {getInnerContent()}
      </S.ScrollView>
      {getMaybeReplyPreview()}
      <S.TextAreaContainer>
        <S.TextArea
          onChangeText={setText}
          value={textValue}
        />
        <S.PostWrapper>
          <TinyButton
            name={currReply ? 'REPLY' : 'POST'}
            isLoading={isLoading}
            onPress={currReply ? onReply : onPost}
            width={55}
          />
        </S.PostWrapper>
      </S.TextAreaContainer>
    </S.SuperContainer>
  );


  function getInnerContent() {

    if (!activity) return <ActivityLoading />;
    const subProps = { ...activity, noLink: true, isShort: false, setCurrReply };
    return <Activity {...subProps} />;
  }


  function getMaybeReplyPreview() {

    if (!currReply) return null;
    const name = currReply?.user?.data?.name;

    return (
      <S.ReplyPreview>
        <T.CM opacity={0.5}>
          Replying to {name}...
        </T.CM>
      </S.ReplyPreview>
    );
  }


  async function onMountUpdate() {

    if (activity) return console.log('ActivityPage:noRender');
    try {
      const data = await getActivity();
      setActivity(R.head(data?.results));
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  async function onPost() {

    setIsLoading(true);
    const client = await s.connect();
    const targetFeeds = ['notification:' + activity.actor.id];
    const args = ['comm', activity.id, {text: textValue}, {targetFeeds}];
    try {
      await client.reactions.add(...args);
      const data = await getActivity();

      await analytics().logEvent('Engagement', {
        action: 'Click Post',
        label: 'Post a Comment on ' + activity.id,
      });

      setActivity(R.head(data?.results));
      setText(undefined);
      setIsLoading(false);
      Keyboard.dismiss();
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  async function onReply() {

    setIsLoading(true);
    const client = await s.connect();
    const targetFeeds = ['notification:' + currReply.user_id];
    const args = ['reply', currReply.id, {text: textValue}, {targetFeeds}];
    try {
      const reply = await client.reactions.addChild(...args);
      const data = await getActivity();

      await analytics().logEvent('Engagement', {
        action: 'Click Reply',
        label: 'Reply to Comment ' + currReply.id,
      });

      RN.unstable_batchedUpdates(() => {
        setActivity(R.head(data?.results));
        setText(undefined);
        setCurrReply(undefined);
        setIsLoading(false);
        Keyboard.dismiss();
      });
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  async function getActivity() {

    const reactions = {
      own: true,
      counts: true,
      recent: true,
    };

    const opts = {
      enrich: true,
      id_gte: params.id,
      id_lte: params.id,
      reactions,
    };

    const client = await s.connect();
    return await client.feed('public', 'base').get(opts);
  }
}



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

S.ReplyPreview = styled.View`
  height: 50px;
  width: 100%;
  background: rgb(243, 233, 226);
  box-shadow: 0px -2px 5px rgb(243, 233, 226);
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: flex-start;
  padding-left: 10px;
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
