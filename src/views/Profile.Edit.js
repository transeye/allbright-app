import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { StyleSheet, Platform, TouchableWithoutFeedback } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import FastImage from 'react-native-fast-image';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';

import config from '../../config';
import * as c from '../constants';
import * as f from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import Button, { TinyButton } from '../components/Button';
import Select from '../components/Select';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';
import Example from '../assets/images/41.png';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();
const IMG_HEIGHT = 120;


/**
 *
 *
 *
 */
const LEVEL = [
  'Analyst',
  'Associate',
  'Manager',
  'Senior Manager',
  'Executive',
];


/**
 *
 *
 *
 */
const GOALS = [
  'Looking for a new role',
  'Expand my network',
  'Start my own business',
  'Grow my business',
  'Raising capital',
  'Make new friends',
  'Explore new industries',
  'Learn new skills',
  'Become more confident',
  'Get a promotion',
  'Navigate the work ecosystem',
  'Connect with other parents',
  'Raise my hand more',
  'Find a mentee',
  'Pay it forward to the sisterhood',
  'Connect with other founders',
  'Build a support system',
  'Find a mentor'
];


/**
 *
 *
 *
 */
const INDUSTRIES = [
  'Accounting and Finance',
  'Advertising and PR',
  'Business Consultancy and Management',
  'Charity and Volunteer Work',
  'CPG',
  'Creative Arts and Design',
  'Digital',
  'Education',
  'Energy and Utilities',
  'Engineering and Manufacturing',
  'Environmental and Agricultural',
  'Fashion',
  'Food and Beverage',
  'GLAM',
  'Government',
  'Healthcare',
  'Hospitality and Events Management',
  'Information Technology',
  'Law',
  'Law Enforcement and Security',
  'Leisure',
  'Marketing',
  'Media',
  'Property and Construction',
  'Recruitment and HR',
  'Sport and Tourism',
  'Publishing',
  'Career/Business Coach',
];



/**
 *
 *
 *
 */
export default function Profile(props) {

  const [ userState, setUserState ] = Recoil.useRecoilState(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState();
  const [ jobTitle, setJobTitle ] = React.useState();
  const [ companyName, setCompanyName ] = React.useState();
  const [ location, setLocation ] = React.useState();
  const [ aboutMe, setAboutMe ] = React.useState();
  const [ jobLevel, setJobLevel ] = React.useState();
  const [ industry, setIndustry ] = React.useState();
  const [ goals, setGoals ] = React.useState(userState?.goals);
  const [ instagram, setInstagram ] = React.useState();
  const [ website, setWebsite ] = React.useState();
  const [ linkedin, setLinkedin ] = React.useState();

  return (
    <S.Container>
      <BasicHeader name={'Edit profile'}>
        <S.TinyButton onPress={onDone} name={'DONE'} />
      </BasicHeader>
      <S.KeyboardAvoidingView>
        <S.ScrollView>
          <S.InnerContainer>
            <ImageInitials size={'px'} {...userState} />
            <U.Space height={10} />
            <T.H2 style={{textAlign: 'center'}}>
              {userState?.name}
            </T.H2>
          </S.InnerContainer>
          <U.Line height={0.5} />
          <S.Input
            value={jobTitle}
            onChangeText={txt => setJobTitle(txt)}
            placeholder={'Job Title'}
          />
          <S.Input
            value={companyName}
            onChangeText={txt => setCompanyName(txt)}
            placeholder={'Company Name'}
          />
          <S.Input
            value={location}
            onChangeText={txt => setLocation(txt)}
            placeholder={'Location'}
          />
          <S.TextArea
            value={aboutMe}
            onChangeText={txt => setAboutMe(txt)}
            placeholder={'About me'}
            multiline={true}
          />
          <Select
            value={jobLevel}
            options={LEVEL}
            onSelect={txt => setJobLevel(txt)}
            placeholder={'Job Level'}
          />
          <Select
            value={industry}
            options={INDUSTRIES}
            onSelect={txt => setIndustry(txt)}
            placeholder={'Industry'}
          />
          <S.GoalsContainer>
            {goals && (
              <S.GoalOptionContainer>
                {goals?.map(getGoal)}
              </S.GoalOptionContainer>
            )}
            <Select
              values={goals ?? []}
              options={GOALS}
              onSelect={opts => setGoals(opts)}
              placeholder={'Add goal...'}
              isMulti={true}
              style={{marginTop: 0}}
            />
          </S.GoalsContainer>
          <S.Input
            value={instagram}
            onChangeText={txt => setInstagram(txt)}
            placeholder={'Instagram'}
            autoCapitalize={'none'}
          />
          <S.Input
            value={website}
            onChangeText={txt => setWebsite(txt)}
            placeholder={'Website'}
            autoCapitalize={'none'}
          />
          <S.Input
            value={linkedin}
            onChangeText={txt => setLinkedin(txt)}
            placeholder={'Linkedin'}
            autoCapitalize={'none'}
          />
        </S.ScrollView>
      </S.KeyboardAvoidingView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getGoal(elm) {

    const onRemoveCurr = () => {
      const noElm = e => e !== elm;
      setGoals(goals.filter(noElm));
    };

    return (
      <S.GoalOption key={elm} onPress={onRemoveCurr}>
        <T.CMX weight={'bold'} color={'white'}>
          {elm}
        </T.CMX>
      </S.GoalOption>
    );
  }

  /**
   *
   *
   *
   */
  async function onDone() {

    const payload = u.clean({
      jobTitle,
      companyName,
      location,
      aboutMe,
      jobLevel,
      industry,
      goals,
      instagram,
      website,
      linkedin,
    });

    console.log(`payload`, JSON.stringify(payload, null, 2));
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.TinyButton = styled(TinyButton)`
  position: absolute;
  right: 10px;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 15,
  }]
}))`

`;

S.KeyboardAvoidingView = styled.KeyboardAvoidingView.attrs(props => ({
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
`;

S.InnerContainer = styled.View`
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 10px;
`;

S.Input = styled.TextInput`
  height: 50px;
  font-family: 'HK Grotesk';
  margin-top: 10px;
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.primo};
  border: 0.5px solid ${p => p.theme.bg.due};
  border-radius: 4px;
  padding-left: 15px;
`;

S.TextArea = styled.TextInput.attrs(p => ({
  placeholderTextColor: p.theme.isDark ? 'rgba(185, 185, 187, 0.5)' : 'rgba(65, 65, 67, 0.5)',
}))`
  font-family: 'HK Grotesk';
  margin-top: 10px;
  min-height: 130px;
  border-width: 0.5px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
  border-radius: 4px;
  padding: 10px 15px;
  font-size: 16px;
`;

S.GoalsContainer = styled.View`
  margin-top: 10px;
`;

S.GoalOptionContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: flex-start;
  flex-wrap: wrap;
  background: ${p => p.theme.bg.primo};
  border: 0.5px solid ${p => p.theme.bg.due};
  border-radius: 4px;
  border-bottom-width: 0px;
  border-bottom-left-radius: 0px;
  border-bottom-right-radius: 0px;
  padding: 0px 0px 10px 10px;
`;

S.GoalOption = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 10px 10px;
  border-radius: 20px;
  background: rgb(6, 189, 182);
  border: 0.5px solid rgba(6, 189, 182, 0.3);
  margin: 10px 10px 0px 0px;
`;

S.GoalAddOption = styled.TouchableOpacity`
  height: 50px;
  background: ${p => p.theme.bg.primo};
  border: 0.5px solid ${p => p.theme.bg.due};
  padding: 0px 15px;
  border-radius: 4px;
  border-top-left-radius: 0px;
  border-top-right-radius: 0px;
  display: flex;
  flex-direction: row;
  justify-content: space-between;
  align-items: center;
`;


/**
 *
 *
 *
 */
const TT = {};

TT.CXL = styled(T.CXL).attrs(p => ({
  opacity: 0.3,
}))`
  font-size: 16px;
`;
