import React from 'react';
import * as Recoil from 'recoil';
import axios from 'axios';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import * as Sentry from '@sentry/react-native';
import { Dimensions, StyleSheet } from 'react-native';
import FastImage from 'react-native-fast-image';

import { BasicHeader } from '../components/Header';
import config from '../../config';
import * as firebase from '../utils/firebase';
import * as I from '../components/Icons';
import * as A from '../atoms';
import * as T from '../components/Typography';
import * as U from '../components/Utils';
import * as u from '../utils';
import Button from '../components/Button';
import ProgressBar from '../components/ProgressBar';
import RadioInput from '../components/RadioInput';
import CheckboxInput from '../components/CheckboxInput'
import MMTextImage from '../assets/images/MM_marketing.png';
import MMFacesImage from '../assets/images/MM_faces.png';

const WIDTH = Dimensions.get('window').width;

let userAnswers = {};

export default function MentorMatchingFeedback(props) {

  const nav = Navi.useNavigation();
  const params = props.route.params;
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const [ currentPage, setCurrentPage ] = React.useState(0);
  const [ movePageBack, setMovePageBack ] = React.useState(false);
  const [ mentorships, setMentorships ] = Recoil.useRecoilState(A.mentorshipList);  

  const mentorshipId = params.id;
  const status = params.status;
  const [currentMentorship, setCurrentMentorship] = React.useState();
  
  const pages = [
    <Sessions key='sessions'/>,
    <Learned key='learned'/>,
    <Improve key='improve'/>,
    <Feedback key='feedback'/>,
    <Interest key='interest'/>,
    <Comments key='comments'/>,
    <Finished key='finished'/>,
  ];

  React.useEffect(() => {
    let currMentorship;
    currMentorship = mentorships.active?.filter(m => m.id === mentorshipId);
    if (!currMentorship) currMentorship = mentorships[status]?.filter(m => m.id === mentorshipId);
    setCurrentMentorship(currMentorship);
  }, []);

  return (
    <S.Container>
      <BasicHeader name={'Your mentorship'} />
      <S.Content currentPage={currentPage}>
        {currentPage < pages.length &&
          <ProgressBar progress={currentPage * (100 / pages.length + 5)} complete={currentPage === pages.length - 1}/>
        }
        <U.Space height={10} />
        {pages[currentPage]}
      </S.Content>
    </S.Container>
  );
  

  function NavButtons(props) {
    let isFinal = false;
    if (currentPage === 5) isFinal = true;
    
    return (
      <S.ButtonWrap justify={props.justify}>
        {props.backButton ? 
          <S.IconWrapper onPress={() => onClickPage(-1)}>
            <I.ShortArrow size={20}/> 
            <><T.CM>Back</T.CM></>
          </S.IconWrapper>
          : <S.IconWrapper/>
        }
        <S.Stack>
          <S.Button 
            onPress={() => onClickPage(+1, props.data, isFinal)} 
            disabled={props.data?.feedback ? props.data?.feedback?.length === 0 : !props.data}
            type="submit"
            >
            {isFinal ? 'Submit' : 'Continue'}
          </S.Button>
            {props.canSkip && 
              <S.Skip onPress={() => onClickPage(+1, props.data, props.isFinal)} >
                Skip
              </S.Skip>
            }
          </S.Stack>
      </S.ButtonWrap>
    );

    function onClickPage(calc, data, isFinal) {
      setCurrentPage(currentPage+calc);
      if (calc === -1) setMovePageBack(true);
      if (data) Object.assign(userAnswers, data);
      if (isFinal) onSubmit();
    }

    async function onSubmit() {
      try {

        const body = u.clean({
          mentorshipId,
          status,
          userAnswers,
        });

        const PATH_URL = config.BASE_PATH + '/api/mentorship.conclude';
        const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
        const res = await axios.post(`${PATH_URL}`, body, opts);

        const newMentorships = {...mentorships}
        const newPast = mentorships[status].concat(params);
        const newActive = mentorships.active.filter(m => m.id !== mentorshipId);
        newMentorships[status] = newPast;
        newMentorships.active = newActive;
        setMentorships(newMentorships);

      } catch(err) {
        console.error(err);
        Sentry.captureException(err);
      }
    }
  }

  function Sessions() {

    const [ sessions, setSessions ] = React.useState(userAnswers.sessions || '');
    const radioOptions = [
      {title: "Great", name: 'great'},
      {title: "Okay", name: 'okay'},
      {title: "Not so great", name: 'poor'},
      {title: "I didn't have any sessions", name: 'none'},
    ];
    setMovePageBack(false);

    return (
      <S.TextWrap>
        <T.H3>How were your mentorship sessions?</T.H3>
        <U.Space height={15} />
        <RadioInput radioOptions={radioOptions} selectedOption={sessions} onSelect={e => setSessions(e)}/>
        <T.CM>
          The other person will not see this feedback - this is for AllBright to improve the service.
        </T.CM>
        <NavButtons data={sessions ? {sessions} : ''}/>
      </S.TextWrap>
    );
  }

  function Learned() {  
    const [ whatILearned, setWhatILearned ] = React.useState(userAnswers.whatILearned || '');
  
    setMovePageBack(false);
  
    return (
      <>
        <S.TextWrap>
          {status ==='cancelled' ? <T.H3>What are your main reasons for ending your mentorship early?</T.H3> :
          <T.H3>What are your key takeaways?</T.H3>}
          <U.Space height={15} />
          <S.TextArea
            multiline={true}
            onChangeText={txt => setWhatILearned(txt)}
            placeholder={status ==='cancelled' ? 'Reasons...' : 'Takeaways...'}
            value={whatILearned}
          />
          <T.CM>
            This feedback will be shared with the other person.
          </T.CM>
          <NavButtons backButton data={whatILearned ? {whatILearned} : ''}/>
        </S.TextWrap>
      </>
    );
  }

  function Improve() {  

    const [ whatCouldImprove, setWhatCouldImprove ] = React.useState(userAnswers.whatCouldImprove || '');
  
    setMovePageBack(false);
  
    return (
      <>
        <S.TextWrap>
          <T.H3>How could your experience have been improved?</T.H3>
          <U.Space height={15} />
          <S.TextArea
            multiline={true}
            onChangeText={txt => setWhatCouldImprove(txt)}
            placeholder={'Improvements...'}
            value={whatCouldImprove}
          />
          <T.CM>
            This feedback will be shared with the other person.
          </T.CM>
          <NavButtons backButton data={whatCouldImprove ? {whatCouldImprove} : ''}/>
        </S.TextWrap>
      </>
    );
  }

  function Feedback() {

    const [ feedback, setFeedback ] = React.useState(userAnswers.feedback || []);

    const checkboxOptions = [
      {title: "I found it useful", name: 'useful'},
      {title: "I needed more guidance from AllBright on what to do", name: 'neededGuidance'},
      {title: "I would like a more structured session", name: 'neededStructure'},
      {title: "I didn't feel that the matching was very accurate", name: 'neededMatching'},
    ];

    setMovePageBack(false);

    function onSelect(option) {
      feedback.includes(option) ? setFeedback(feedback.filter(e => e !== option)) : setFeedback([...feedback, option]);
    }

    return (
      <S.TextWrap>
        <T.H3>What feedback do you have for AllBright on your experience?</T.H3>
        <U.Space height={15} />
        <CheckboxInput checkboxOptions={checkboxOptions} selectedOptions={feedback} onSelect={e => onSelect(e)}/>
        <T.CM>
          The other person will not see this feedback - this is for AllBright to improve the service.
        </T.CM>
        <NavButtons backButton data={feedback ? {feedback} : ''}/>
      </S.TextWrap>
    );
  }

  function Interest() {

    const [ interest, setInterest ] = React.useState(userAnswers.interest || '');

    const radioOptions = [
      {title: "Yes, with the same person", name: 'yes with same mentor'},
      {title: "Yes, with another person", name: 'yes with different mentor'},
      {title: "Not for now", name: 'needed structure'},
    ];

    setMovePageBack(false);

    return (
      <S.TextWrap>
        <T.H3>Would you be interested in doing it again?</T.H3>
        <U.Space height={15} />
        <RadioInput radioOptions={radioOptions} selectedOption={interest} onSelect={e => setInterest(e)}/>
        <T.CM>
          The other person will not see this feedback - this is for AllBright to improve the service.
        </T.CM>
        <NavButtons backButton data={interest ? {interest} : ''}/>
      </S.TextWrap>
    );
  }

  function Comments() {  

    const [ comments, setComments ] = React.useState(userAnswers.comments || '');
  
    if (movePageBack) setCurrentPage(currentPage - 1);
    setMovePageBack(false);
  
    return (
      <S.TextWrap>
        <T.H3>Any additional comments?</T.H3>
        <U.Space height={15} />
        <S.TextArea
          multiline={true}
          onChangeText={txt => setComments(txt)}
          placeholder={'Comments...'}
          value={comments}
        />
        <T.CM>
          The other person will not see this feedback - this is for AllBright to improve the service.
        </T.CM>
        <NavButtons backButton data={comments ? {comments} : ''}/>
      </S.TextWrap>
    );
  }

  function Finished() {
    const [isLoading, setIsLoading] = React.useState(false);

    return(
      <>
        <S.CentreWrap>
          <S.TextWrap >
            <T.H1C textAlign='center'>Thank you</T.H1C>
            <U.Space height={25} />
            <T.CMX textAlign='center'>
              Your comments will help AllBright shape the future of this service 
              and provide a better experience for our Sisterhood.
            </T.CMX>
            <U.Space height={25} />
          </S.TextWrap>
        </S.CentreWrap>

        {!userState.isMentor ? 
        <>
          <S.Section>
            <S.CentreWrap>
              <T.CMX weight={'bold'} letterSpacing={5}>Level up</T.CMX>
              <U.Space height={15} />
              <T.H1C>Pay it forward</T.H1C>
              <U.Space height={25} />
              <T.CMX textAlign='center'>Why not pay it forward and become a mentor to someone else? You may have 
                learned from your experience ways in which you could be a great mentor to another 
                – perhaps you’re just the right person someone out there is looking for!</T.CMX>
              <U.Space height={25} />
              <S.Button isLoading={isLoading} onPress={() => becomeMentor()}>Become a mentor</S.Button>
            </S.CentreWrap>
          </S.Section>
          <FastImage style={SS.img} source={MMTextImage} />
        </>
        : null}

        {currentMentorship[0]?.mentor === userState.id ? 
        <>
        <S.Section>
          <S.CentreWrap>
            <T.CMX weight={'bold'} letterSpacing={5}>Another round</T.CMX>
            <U.Space height={15} />
            <T.H1C>Enjoyed mentoring?</T.H1C>
            <U.Space height={25} />
            <T.CMX textAlign='center'>If you got something useful out of it (or even if you didn’t), or just enjoyed 
              meeting someone new – why not update your Mentorship profile to let potential Mentees know about your new experiences. </T.CMX>
            <U.Space height={25} />
            <S.Button onPress={() => nav.navigate('MentorMatchingProfile')}>Update your profile</S.Button>
          </S.CentreWrap>
        </S.Section>
        </>
        : 
        <>
        <S.Section>
          <S.CentreWrap>
            <T.CMX weight={'bold'} letterSpacing={5}>Another round</T.CMX>
            <U.Space height={15} />
            <T.H1C>Enjoyed your mentorship?</T.H1C>
            <U.Space height={25} />
            <T.CMX textAlign='center'>If you got something useful out of it (or even if you didn’t), or just enjoyed 
              meeting someone new – why not go back to Find a Mentor and see who else might be suited 
              to you? You can even change your skills and interests to see if you might learn something different. </T.CMX>
            <U.Space height={25} />
            <S.Button onPress={() => nav.navigate('Connect', { screen: 'Mentor matching'})}>Find a new mentor</S.Button>
          </S.CentreWrap>
        </S.Section>
        </>
        }
        <FastImage style={SS.img} source={MMFacesImage} />
        <U.Space height={30} />
        <S.Button isSecondary onPress={() => nav.navigate('MentorMatchingProfile')}>Continue to profile</S.Button>
        <U.Space height={100} />
      </>
    );

    async function becomeMentor() {
      setIsLoading(true);
      const PATH_URL = config.BASE_PATH + '/api/user.update-firestore';
      const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
      const res = await axios.post(`${PATH_URL}`, {isMentor: true}, opts);
      setUserState(res.data);      
      nav.navigate('MentorMatchingProfile', { screen: 'Mentor'})
    }
  }
}

const SS = StyleSheet.create({
  img: {
    width: WIDTH-40,
    height: WIDTH-40,
    marginLeft: 15,
    marginRight: 15,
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
  padding: ${p => p.currentPage === 6 ? 0 : 40}px 0 0 0;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

S.TextWrap = styled.View`
  width: 100%;
  display: flex;
  flex-direction: column;
  padding: 0 20px;
  margin: 10px 0;
`;

S.Stack = styled.View`
  display: flex;
  flex-direction: column;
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

S.Button = styled(Button)`
  width: 150px;
  ${p => p.isFirst && `align-self: flex-end;`}
`;

S.ButtonWrap = styled.View`
  width: 100%;
  margin: 30px 0 0 0;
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
  :hover {
    cursor: pointer;
  }
`;

S.CentreWrap = styled.View`
  align-items: center;
  justify-content: center;
`;

S.ProgressBlock = styled.View`
  display: flex;
  flex-direction: row;
  width: 315px;
  border-radius: 8px;
  background-color: #F2E7DF;
  padding: 20px;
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

S.Skip = styled(T.CM)`
  margin-top: 5px;
  text-decoration: underline;
  text-decoration-color: ${p => p.color || p.theme.txt.primo};
`;

S.Section = styled.View`
  background-color: ${p => p.theme.bg.overlay};
  margin: 0 20px 0;
  padding: 40px 35px 60px;
`;