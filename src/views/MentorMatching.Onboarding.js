import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import { StyleSheet } from 'react-native';
import * as Sentry from '@sentry/react-native';
import FastImage from 'react-native-fast-image';
import axios from 'axios';

import { BasicHeader } from '../components/Header';
import config from '../../config';
import * as firebase from '../utils/firebase';
import * as I from '../components/Icons';
import * as A from '../atoms';
import * as T from '../components/Typography';
import * as U from '../components/Utils';
import * as u from '../utils';
import MMImage from '../assets/images/MM_modal.png';
import {DropdownInput, DropdownSelect} from '../components/Dropdown';
import Button from '../components/Button';
import ProgressBar from '../components/ProgressBar';
import RadioInput from '../components/RadioInput';
import SKILLS from '../utils/skills';

const skills = [...new Set([].concat.apply([], Object.values(SKILLS)).sort())];

const userAnswers = {}

export default function MentorMatchingOnboarding() {

  const nav = Navi.useNavigation();
  const [userState, setUserState] = Recoil.useRecoilState(A.userState);
  const [ currentPage, setCurrentPage ] = React.useState(0);
  const [ movePageBack, setMovePageBack ] = React.useState(false);

  const pages = [
    <WelcomePage key='welcomePage'/>,
    <Mentorship key='mentorship'/>,
    <Expertise key='expertise'/>,
    <Develop key='develop'/>,
    <Finished key='finished'/>,
  ];


  return (
    <S.Container>
      <BasicHeader name={'Your mentorship'} />
      <S.Content>
        <U.Space height={20} />
        {currentPage > 0 && currentPage < pages.length - 1 &&
          <ProgressBar progress={currentPage * (100 / pages.length + 5)} complete={currentPage === pages.length - 1}/>
        }
        {pages[currentPage]}
      </S.Content>
    </S.Container>
  );

  function WelcomePage() {
  
    return (
      <>
        <FastImage style={SS.img} source={MMImage} />
        <S.TextWrap>
          <T.H3 textAlign='center'>Welcome to Mentor Matching</T.H3>
          <U.Space height={15} />
          <T.CM textAlign='center'>Start your mentorship journey by creating your profile.</T.CM>
          <U.Space height={10} />
          <NavButtons justify='center'/>
        </S.TextWrap>
      </>
    );
  }
  

  function NavButtons(props) {
    let isFinal = false;
    if (userAnswers.mentorshipIntent === 'mentor' && currentPage === 2) isFinal = true;
    else if (['mentee', 'both'].includes(userAnswers.mentorshipIntent) && currentPage === 3) isFinal = true;
    
    return (
      <S.ButtonWrap justify={props.justify}>
        {props.backButton && 
          <S.IconWrapper onPress={() => onClickPage(-1)}>
          <I.ShortArrow size={20}/> 
            <><T.CM>Back</T.CM></>
          </S.IconWrapper>
        }
        <S.Button 
          onPress={() => onClickPage(+1, props.data, isFinal)} 
          disabled={props.backButton && !props.data}
          type="submit"
        >
        {isFinal ? 'Submit' : 'Continue'}
        </S.Button>
      </S.ButtonWrap>
    );

    function onClickPage(calc, data) {
      setCurrentPage(currentPage+calc);
      if (calc === -1) setMovePageBack(true);
      if (data) Object.assign(userAnswers, data);
      if (isFinal) onSubmit();
    }

    async function onSubmit() {
    
      try {
        const isMentor = ['mentor', 'both'].includes(userAnswers.mentorshipIntent);
        const isMentee = ['mentee', 'both'].includes(userAnswers.mentorshipIntent);
        const userData = u.clean({
          isMentor,
          isMentee,
          mentorSkills: userAnswers.expertise,
          menteeSkills: userAnswers.development,
        });
        const PATH_URL = config.BASE_PATH + '/api/user.update-firestore';

        const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
        const res = await axios.post(`${PATH_URL}`, userData, opts);
        setUserState(res.data);      
        if (isMentee && !userState.recommendedMentors) {
          const PATH_URL = config.BASE_PATH + '/api/mentorship.recommendations';
          const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
          axios.post(`${PATH_URL}`, {menteeId: userState.id}, opts);
        }
      } catch(err) {
        console.error(err)
        Sentry.captureException(err);
      }
    }
  }

  function Mentorship() {
    const [ mentorshipIntent, setMentorshipIntent ] = React.useState(userAnswers.mentorshipIntent || '')
    const radioOptions = [
      {title:'Mentoring others', name: 'mentor'}, 
      {title: 'Finding a mentor', name: 'mentee'}, 
      {title: 'Both', name: 'both'}
    ];
    setMovePageBack(false);

    return (
      <S.TextWrap>
        <T.H3>What are you most interested in?</T.H3>
        <U.Space height={15} />
        <RadioInput radioOptions={radioOptions} selectedOption={mentorshipIntent} onSelect={e => setMentorshipIntent(e)}/>
        <NavButtons backButton data={mentorshipIntent ? {mentorshipIntent} : ''}/>
      </S.TextWrap>
    );
  }

  function Expertise() {  
    const [ expertise, setExpertise ] = React.useState(userAnswers.expertise ?? []);
    const [ isExpertiseOpen, setIsExpertiseOpen ] = React.useState(false);
  
    if (userAnswers.mentorshipIntent === 'mentee') setCurrentPage(currentPage + 1);
    if (userAnswers.mentorshipIntent === 'mentee' && movePageBack) setCurrentPage(currentPage - 1);
    setMovePageBack(false);
  
    return (
      <>
        <DropdownSelect 
          title={'My Expertise'} 
          types={skills} 
          setType={addExpertise} 
          isTypesOpen={isExpertiseOpen} 
          setIsTypesOpen={() => setIsExpertiseOpen(!isExpertiseOpen)}/>
        <S.TextWrap>
          <T.H3>What could you teach as a mentor?</T.H3>
          <U.Space height={15} />
          <T.CM>Pick three key areas of expertise you could help your mentee with.</T.CM>
          <U.Space height={15} />
          <T.CL weight={'bold'} opacity={1}>The more skills you list, the better the match!</T.CL>
          <U.Space height={15} />
          <S.PillsContainer>
            {expertise.map(getPills)}
          </S.PillsContainer>
          <DropdownInput hint={'Select 3 skills...'} disabled={expertise.length === 3} setIsTypesOpen={() => setIsExpertiseOpen(!isExpertiseOpen)}/>
          <S.HintText>
            If you can't find your area of expertise, please let us 
            know once you've completed your profile. In the meantime, 
            simply choose the closest match.
          </S.HintText>
          <U.Space height={15} />
          <NavButtons backButton data={expertise.length > 0 ? {expertise} : ''}/>
        </S.TextWrap>
      </>
    );

    function getPills(option) {
      return (
        <S.Pill onPress={() => removeOption(option, setExpertise)} key={option}>
          <T.CL>{option}</T.CL>
          <U.Space width={10}/>
          <I.Close/>
        </S.Pill>
      );
    }

    function addExpertise(skill) {
      if (!expertise?.includes(skill) && expertise?.length < 3) return setExpertise([...expertise, skill]);
    }
  
    function removeOption(option, setState) {
      setState((state) => state.filter(ele => ele !== option))
    }
  }

  function Develop() {  
    const [ development, setDevelopment ] = React.useState(userAnswers.development ?? []);
    const [ isDevelopmentOpen, setIsDevelopmentOpen ] = React.useState(false);
  
    if (userAnswers.mentorshipIntent === 'mentor') setCurrentPage(currentPage + 1);
    if (userAnswers.mentorshipIntent === 'mentor' && movePageBack) setCurrentPage(currentPage - 1);
    setMovePageBack(false);
  
    return (
      <>
        <DropdownSelect 
          title={'Select skills'} 
          types={skills} 
          setType={addDevelopment} 
          isTypesOpen={isDevelopmentOpen} 
          setIsTypesOpen={() => setIsDevelopmentOpen(!isDevelopmentOpen)}/>
        <S.TextWrap>
          <T.H3>What would you like to learn as a mentee?</T.H3>
          <U.Space height={15} />
          <T.CM>Pick three key areas of expertise you’d like to develop.</T.CM>
          <U.Space height={15} />
          <T.CL weight={'bold'} opacity={1}>The more skills you list, the better the match!</T.CL>
          <U.Space height={15} />
          <S.PillsContainer>
            {development.map(getPills)}
          </S.PillsContainer>
          <DropdownInput hint={'Select 3 skills...'} disabled={development.length === 3} setIsTypesOpen={() => setIsDevelopmentOpen(!isDevelopmentOpen)}/>
          <S.HintText>
            If you can't find your area of expertise, please let us 
            know once you've completed your profile. In the meantime, 
            simply choose the closest match.
          </S.HintText>
          <U.Space height={15} />
          <NavButtons backButton data={development.length > 0 ? {development} : ''}/>
        </S.TextWrap>
      </>
    );

    function getPills(option) {
      return (
        <S.Pill onPress={() => removeOption(option, setDevelopment)} key={option}>
        <T.CL>{option}</T.CL>
          <U.Space width={10}/>
          <I.Close/>
        </S.Pill>
      );
    }

    function addDevelopment(skill) {
      if (!development?.includes(skill) && development?.length < 3) return setDevelopment([...development, skill]);
    }
  
    function removeOption(option, setState) {
      setState((state) => state.filter(ele => ele !== option))
    }
  }

  function Finished() {
    const toDo = [
      {label: 'Sign up for mentorship', checked: true},
      {label: 'Select three interests', checked: true},
      {label: 'Explore mentorship resources', checked: false},
      {label: 'Get matched!', checked: false},
    ]
    return(
      <S.CentreWrap>
        <I.TickRound size={107}/>
        <T.H1C textAlign='center'>You’re all set.</T.H1C>
        <U.Space height={10} />
        <T.CMX>Access your Mentor Matching profile by navigating to your profile photo. 
          Once matched, we’ll notify you via email and your AllBright account.
          </T.CMX>
        <U.Space height={15} />
        {toDo.map(getToDos)}
        <U.Space height={15} />
        <S.Button width={'315px'} onPress={() => nav.navigate('MentorMatchingProfile')}>Go to Mentoring Profile</S.Button>
      </S.CentreWrap>
    );

    function getToDos(elm) {

      return (
        <S.ProgressBlock>
          <S.TextContainer>
            <T.CM>{elm.label}</T.CM>
          </S.TextContainer>
          <S.CheckedIconWrap isChecked={elm.checked}>
            {elm.checked && <I.TickRound />}
          </S.CheckedIconWrap>
      </S.ProgressBlock>
      );
    }
  }
}

const SS = StyleSheet.create({
  img: {
    width: 250,
    height: 250,
    borderRadius: 250,
  },
});

const S = {};

S.Container = styled.ScrollView`
  flex: 1;
  padding: 0 0 30px 0;
`;

S.BackWrapper = styled.TouchableOpacity`
  z-index: 1;
`;

S.Content = styled.View`
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

S.TextWrap = styled.View`
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 20px 150px;
  margin: 10px 0;
`;

S.Button = styled(Button)`
  width: ${p => p.width || '150px'};
`;

S.ButtonWrap = styled.View`
  width: 100%;
  margin: 10px 0 0 0;
  display: flex;
  flex-direction: row;
  justify-content: ${p => p.justify || 'space-between'};
`;

S.IconWrapper = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  width: 40px;
  height: 40px;
`;

S.PillsContainer = styled.View`
  display: flex;
  flex-wrap: wrap;
  flex-direction: row;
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

S.CentreWrap = styled.View`
  align-items: center;
  justify-content: center;
  margin: auto;
  width: 100%;
  padding: 0 20px;
`;

S.ProgressBlock = styled.View`
  display: flex;
  flex-direction: row;
  width: 315px;
  border-radius: 8px;
  background: ${p => p.theme.bg.overlay}; 
  padding: 15px;
  margin-bottom: 15px;
`;

S.CheckedIconWrap = styled.View`
  width: 26px;
  height: 26px;
  ${(p) => p.isChecked ? '' :
    `border: 2px solid ${p.theme.colours.teal};
    border-radius: 100px;`
  }
`;

S.TextContainer = styled.View`
  width: 90%;
`;

S.HintText = styled(T.CM)`
  color: ${p => p.theme.txt.placeholder};
`;