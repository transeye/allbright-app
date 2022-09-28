import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import { ActivityIndicator } from 'react-native';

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


export default function MyMentorProfile(props) {

  const nav = Navi.useNavigation();
  const [userState, setUserState] = Recoil.useRecoilState(Atoms.userState);
  const [ mentorshipList, setMentorshipList ] = Recoil.useRecoilState(Atoms.mentorshipList);
  const [ myMentee, setMyMentee ] = React.useState([]);
  const [ newRequests, setNewRequests ] = React.useState([]);
  const [ pastMentorships, setPastMentorships ] = React.useState([]);
  const [ buttonText, setButtonText ] = React.useState('Save changes');

  const [ isMentor, setIsMentor ] = React.useState(userState.isMentor);
  const [ progressSteps, setProgressSteps ] = React.useState([]);
  const [ mentorSkills, setMentorSkills ] = React.useState(userState.mentorSkills || []);
  const [ isMentorSkillsOpen, setIsMentorSkillsOpen ] = React.useState(false);
  const [ mentorBio, setMentorBio ] = React.useState(userState.mentorBio);

  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ hasLoaded, setHasLoaded ] = React.useState(false);

  React.useEffect(() => { onArrangeMentorships(); }, [mentorshipList]);
  React.useEffect(calculateCompletion, [mentorshipList, mentorSkills, myMentee]);

  const isBoarded = userState.isMentor || userState.isMentee;

  return (
    <S.ScrollView>
      <S.Container>
        <DropdownSelect title={'Expertise'} types={skills} setType={addMentorSkill} isTypesOpen={isMentorSkillsOpen} setIsTypesOpen={setIsMentorSkillsOpen}/>
        {!isBoarded ? <Redirect /> :
        <S.Section>
          {!isMentor ? 
            <>  
              <U.Space height={40} />
              <T.H5>
                Would you like to be visible in AllBright’s pool of mentors, 
                so members can send you a request to become their mentor?
              </T.H5>
              <U.Space height={20} />
              <Toggle title='Mentor visibility' isTrue={isMentor} setIsTrue={setIsMentor}/>
              <U.Space height={10} />
              <T.CS fontStyle={'italic'}>
                Turning this on adds you to the mentor pool, so you can be 
                found by potential mentees. You can toggle this on and off at any time.
              </T.CS>
              <U.Space height={10} />
              <U.Space height={15} />
            </> 
            : 
            <>
              <MentorshipProgress steps={progressSteps} isDroppedDown={myMentee?.length === 0} isMentor/>
              <U.Space height={20} />
              {!hasLoaded ? <ActivityIndicator /> :
                <>
                  {myMentee?.length > 0 && <MentorCardSection mentorships={myMentee} showSessions>My Mentee</MentorCardSection>}
                  {myMentee?.length === 0 && newRequests.length > 0 && <MentorCardSection mentorships={newRequests}>New Requests ({newRequests.length})</MentorCardSection>}
                </>
              }
              <U.Space height={10} />
              <U.Line height={1} />
              <U.Space height={10} />
              <T.H5>About you</T.H5>
              <U.Space height={5} />
              <T.CM>
                Tell your future mentee what makes you a great mentor. Include 
                companies you’ve worked for and ambitions for the future. It’s 
                also important to let them know what your schedule looks like, 
                with an ideal timeframe and availability.</T.CM>
              <S.TextArea
                multiline={true}
                onChangeText={txt => setMentorBio(txt)}
                placeholder={'I would make a good mentor because...'}
                value={mentorBio}
              />
              <U.Space height={20} />
              <T.H5>My Expertise</T.H5>
              <U.Space height={5} />
              <T.CM>This is what you’d be happy to mentor someone in</T.CM>
              <U.Space height={10} />
              <Pills skills={mentorSkills} type='mentor'/>
              <DropdownInput setIsTypesOpen={setIsMentorSkillsOpen} disabled={mentorSkills.length === 3}/>
              <S.HintText>
                If you feel your skill or area of expertise 
                is not represented, please let us know&nbsp;
              <S.HintLink onPress={() => nav.navigate('Contact Us')}>
                here.
              </S.HintLink>
              </S.HintText>
              <U.Space height={15} />
              <Toggle title='Mentor visibility' isTrue={isMentor} setIsTrue={setIsMentor}/>
            </>
          }
          <U.Space height={20} />
          <Button onPress={onSaveChanges} isLoading={isLoading} disabled={isLoading}>{buttonText}</Button>
          <U.Space height={30} />
          <U.Line height={1} />
          {pastMentorships?.length > 0 && <MentorCardSection mentorships={pastMentorships} expanded={false}>Past mentees ({pastMentorships?.length})</MentorCardSection>}
        </S.Section>}
      </S.Container>
    </S.ScrollView>
  );

  function calculateCompletion() {
  

    if (!mentorshipList) return;

    const hasMentorSkills = mentorSkills?.length === 3;
    let hasRead = true;
    for ( const articleId of config.MENTOR_ARTICLES) {
      if (!userState.articles?.includes(articleId)) hasRead = false;
    }
    const hasMentee = !!mentorshipList.active?.some(m => m.mentor === userState.id);

    setProgressSteps([
      {title: 'Step 1: Sign up for mentorship', checked: true, description: ''},
      {title: 'Step 2: Update your Mentor Bio', checked: mentorBio, description: 'Enter a bio on your Mentorship profile, to let potential Mentees know about your experience and availability.'}, 
      {title: 'Step 3: Select three skills', checked: hasMentorSkills, description: 'Select the three skills below which you feel you are able to share your expertise with others in.'}, 
      {title: 'Step 4: Explore resources', checked: hasRead, description: 'Dig into articles all about how to make your mentorship a success.'}, 
      {title: 'Next step: Get matched!', checked: hasMentee, description: 'Requests will appear below here. We’ll notify you via email and your account, so keep an eye out.'},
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
          <>
            <MentorCard 
              key={m.id}
              mentorId={m.mentee === userState.id ? m.mentor : m.mentee} 
              mentorship={m}/>
            <U.Space height={20} />
            {props.showSessions && <MentorshipSessions mentorship={myMentee[0]}/>}
          </>
          )
})
        }
        <U.Space height={10} />
        </>
        }
      </>
    );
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

  function addMentorSkill(skill) {
    if (!mentorSkills?.includes(skill) && mentorSkills?.length < 3) return setMentorSkills([...mentorSkills, skill]);
  }

  function removeSkill(skill, type) {
    if (mentorSkills?.length > 0 && type === 'mentor') return setMentorSkills(mentorSkills.filter(s => s !== skill));
  }


  async function onSaveChanges(e) {

    e.preventDefault();

    try {
      setIsLoading(true);
    
      const payload = {
        isMentor,
        mentorBio, 
        mentorSkills, 
      };

      await firebase.patch('users', userState.id, payload);
      const newUserState = await firebase.get('users', userState.id);
      const token = await firebase.getAccessToken();
      const opts = {headers: {authorization: `Bearer ${token}`}};
      await fetch(`${config.BASE_PATH}/api/user.firebase`, opts);

      setUserState(newUserState);
      setButtonText('Changes saved!');
      setIsLoading(false);
      setMentorBio(mentorBio);
      await u.pause(2000);
      setButtonText('Save changes');
    } catch(err) {
      console.error(err);
      Sentry.captureException(err);
    }
  }

  async function onArrangeMentorships() {
    setHasLoaded(false);
    setMyMentee(mentorshipList.active?.filter(m => m.mentor === userState.id));
    setNewRequests(mentorshipList.pending?.filter(m => m.mentor === userState.id));
    const completed = mentorshipList.completed?.filter(m => m.mentor === userState.id);
    const cancelled = mentorshipList.cancelled?.filter(m => m.mentor === userState.id)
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

S.DropdownArrow = styled.View`
  margin-right: 7px;
  ${p => p.isDroppedDown && `transform: rotate(180deg);`}
`;