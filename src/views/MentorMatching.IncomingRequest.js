import React from 'react';
import { Text } from 'react-native';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Sentry from '@sentry/react-native';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';
import axios from 'axios';
import FastImage from 'react-native-fast-image';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StreamChat } from 'stream-chat';

import * as firebase from '../utils/firebase';
import * as u from '../utils';
import * as c from '../constants';
import * as f from '../utils/firebase';
import * as s from '../utils/stream';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import config from '../../config';
import Button, { TinyButton } from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import Modal from '../components/Modal';
import ModalImage from '../assets/images/academy-modal.png';

const NOTCH = DeviceInfo.hasNotch();
const IMG_HEIGHT = 100;


export default function MenteeRequest(props) {
  const nav = Navi.useNavigation();
  const params = props.route.params;
  const menteeState = params?.other;
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const connections = Recoil.useRecoilValue(Atoms.connIds);
  const [ mentorships, setMentorships ] = Recoil.useRecoilState(Atoms.mentorshipList);  
  
  const mentorshipRemoved = {...mentorships};
  const filtered = mentorships.pending.filter(m => m.id !== params.id);
  mentorshipRemoved.pending = filtered;

  const [ currInfo, setCurrInfo ] = React.useState(params || {});
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ showModal, setShowModal ] = React.useState(false);
  const [ responded, setResponded ] = React.useState(false);

  return (
    <S.Container>
      {showModal ? 
        <Modal 
          title='Mentor matched!'
          confirmLabel='Start chat'
          onConfirmClick={() => onGoChatPane()}
          cancelLabel='Skip for now'
          onCancelClick={() => goToProfile(false)}
        >
          <S.Image source={ModalImage} style={{ width: 200, height: 200 }} />
          <U.Space height={20} />
          <T.CMX>Congratulations, you’ve matched with <Text style={{fontWeight: "bold"}}>{params.other.name}</Text>!</T.CMX>
          <U.Space height={20} />
          <T.CMX>You’re now automatically connected on AllBright so you can send each other messages.</T.CMX>
          <U.Space height={20} />
          <T.CMX>We recommend setting up an introductory chat to say hello and get to know each other, before diving into your three sessions.</T.CMX>
          <U.Space height={20} />
        </Modal> : null
      }
      <S.ScrollView>
        <S.Header>
          <S.IconWrapper onPress={onBack}>
            <I.ShortArrow />
          </S.IconWrapper>
        </S.Header>
        <S.InfoContainer>
          <S.ImageWrapper>
            <ImageInitials size={'tx'} {...menteeState} />
          </S.ImageWrapper>
        </S.InfoContainer>
        <U.Space height={140} />
        {currInfo?.intro && 
          <>
            <T.H1C>{u.trimStr(menteeState?.name, 18)}</T.H1C>
            <U.Space height={20} />
            <T.CM>{currInfo?.intro}</T.CM>  
          </>
        }
        {menteeState?.skills && 
          <>
            <U.Space height={40} />
            <T.H4>My interests</T.H4>
            <Pills skills={menteeState?.skills}/>
          </>
        }
        <U.Space height={40} />
        <T.CS>You may only have 1 mentee at a time. Once you have accepted a mentee all other incoming requests will be automatically rejected.</T.CS>
        <U.Space height={20} />
        {!responded ? 
        <>
          <Button disabled={isLoading} onPress={() => onAccept()}>Accept request</Button>
          <U.Space height={20} />
          <Button disabled={isLoading} onPress={() => onReject()}isSecondary>Reject request</Button>
        </> 
        : <Button disabled={true} onPress={() => onAccept()}>Request accepted!</Button>}
      </S.ScrollView>
    </S.Container>
  );

  async function onGoChatPane() {
    setIsLoading(true);
    setShowModal(false);

    try {

      if (!userState?.id) { return; };
      const client = StreamChat.getInstance(config.STREAM_PUBLIC);
      const token = await AsyncStorage.getItem(c.CHAT_TOKEN);
      if (!client._user) { await client.connectUser({id: userState.id}, token); };
      const hasOneMessage = { last_message_at: { '$gt': '1970-01-01T00:00:00Z' }};
      const hasMe = { type: 'messaging', members: { '$in': [userState.id] }};
      const filter = { '$and': [ hasOneMessage, hasMe ]};
      const opts = { limit: 30, watch: true, presence: true, message_limit: 500 };
      const sort = [{ last_message_at: -1 }];
      const rawChannels = await client.queryChannels(filter, sort, opts);
      const messages = sortChannels(rawChannels);

      const response = await (await fetch(`${config.BASE_PATH}/api/users`, {
        method: 'POST',
        headers: { authorization: `Bearer ${await f.getAccessToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify([params.other.id]),
      })).json();
      await analytics().logEvent('Connect', {
        action: 'Click Message',
        label: 'New Chat Started',
      });

      messages ? nav.push('ChatPane', { members: [userState, ...response], messages }) : nav.push('ChatPane', { members: [userState, ...response] });

      return setIsLoading(false);

    } catch (err) {
      console.log(err);
    }

    function sortChannels(channels) {

      for (const channel of channels) {
        const channelMembers = Object.entries(channel.state.members);
        if (channelMembers.length === 2 && channelMembers.flat().includes(params.other.id)) {
          
          return channel.state.messages;
        }
      }

      return null;
    }
  }

  function goToProfile() {
    setShowModal(false);
    nav.navigate('MentorMatchingProfile');
  }

  function Pills(props) {

    return (
      <S.PillWrap>
        {props.skills.map(skill => <S.Pill key={skill}><T.CS weight={'bold'}>{skill}</T.CS ></S.Pill>)}
      </S.PillWrap>
    );
  }

  function onBack() {
    props.navigation.goBack();
  }

  async function onAccept() {
    const PATH_URL = config.BASE_PATH + '/api/mentorship.accept';

    try {
      setIsLoading(true);

      const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
      const res = await axios.post(`${PATH_URL}`, {
        mentorshipId: params.id, 
        connectionId: connections[params.mentee]?.id,
      }, opts);

      const newMentorships = {...mentorships}
      const newPending = mentorships.pending.filter(m => m.id !== params.id);
      const newActive = mentorships.active.concat({...params, status: 'active', session: 0});
      newMentorships.pending = newPending;
      newMentorships.active = newActive;

      setMentorships(newMentorships)

      const activity = {
        verb: 'mentorAccept',
        object: {},
      };
      const client = await s.connect();
      const mentorNotifications = client.feed('notification', params.mentee);
      await mentorNotifications.addActivity(activity);

      setResponded(true);
      setIsLoading(false);
      setShowModal(true);

    } catch (err) {
      Sentry.captureException(err);
      console.log('ERR', err);
    }
  }

  async function onReject() {

    const PATH_URL = config.BASE_PATH + '/api/mentorship.cancel-request';

    try {

      setIsLoading(true);

      const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
      const res = await axios.post(`${PATH_URL}`, {mentorshipId: params.id}, opts);

      setIsLoading(false);
      nav.navigate('MentorMatchingProfile');

    } catch (err) {
      Sentry.captureException(err);
      console.log('ERR', err);
    }
  }

  function onReport() {

    nav.navigate('Report', { type: 'profile', profile: currInfo });

  }
}


const S = {};

S.Container = styled.View`
  margin-top: ${NOTCH ? 50 : 25}px;
  padding: 0 20px;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingHorizontal: 15,
    paddingBottom: 80,
  }],
}))`
`;

S.Header = styled.View`
  height: 50px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.Image = styled(FastImage)`
  margin: auto;
`;

S.InfoContainer = styled.View`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: ${IMG_HEIGHT}px;
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
`;

S.ImageWrapper = styled.View`
  position: absolute;
  bottom: -100px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 200px;
  border-radius: 100px;
  background: ${p => p.theme.bg.base};
`;

S.IconWrapper = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  width: 40px;
  height: 40px;
`;

S.TinyButton = styled(TinyButton)`
  margin-left: auto;
`;

S.PillWrap = styled.View`
  padding: 5px 0 5px 0;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
`;

S.Pill = styled.View`
  align-self: flex-start;
  height: 30px;
  background: ${p => p.theme.bg.overlay};
  border-radius: 20px;
  margin: 10px 5px 0 0;
  padding: 0 10px;
  display: flex;
  align-items: center;
  justify-content: center;
`;