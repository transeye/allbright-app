import React from 'react';
import * as Recoil from 'recoil';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import config from '../../config';
import axios from 'axios';
import styled from 'styled-components/native';

import * as firebase from '../utils/firebase';
import * as Atoms from '../atoms';
import Button from './Button';
import ConnectButton from './ConnectButton';


export default function MentorshipButton(props) {

  const nav = Navi.useNavigation();
  
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ mentorshipList, setMentorshipList ] = Recoil.useRecoilState(Atoms.mentorshipList);
  const mentorId = props.mentorId;
  const mentorship = props.mentorship || '';
  const [ isRequested, setIsRequested ] = React.useState();
  const [ isRejected, setIsRejected ] = React.useState();
  const [ isActive, setIsActive ] = React.useState();
  const [ isPending, setIsPending ] = React.useState();
  const [ mentorUnavailable, setMentorUnavailable] = React.useState();
  const [ alreadyMentoring, setAlreadyMentoring ] = React.useState();
  const [ userHasMentor, setUserHasMentor ] = React.useState();
  const [ isLoading, setIsLoading ] = React.useState(true);

  React.useEffect(() => { onInit(); }, []);

  if (isActive) return (
    <S.ConnectButton id={mentorId}/>
  );

  if (isRequested || isRejected) return (
    <Button disabled={isLoading} onPress={onCancel} isSecondary>Cancel request</Button>
  );

  if (isPending && mentorship) return (
    <Button disabled={isLoading || alreadyMentoring} onPress={() => nav.push('MenteeRequest', mentorship)}>View request</Button>
  );

  return (
    <Button disabled={isLoading || mentorUnavailable || userHasMentor} onPress={() => nav.push('MentorRequest', mentorId)}>{mentorUnavailable ? 'Already mentoring' :'Request mentorship'}</Button>
  );


  async function onGoChatPane() {
  
    setIsLoading(true);
  
    try {
      const response = await (await fetch(`${config.BASE_PATH}/api/users`, {
        method: 'POST',
        headers: { authorization: `Bearer ${await firebase.getAccessToken()}`, 'Content-Type': 'application/json' },
        body: JSON.stringify([mentorId]),
      })).json();
      // await analytics().logEvent('Connect', {
      //   action: 'Click Message',
      //   label: 'New Mentor Chat Started',
      // });
      nav.push('ChatPane', { members: response });
      return setIsLoading(false);
    } catch (err) {
      console.log(err);
    }
  }

  async function onCancel() {

    setIsLoading(true);
    
    try {
            
      const PATH_URL = config.BASE_PATH + '/api/mentorship.cancel-request';
      const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
      await axios.post(`${PATH_URL}`, {mentorshipId: isRequested ?? isRejected}, opts);

      const newMentorshipList = {...mentorshipList}
      const newPending = newMentorshipList.pending.filter(m => m.mentor !== mentorId);
      newMentorshipList.pending = newPending;
      setMentorshipList(newMentorshipList);

      setIsLoading(false);
    } catch (err) {
      Sentry.captureException(err);
      console.log('ERR', err);
    }
    setIsLoading(false);
  }


function onInit() {

    setIsLoading(true);
    setIsActive(mentorshipList.active?.filter(m => m.mentee === mentorId || m.mentor === mentorId).length > 0);
    setUserHasMentor(mentorshipList.active?.filter(m => m.mentee === userState.id).length > 0);
    setMentorUnavailable(mentorshipList.unavailable?.includes(mentorId));
    setIsRequested(mentorshipList.pending?.filter(m => m.mentor === mentorId)[0]?.id);
    setIsRejected(mentorshipList.rejected?.filter(m => m.mentor === mentorId)[0]?.id);
    setIsPending(mentorshipList.pending?.filter(m => m.mentee === mentorId)[0]);
    setAlreadyMentoring(mentorshipList.unavailable?.includes(userState.id));

    setIsLoading(false);

  }
}

const S = {};

S.ConnectButton = styled(ConnectButton)`
  width: 100%;
  height: 45px;
`
