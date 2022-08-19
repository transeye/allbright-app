import React from 'react';
import * as Recoil from 'recoil';
import { ActivityIndicator } from 'react-native';
import axios from 'axios';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';
import config from '../../config';
import * as Sentry from '@sentry/react-native';

import * as A from '../atoms';
import * as I from '../components/Icons';
import * as f from '../utils/firebase';
import * as T from '../components/Typography';
import * as U from '../components/Utils';
import SKILLS from '../utils/skills'
import Button, {TinyButton} from '../components/Button';
import Filter from '../components/Filter';
import MentorCard from '../components/Cards.Mentor';
import Modal from '../components/Modal';

export default function MentorMatching(props) {

  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);  
  const [ mentorships, setMentorships ] = Recoil.useRecoilState(A.mentorshipList);  
  const [ mentors, setMentors ] = React.useState([]);  
  const getMentors = React.useCallback(arrangeMentors, [mentors, mentorships, userState?.id]);
  const { active, pending, recommended } = getMentors();
  const nav = Navi.useNavigation();
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ showModal, setShowModal ] = React.useState(false);
  const [ searchText, setSearchText ] = React.useState(props.route.params?.search);
  const [ selectedSkills, setSelectedSkills ] = React.useState([]);

  const remainingCount = active?.length ? 0 : Math.max(3 - pending?.length, 0);
  const requests = remainingCount === 1 ? `request` : `requests`;
  
  const isBoarded = (userState.isMentor || userState.isMentee) && userState.isPaid;

  const filterProps = {
    list: SKILLS,
    value: selectedSkills,
    onSelect: setSelectedSkills,
  }

  React.useEffect(() => { getMentorData(); }, []);

  async function getMentorData() {
    const mentorData = await f.getMentors();
    setMentors(mentorData);
    arrangeMentors(mentorData);
  }

  function arrangeMentors(mentorData) {

    const allMentors = mentorData ? mentorData : mentors;
    const initialMentors = {active: [], pending: [], recommended: []};
    if (allMentors.length === 0 || Object.keys(mentorships).length === 0) return initialMentors;
    
    const sortedMentors = allMentors.reduce(toSections, initialMentors);
    
    if (sortedMentors.recommended.length === 0) {
      refreshUser();
    }
    
    return sortedMentors;
      
    function toSections (mentors, mentor) {

      if (mentor.id === userState.id) return mentors;
      
      const isMyActiveMentor = mentorships.active?.some(m => m.mentor === mentor.id);
      if (isMyActiveMentor) return {...mentors, active: mentors.active.concat(mentor)};
      
      const isMyPendingMentor = [...mentorships.pending, ...mentorships.rejected]?.some(m => m.mentor === mentor.id);
      if (isMyPendingMentor) return {...mentors, pending: mentors.pending.concat(mentor)};
      
      const isMyRecommendedMentor = userState.recommendedMentors?.includes(mentor.id);
      if (isMyRecommendedMentor && mentors.recommended.length<3 ) return {...mentors, recommended: mentors.recommended.concat(mentor)};

      return {...mentors};
    }
  }

  async function refreshUser() {
    const newUser = await f.get('users', userState.id);
    if (newUser.recommendedMentors) setUserState(newUser);
  }


  if (!isBoarded) return <Redirect/>;
  
  return (
    <>
    <Filter {...filterProps}/>
      <S.ScrollView>
      {showModal ? <Modal
        title='What does this mean?'
        cancelLabel='OK'
        onCancelClick={() => setShowModal(false)}
        > 
          <S.InfoBlock>
            <T.CM>To ensure everyone has the chance to find their perfect mentor, we have 
            limited the number of Mentor requests you can make at any one time to <T.CMB>3</T.CMB>.</T.CM>
          </S.InfoBlock>
          
          <S.InfoBlock>
            <T.CM>Each request will last for 10 days. If your chosen Mentor doesn't reply in 
              that timeframe (they may be too busy or have accepted another Mentee before yours 
              came through), then your request will be 'reset' and you will be able to request another Mentor.</T.CM>
          </S.InfoBlock>
        </Modal> : null
      }
        <S.Container>
          <U.Space height={30} />
          <T.H2>Find the perfect mentor</T.H2>
          <U.Space height={10} />
          <T.CL>
            You can request up to three mentors. The first person to accept 
            your request will become your mentor, and you can begin your 
            three-session programme.
          </T.CL>
          <U.Space height={25} />
          <S.ButtonWrap>
          <TinyButton isCta onPress={() => nav.navigate('MentorMatchingProfile')}>View your mentorship profile</TinyButton>
          </S.ButtonWrap>
          <U.Space height={20} />
          <S.SearchContainer>
            <S.SearchInput onChangeText={setSearchText} value={searchText} />
            {!!searchText && (
              <S.SearchClose onPress={() => setSearchText()}>
                <I.Cross />
              </S.SearchClose>
            )}
          </S.SearchContainer>
          <U.Space height={15} />
          {userState.isMentee ? 
            <RemainingRequests/>
          :
          <S.Section backgroundColour textAlign='center' onPress={() => nav.push('MentorMatchingProfile', {screen: 'Mentee'})}>
            To request a mentor, please sign up as a mentee by clicking <T.CMB>here</T.CMB>
            <S.Line/>
          </S.Section>
          }
          <U.Space height={5} />
          {searchText?.length > 2 || selectedSkills.length > 0 ? <FilteredMentors/> : <MentorSections/>}
        </S.Container>
      </S.ScrollView>
    </>
  );

  function Redirect() {
  
    return (
      <S.Container>
        <U.Space height={30} />
        <T.H2>Mentor Matching</T.H2>
        <U.Space height={20} />
        <T.CL>
          Mentor Matching is one of the most impactful ways to build critical leadership qualities. 
          Take the next step in your career and start shaping your future.
        </T.CL>
        <U.Space height={20} />
        <ProceedButton/>
      </S.Container>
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


  function RemainingRequests() {

    return (
      <S.Section backgroundColour textDecoration={'underline'} textAlign='center' onPress={() => setShowModal(true)}>
        You have <T.CMB>{remainingCount}</T.CMB> mentor {requests} remaining
        <S.Line/>
      </S.Section>
    );
  }


  function FilteredMentors() {

    let mentorsCopy = [...mentors];
    if (searchText?.length > 2) mentorsCopy = mentorsCopy.filter(mentor => mentor.name.includes(searchText));
    if (selectedSkills?.length > 0) mentorsCopy = mentorsCopy.filter(mentor => mentor.mentorSkills?.some(skill => selectedSkills.includes(skill)));

    if (mentorsCopy.length === 0) return <T.CMB>Unfortunately there are no mentors available matching your filter criteria! Please select different skills and try again.</T.CMB>;

    return (
      <>
        {mentorsCopy.map(mentor => <MentorCard mentorId={mentor.id} showButton={userState.isMentee} key={mentor.id}/>)}
      </>
    );
  }


  function MentorSections() {

    return (
      <>
      {mentors.length === 0 ? 
      <ActivityIndicator /> 
      :
      <>
        {active.length > 0 && <MentorSection mentors={active} title='Active mentor'/>}
        {pending.length > 0 && <MentorSection mentors={pending} title='Requested mentors'/>}
        {userState.isMentee &&
        <>
          {recommended.length > 0 ? <MentorSection mentors={recommended} title='Recommended mentors'/>
          :
          <S.Section textAlign='center'>
            <T.CM textAlign='center'>Sorry! You don't have any recommended Mentor Matches yet. </T.CM>
            <T.CM textAlign='center'>If you've just registered, this is processing in the background. Please check back in a few minutes time, 
            or <T.CMB onPress={() => nav.navigate('Contact Us')}> contact us</T.CMB> if nothing is showing.</T.CM>
          </S.Section>
          }
        </>
        }
        {mentors.length > 0 && <MentorSection mentors={mentors} title='All mentors'/>}
      </>
      }
      </>
    );
  }


  function MentorSection(props) {

    const [ isDroppedDown, setIsDroppedDown ] = React.useState(true);

    return (
      <>
        <S.TitleWrap onPress={() => setIsDroppedDown(!isDroppedDown)}>
          <T.H3>{props.title} ({props.mentors?.length})</T.H3>
          <U.Space width={7} />
          <S.DropdownArrow isDroppedDown={isDroppedDown}>
            <I.ArrowDown size='18'/>
          </S.DropdownArrow>
        </S.TitleWrap>
        <S.MentorCardsWrap isDroppedDown={isDroppedDown}>
          {props.mentors.map(mentor => <MentorCard mentorId={mentor.id} key={mentor.id} showButton={userState.isMentee}/>)}
        </S.MentorCardsWrap>
        <U.Space height={isDroppedDown ? '5' : '15'} />
        <S.Line/>
        <U.Space height={15} />
      </>
    );
  }
}


const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`

`;

S.Container = styled.View`
  margin: 0 20px;
`;

S.ButtonWrap = styled.View`
  width: 220px;
`;

S.SearchContainer = styled.View`
  position: relative;
  padding-bottom: 10px;
`;

S.SearchInput = styled.TextInput.attrs(p => ({
  selectionColor: p.theme.txt.primo,
  autoCorrect: false,
  placeholder: 'Search mentors...',
}))`
  height: 40px;
  margin-top: 10px;
  font-size: 16px;
  border-radius: 5px;
  padding-left: 10px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
  border-width: 1px;
`;

S.SearchClose = styled.TouchableOpacity`
  z-index: 1;
  right: 25px;
  top: 17px;
  position: absolute;
  width: 25px;
  height: 25px;
  border-radius: 20px;
  background: ${p => p.theme.bg.overlay};
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.Section = styled(T.CM)`  
  ${p => p.textDecoration && `text-decoration: ${p.textDecoration};`}
  text-decoration-color: ${p => p.color || p.theme.txt.primo};
  border-radius: 15px;
  ${p => p.backgroundColour && `background: ${p.theme.bg.overlay};`}
  padding: 12px;
  margin-bottom: 10px;
`;

S.TitleWrap = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.DropdownArrow = styled.View`
  margin-right: 7px;
  ${p => p.isDroppedDown && `transform: rotate(180deg);`}
`;

S.Line = styled.View`
  height: 2px;
  width: 100%;
  background: ${p => p.theme.bg.overlay};
`;

S.MentorCardsWrap = styled.View`
  overflow: hidden;
  ${p => !p.isDroppedDown && 'max-height: 0px;'}
`;

S.InfoBlock = styled.View`
  margin-bottom: 20px;
`;