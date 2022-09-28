import React from 'react';
import * as Sentry from '@sentry/react-native';
import styled from 'styled-components';
import * as Navi from '@react-navigation/native';

import * as firebase from '../utils/firebase';
import * as T from './Typography';
import ImageInitials from './ImageInitials';
import MentorshipButton from './MentorshipButton';


export default function MentorCard(props) {

  const nav = Navi.useNavigation();
  const id = props.mentorId;
  const showButton = props.showButton ?? true;

  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ mentorState, setMentorState ] = React.useState();
  const mentorship = props?.mentorship;
  const [ isMentor, setIsMentor ] = React.useState();

  React.useEffect(() => { getMentorState(); }, []);

  if (!mentorState) {return null;}


  return (
    <S.Container>
      <S.Content onPress={() => nav.push('MentorProfile', {mentorId: mentorState.id, mentorship})}>
        <ImageInitials {...mentorState} size="big"/>
        <S.TextWrap>
          <T.H3>{mentorState?.name}</T.H3>
          {mentorState.jobIndustry ? <T.CL opacity={0.5}>{mentorState?.jobIndustry}</T.CL> : null}
          <Pills/>
        </S.TextWrap>
      </S.Content>
      {!['completed','cancelled'].includes(props?.mentorship?.status) &&
        <>
          <S.Line/>
          {showButton && <MentorshipButton mentorship={props?.mentorship} mentorId={mentorState.id}/>}
        </>
      }
    </S.Container>
  );


  async function getMentorState() {

    setIsLoading(true);

    try {
      const mentor = await firebase.get('users', id);
      setMentorState(mentor);
      setIsMentor(props?.mentorId === mentor.id);
      setIsLoading(false);
    } catch (err) {
      Sentry.captureException(err);
      console.log('ERR', err);
    }
  }


  function Pills() {

    return (
      <S.PillWrap>
        {isMentor && mentorState.mentorSkills?.map(skill => <S.Pill key={skill}><T.CS weight={'bold'}>{skill}</T.CS ></S.Pill>)}
        {!isMentor && mentorState.menteeSkills?.map(skill => <S.Pill key={skill}><T.CS weight={'bold'}>{skill}</T.CS ></S.Pill>)}
      </S.PillWrap>
    );
  }
}


const S = {};

S.Container = styled.View`
  border: 1px solid ${p => p.theme.bg.overlay};
  border-radius: 5px;
  margin: 10px 0;
  padding: 20px 10px;
  background: ${p => p.theme.bg.card};
`;

S.Content = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  margin-bottom: 10px;
`;

S.TextWrap = styled.View`
  padding: 0 12px;
`;

S.Line = styled.View`
  height: 1px;
  width: 100%;
  margin: 0 0 15px 0;
  background: ${p => p.theme.bg.overlay};
`;

S.PillWrap = styled.View`
  width: 300px;
  padding: 10px 0;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
`;

S.Pill = styled.View`
  align-self: flex-start;
  height: 30px;
  background: ${p => p.theme.bg.overlay};
  border-radius: 20px;
  margin: 0 5px 5px 0;
  padding: 0 10px;
  display: flex;
  align-items: center;
  justify-content: center;
`;
