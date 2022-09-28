import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import { ActivityIndicator, View } from 'react-native';
import axios from 'axios';

import * as Atoms from '../atoms';
import * as firebase from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import config from '../../config';
import {DropdownInput, DropdownSelect} from '../components/Dropdown';
import Button from '../components/Button';
import MentorCard from '../components/Cards.Mentor'
import Toggle from '../components/Toggle';
import MentorshipProgress from '../components/MentorshipProgress';
import MentorshipSessions from '../components/MentorshipSessions';

import SKILLS from '../utils/skills';

const skills = [...new Set([].concat.apply([], Object.values(SKILLS)).sort())];


export default function MyMenteeProfile(props) {

  const nav = Navi.useNavigation();
  const [userState, setUserState] = Recoil.useRecoilState(Atoms.userState);
  const [ mentorshipList, setMentorshipList ] = Recoil.useRecoilState(Atoms.mentorshipList);
  const [ myMentor, setMyMentor ] = React.useState([]);
  const [ pendingRequests, setPendingRequests ] = React.useState([]);
  const [ pastMentorships, setPastMentorships ] = React.useState([]);
  const [ buttonText, setButtonText ] = React.useState('Save changes');
  
  const [ isMentee, setIsMentee ] = React.useState(userState.isMentee);
  const [ progressSteps, setProgressSteps ] = React.useState([]);
  const [ menteeSkills, setMenteeSkills ] = React.useState(userState.menteeSkills || []);
  const [ isMenteeSkillsOpen, setIsMenteeSkillsOpen ] = React.useState(false);
  
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ hasLoaded, setHasLoaded ] = React.useState(false);

  React.useEffect(() => { onArrangeMentorships(); }, [mentorshipList]);
  React.useEffect(calculateCompletion, [mentorshipList, menteeSkills, myMentor]);

  const isBoarded = userState.isMentor || userState.isMentee;

  return (
    <S.ScrollView>
      <S.Container>
        <DropdownSelect title={'My Interests'} types={skills} setType={addMenteeSkill} isTypesOpen={isMenteeSkillsOpen} setIsTypesOpen={setIsMenteeSkillsOpen}/>
        {!isBoarded ? <Redirect /> :
        <S.Section>
          {!isMentee ? 
            <>
              <U.Space height={40} />
              <T.H5>
                Would you like to create a Mentee profile so that you can 
                request mentorship from AllBright’s pool of mentors?
              </T.H5>
              <U.Space height={20} />
              <Toggle title='Mentee visibility' isTrue={isMentee} setIsTrue={setIsMentee}/>
              <U.Space height={10} />
              <T.CS fontStyle={'italic'}>
                You can toggle this on and off at any time.
              </T.CS>
              <U.Space height={10} />
            </>
          :
          <>
              <MentorshipProgress steps={progressSteps} isDroppedDown={myMentor?.length === 0} isMentor={false}/>
              <U.Space height={20} />
              {!hasLoaded ? <ActivityIndicator /> :
                <>
                  {myMentor?.length > 0 && <MentorCardSection mentorships={myMentor} showSessions>My Mentor</MentorCardSection> }
                  {myMentor?.length === 0 && <NotMatchedSection/>}
                  {myMentor?.length === 0 && pendingRequests.length > 0 && <MentorCardSection mentorships={pendingRequests}>Pending Requests ({pendingRequests.length})</MentorCardSection>}
                </>
              }
              <U.Space height={10} />
              <U.Line height={1} />
              <U.Space height={10} />
              <T.H5>My Interests</T.H5>
              <U.Space height={5} />
              <T.CM>What 3 areas are you interested in developing with your mentor?</T.CM>
              <U.Space height={10} />
              <Pills skills={menteeSkills} type='mentee'/>
              <DropdownInput setIsTypesOpen={setIsMenteeSkillsOpen} disabled={menteeSkills.length === 3}/>
              <S.HintText>
                If you feel your skill or area of expertise 
                is not represented, please let us know&nbsp;
              <S.HintLink onPress={() => nav.navigate('Contact Us')}>
                here.
              </S.HintLink>
              </S.HintText>
              <U.Space height={15} />
              <Toggle title='Mentee visibility' isTrue={isMentee} setIsTrue={setIsMentee}/>
            </>
          }
          <U.Space height={20} />
          <Button onPress={onSaveChanges} isLoading={isLoading} disabled={isLoading}>{buttonText}</Button>
          <U.Space height={30} />
          <U.Line height={1} />
          {pastMentorships?.length > 0 && <MentorCardSection mentorships={pastMentorships} expanded={false}>Past mentors ({pastMentorships?.length})</MentorCardSection>}
        </S.Section>}
      </S.Container>
    </S.ScrollView>
  );

  function calculateCompletion() {
  

    if (!mentorshipList) return;

    const hasMenteeSkills = menteeSkills?.length === 3;
    let hasRead = true;
    for ( const articleId of config.MENTOR_ARTICLES) {
      if (!userState.articles?.includes(articleId)) hasRead = false;
    }
      const hasMentor = !!mentorshipList.active?.some(m => m.mentee === userState.id);

    setProgressSteps([
      {title: 'Step 1: Sign up for mentorship', checked: true, description: ''},
      {title: 'Step 2: Select three interests', checked: hasMenteeSkills, description: 'Select the three interests below which you would like to gain experience from others in.'}, 
      {title: 'Step 3: Explore resources', checked: hasRead, description: 'Dig into articles all about how to make your mentorship a success.'}, 
      {title: 'Next step: Get matched!', checked: hasMentor, description: 'Click here to find your mentor.'},
    ]);
  }


  function Redirect() {
  
    return (
      <S.Section>
        <U.Space height={30} />
        <T.CL opacity={0.5}>
          Mentor Matching is one of the most impactful ways to build critical leadership qualities. 
          Take the next step in your career and start shaping your future.
        </T.CL>
        <U.Space height={20} />
        <ProceedButton/>
      </S.Section>
    );

    function ProceedButton() {

      if (userState.isPaid) {
        return <Button onPress={onPress}>Create your mentorship profile</Button>;
      }
  
      return (
        <Button onPress={onPress}>
          Upgrade to unlock
          <U.Space width={10} />
          <I.Lock fill={'white'} />
        </Button>
      );

      async function onPress() {

        if (userState.isPaid) {
          // await analytics().logEvent('Connect', {
          //   action: 'Click Create Mentorship Profile',
          // });
          return nav.navigate('MentorMatching.Onboarding');
        }
        nav.navigate('Subscribe');
      }
    }
  }


  function MentorCardSection(props) {
    const [isDroppedDown, setIsDroppedDown] = React.useState(props.expanded ?? true);

    return (
      <>
      <S.StepWrap onPress={() => setIsDroppedDown(!isDroppedDown)}>
        <T.H4>{props.children}</T.H4>
        <S.DropdownArrow isDroppedDown={isDroppedDown}>
          <I.ArrowDown size='22'/>
        </S.DropdownArrow>
      </S.StepWrap>
      {isDroppedDown &&
      <>
        {props?.mentorships?.map(m => {
          return (
          <View key={m.id}>
            <MentorCard 
              key={m.id}
              mentorId={m.mentee === userState.id ? m.mentor : m.mentee} 
              mentorship={m}/>
            <U.Space height={20} />
            {props.showSessions && <MentorshipSessions mentorship={myMentor[0]}/>}
          </View>
          )
})
        }
        <U.Space height={10} />
        </>
        }
      </>
    );
  }

  function NotMatchedSection() {

    return (
      <S.NotMatchedSection>
        <T.H5>You haven't matched with a mentor yet!</T.H5>
        <U.Space height={10} />
        <Button onPress={() => nav.navigate('MentorMatching')}>Find your mentor</Button>
      </S.NotMatchedSection>
    )
  }

  function Pills(props) {

    return (
      <S.PillWrap>
        {props.skills?.map(skill => <S.Pill key={skill} onPress={() => removeSkill(skill, props.type)}>
          <T.CL>{skill} </T.CL><I.Close size="9"/>
        </S.Pill>)}
      </S.PillWrap>
    );
  }

  function addMenteeSkill(skill) {
    if (!menteeSkills?.includes(skill) && menteeSkills?.length < 3) return setMenteeSkills([...menteeSkills, skill]);
  }

  function removeSkill(skill, type) {
    if (menteeSkills?.length > 0 && type === 'mentee') return setMenteeSkills(menteeSkills.filter(s => s !== skill));
  }


  async function onSaveChanges(e) {

    e.preventDefault();

    try {
      setIsLoading(true);
    
      const payload = {
        isMentee,
        menteeSkills, 
      };

      await firebase.patch('users', userState.id, payload);
      const newUserState = await firebase.get('users', userState.id);  
      const token = await firebase.getAccessToken();
      const opts = {headers: {authorization: `Bearer ${token}`}};
      await fetch(`${config.BASE_PATH}/api/user.firebase`, opts);

      setUserState(newUserState);
      setButtonText('Changes saved!');
      setIsLoading(false);
      if (isMentee && !userState.recommendedMentors) {
        const PATH_URL = config.BASE_PATH + '/api/mentorship.recommendations';
        const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
        axios.post(`${PATH_URL}`, {menteeId: userState.id}, opts);
      }
      await u.pause(2000);
      setButtonText('Save changes');
    } catch(err) {
      console.error(err);
      Sentry.captureException(err);
    }
  }

  async function onArrangeMentorships() {
    setHasLoaded(false);
    setMyMentor(mentorshipList.active?.filter(m => m.mentee === userState.id));

    const pending = mentorshipList.pending?.filter(m => m.mentee === userState.id)
    const rejected = mentorshipList.rejected?.filter(m => m.mentee === userState.id)
    if (pending && rejected) setPendingRequests(pending.concat(rejected));
    else setPendingRequests(pending ?? rejected);

    const completed = mentorshipList.completed?.filter(m => m.mentee === userState.id);
    const cancelled = mentorshipList.cancelled?.filter(m => m.mentee === userState.id)
    if (completed && cancelled) setPastMentorships(completed.concat(cancelled));
    else setPastMentorships(completed ?? cancelled);
    setHasLoaded(true);
  }
}


const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`

`;

S.Container = styled.View`
  flex: 1;
`;

S.Section = styled.View`
  padding: 10px 15px;
  margin-top: 20px;
`;

S.InnerView = styled.View`
  margin: 10px 0px;
  height: 50px;
  background: ${p => p.theme.bg.card};
  border: 0.5px solid ${p => p.theme.bg.overlay};
  padding: 0px 15px;
  border-radius: 4px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;

S.NotMatchedSection = styled.View`
  display: flex;
  align-items: center;
  padding: 10px 10px 30px 10px;
`

S.TextArea = styled.TextInput.attrs(p => ({
  placeholderTextColor: p.theme.txt.placeholder,
}))`
  margin-top: 10px;
  min-height: 110px;
  border-width: 0.5px;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 10px;
  font-size: 16px;
  font-family: 'HK Grotesk';
  color: ${p => p.theme.txt.primo};
`;

S.PillWrap = styled.View`
  padding: 5px 0 5px 0;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
`;

S.Pill = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  background: ${p => p.theme.bg.overlay};
  align-items: center;
  border-radius: 50px;
  padding: 5px 5px 5px 15px;
  margin: 0 5px 5px 0;
`;

S.HintText = styled(T.CM)`
  color: ${p => p.theme.txt.placeholder};
`;

S.HintLink = styled(T.CM)`
  text-decoration: underline;
  color: ${p => p.theme.txt.placeholder};
  text-decoration-color: ${p => p.theme.txt.placeholder};
`;

S.StepWrap = styled.TouchableOpacity`
  height: 60px;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

S.DropdownArrow = styled.TouchableOpacity`
  margin-right: 7px;
  ${p => p.isDroppedDown && `transform: rotate(180deg);`}
`;