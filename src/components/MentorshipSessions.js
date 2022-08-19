import React from 'react';
import * as Sentry from '@sentry/react-native';
import { Text } from 'react-native';
import styled from 'styled-components/native';
import config from '../../config';
import axios from 'axios';
import * as Navi from '@react-navigation/native';

import * as firebase from '../utils/firebase';
import * as T from './Typography';
import * as I from './Icons';
import * as U from './Utils';
import Button from './Button';
import Modal from './Modal';
import Loading from './Loading';

const sessions = [
  { title: 'Introduction', description: 'Great job! Now you’ve introduced yourselves, it’s time to arrange Session 1 – this could be in person, over the phone or internet – it’s entirely up to the two of you. Mark it off here when complete.' },
  { title: 'Session 1', description: 'Well done, you’ve completed your first mentoring session. Onward and upward!'},
  { title: 'Session 2', description: 'Well done, you’ve completed your second mentoring session. Onward and upward!'},
  { title: 'Final Session', description: ''},
];

const defaultDescription = 'There are four sessions we recommend for a mentorship – One introductory and three learning. You will be invited to give feedback on your experience once you have ticked all four boxes.';

export default function MentorshipSessions(props) {

  const nav = Navi.useNavigation();
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ session, setSession ] = React.useState(props.mentorship.session);
  let [showModal, setShowModal] = React.useState(false);

  return (
    <>
    {isLoading && <Loading/>}
    {showModal ? <Modal
      title="Ending your mentorship early"
      confirmLabel="End mentorship"
      onConfirmClick={() => leaveFeedback('cancelled')}
      cancelLabel="Keep mentorship"
      onCancelClick={() => setShowModal(false)}
      >
      <S.InfoBlock>
        <T.CMX>
          You can end your mentorship with <Text style={{fontWeight: 'bold'}}>{props.mentorship.other.name}</Text> early if you feel it
          is no longer suitable for you. Once your mentorship is ended, the other person will be
          notified and you will be able to start a new mentorship if you choose.
        </T.CMX>
      </S.InfoBlock>
      <S.InfoBlock>
        <T.CMX>
          If you choose to end your mentorship, we’d like to invite you to give your feedback on your experience, to AllBright and for the
          other person. This should only take 3 minutes.
        </T.CMX>
      </S.InfoBlock>
      </Modal> : null
    }
      <T.H3>Sessions</T.H3>
      <U.Space height={5} />
      <S.SessionsWrap>
        {sessions.map((s, i) => <Session key={s.title} title={s.title} description={s.description} number={i + 1} session={session}/>)}
      </S.SessionsWrap>
      <T.CM>
        {session === 0 ? defaultDescription : sessions[session - 1]?.description}
      </T.CM>
      {session === 4 ?
        <S.Button onPress={() => leaveFeedback('completed')}>Complete feedback</S.Button>
        :
        <>
          <U.Space height={20} />
          <S.EndContainer onPress={() => setShowModal(true)}>
            End mentorship early
          </S.EndContainer>
        </>
      }
    </>
  );

  function Session(props) {

    return (
      <S.SessionContainer>
        <S.CheckboxTouch disabled={isLoading} onPress={() => updateSession(props.number)}>
          {props.session >= props.number ? <S.TickRound size="72"/> : <S.Checkbox/>}
        </S.CheckboxTouch>
        <T.CM>{props.title}</T.CM>
      </S.SessionContainer>
    );
  }

  async function updateSession(number) {

    const PATH_URL = config.BASE_PATH + '/api/mentorship.update-session';

    const thisSession = session === number ? number - 1 : number;

    try {

      setIsLoading(true);

      const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
      const { data } = await axios.post(`${PATH_URL}`, {mentorshipId: props.mentorship.id, nextSession: thisSession}, opts);
      setSession(data.nextSession);
      setIsLoading(false);
    } catch (err) {
      Sentry.captureException(err);
      console.log('ERR', err);
    }
  }

  async function leaveFeedback(newStatus) {

    const newMentorship = {...props.mentorship};
    newMentorship.status = newStatus;
    setIsLoading(true);
    setShowModal(false);
    nav.navigate('MentorMatching.Feedback', newMentorship);
  }
}

const S = {};

S.SessionsWrap = styled.View`
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: center;
  padding: 5px 10px;
`;

S.SessionContainer = styled.View`
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 5px;
  height: 150px;
  width: 45%;
  margin: 5px;
  background: ${p => p.theme.bg.overlay};
`;

S.CheckboxTouch = styled.TouchableOpacity`
`;

S.Button = styled(Button)`
  width: 88%;
  padding: 5px 10px;
  margin: auto;
`;

S.Checkbox = styled.View`
  border: 2px solid #00605C;
  border-radius: 50px;
  height: 70px;
  width: 70px;
  margin: 0 0 10px 0;
`;

S.TickRound = styled(I.TickRound)`
  margin-bottom: 8px;
`;

S.EndContainer = styled(T.CM)`
  text-decoration: underline;
  text-decoration-color: ${p => p.color || p.theme.txt.primo};
`;

S.InfoBlock = styled.View`
  margin-bottom: 20px;
`;
