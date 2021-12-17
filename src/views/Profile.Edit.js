import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import {  Platform } from 'react-native';
import ImagePicker from 'react-native-image-crop-picker';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';

import config from '../../config';
import * as u from '../utils';
import countries from '../utils/countries';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import { TinyButton } from '../components/Button';
import Select from '../components/Select';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';
import Loading from '../components/Loading';


const OPTS_PICKER = {
  cropperCircleOverlay: true,
  width: 600,
  height: 600,
  cropping: true,
  forceJpg: true,
};



const LEVEL = [
  'Analyst',
  'Associate',
  'Manager',
  'Senior Manager',
  'Executive',
];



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
  'Find a mentor',
];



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
  'Life & Wellness',
  'Marketing',
  'Media',
  'Property and Construction',
  'Recruitment and HR',
  'Sport and Tourism',
  'Publishing',
  'Career/Business Coach',
];

const COUNTRIES = countries.map(elm => elm.Name);


export default function Profile() {

  const nav = Navi.useNavigation();
  const [userState, setUserState] = Recoil.useRecoilState(A.userState);
  const [isLoading, setIsLoading] = React.useState();
  const [maybeFileImg, setMaybeFileImg] = React.useState();
  const [jobTitle, setJobTitle] = React.useState(userState.jobTitle);
  const [jobCompany, setJobCompany] = React.useState(userState.jobCompany);
  const [jobLevel, setJobLevel] = React.useState(userState.jobLevel);
  const [jobIndustry, setJobIndustry] = React.useState(userState.jobIndustry);
  const [city, setCity] = React.useState(userState.city);
  const [country, setCountry] = React.useState(userState.country);
  const [goals, setGoals] = React.useState(userState?.goals || '');
  const [instagram, setInstagram] = React.useState(userState.instagram);
  const [website, setWebsite] = React.useState(userState.website);
  const [linkedin, setLinkedin] = React.useState(userState.linkedin);
  const [bio, setBio] = React.useState(userState.bio);
  const subProps = {...userState, imageSrc: maybeFileImg?.path || userState.imageSrc || userState.profileImageUrl};

  return (
    <S.Container>
      {isLoading && <Loading />}
      <BasicHeader name={'Edit profile'}>
        <S.TinyButton
          name={'DONE'}
          isLoading={isLoading}
          onPress={onDone}
        />
      </BasicHeader>
      <S.KeyboardAvoidingView>
        <S.ScrollView>
          <S.InnerContainer>
            <ImageInitials
              {...subProps}
              onPress={onOpenPicker}
              size={'px'}
            />
          </S.InnerContainer>
          <U.Line height={0.5} />
          <TT.H1C>{[userState.firstName, userState.lastName].join(' ')}</TT.H1C>
          <S.Input
            value={jobTitle}
            onChangeText={setJobTitle}
            placeholder={'Job Title'}
          />
          <S.Input
            value={jobCompany}
            onChangeText={setJobCompany}
            placeholder={'Company Name'}
          />
          <S.Input
            value={city}
            onChangeText={setCity}
            placeholder={'City'}
          />
          <Select
            value={country}
            options={COUNTRIES}
            onSelect={(e) => setCountry(e)}
            placeholder={'Country'}
          />
          <S.TextArea
            value={bio}
            onChangeText={setBio}
            placeholder={'About me'}
            multiline={true}
          />
          <Select
            value={jobLevel}
            options={LEVEL}
            onSelect={setJobLevel}
            placeholder={'Job Level'}
          />
          <Select
            value={jobIndustry}
            options={INDUSTRIES}
            onSelect={setJobIndustry}
            placeholder={'Industry'}
          />
          <S.GoalsContainer>
            {!!goals && (
              <S.GoalOptionContainer>
                {goals?.map(getGoal)}
              </S.GoalOptionContainer>
            )}
            <Select
              values={goals || []}
              options={GOALS}
              onSelect={setGoals}
              placeholder={'Add goal...'}
              isMulti={true}
              style={{marginTop: 0, borderTopLeftRadius: 0, borderTopRightRadius: 0}}
            />
          </S.GoalsContainer>
          <S.Input
            value={instagram}
            onChangeText={setInstagram}
            placeholder={'Instagram'}
            autoCapitalize={'none'}
          />
          <S.Input
            value={website}
            onChangeText={setWebsite}
            placeholder={'Website'}
            autoCapitalize={'none'}
          />
          <S.Input
            value={linkedin}
            onChangeText={setLinkedin}
            placeholder={'Linkedin'}
            autoCapitalize={'none'}
          />
        </S.ScrollView>
      </S.KeyboardAvoidingView>
    </S.Container>
  );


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


  async function onOpenPicker() {

    const file = await ImagePicker.openPicker(OPTS_PICKER);
    setMaybeFileImg(file);
 }


  async function onDone() {


    setIsLoading(true);
    const maybeRes = maybeFileImg ? await f.upload(maybeFileImg) : undefined;
    const profileImageUrl = maybeRes ? `${f.baseImage}/${maybeRes.name}_800x800?alt=media` : subProps.imageSrc;
    const location = (city ? city + ', ' : '') + country;

    const payload = u.clean({
      imageSrc: profileImageUrl,
      profileImageUrl,
      jobTitle,
      jobCompany,
      jobLevel,
      jobIndustry,
      city,
      country,
      location,
      goals,
      bio,
      instagram,
      website,
      linkedin,
   });


    await f.patch('users', userState.id, payload);
    const newUserState = await f.get('users', userState.id);
    await f.authUpdate({ photoURL: profileImageUrl });
    const token = await f.getAccessToken();
    const opts = {headers: {authorization: `Bearer ${token}`}};
    await fetch(`${config.BASE_PATH}/api/user.firebase`, opts);


    await analytics().logEvent('User', {
      action: 'Edit Profile',
      label: 'Update contact details',
    });

    await u.pause(1000);
    setUserState(newUserState);
    setIsLoading(false);
    nav.goBack();
 }
}



const S = {};

S.Container = styled.View`
  flex: 1;
`;

S.TinyButton = styled(TinyButton)`
  position: absolute;
  right: 10px;
  width: 80px;
`;

S.ScrollView = styled.ScrollView.attrs(() => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 20,
    paddingBottom: 30,
    paddingHorizontal: 15,
  }],
}))`

`;

S.KeyboardAvoidingView = styled.KeyboardAvoidingView.attrs(() => ({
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



const TT = {};

TT.CXL = styled(T.CXL).attrs(() => ({
  opacity: 0.3,
}))`
  font-size: 16px;
`;

TT.H1C = styled(T.H1C)`
  text-align: center;
`;
