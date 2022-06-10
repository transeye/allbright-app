import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';
import axios from 'axios'
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';

import config from '../../config';
import * as Atoms from '../atoms';
import * as firebase from '../utils/firebase';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import { BasicHeader } from '../components/Header';
import TabsHeader from '../components/TabsHeader';
import Button from '../components/Button';
import MyMentorProfile from './MentorMatching.MyMentorProfile';
import MyMenteeProfile from './MentorMatching.MyMenteeProfile';
import MyResources from './MentorMatching.MyResources';


const Top = createMaterialTopTabNavigator();


export default function Profile(props) {

  const nav = Navi.useNavigation();
  const [userState] = Recoil.useRecoilState(Atoms.userState);
  const [ mentorshipList, setMentorshipList ] = Recoil.useRecoilState(Atoms.mentorshipList);

  const isBoarded = (userState.isMentee || userState.isMentor) && userState.isPaid;

  React.useEffect(() => { onInit(); }, []);
  
  return (
    <S.ScrollView>
      <S.Container>
        <BasicHeader {...props} name={'My Mentorship'} />
        {!isBoarded ? <Redirect /> :
            <Top.Navigator {...getSubProps()}>
              <Top.Screen name="Mentor" component={MyMentorProfile} />
              <Top.Screen name="Mentee" component={MyMenteeProfile} />
              <Top.Screen name="Resources" component={MyResources} />
            </Top.Navigator>
      }
      </S.Container>
    </S.ScrollView>
  );


  function Redirect() {
  
    return (
      <S.Section>
        <U.Space height={30} />
        <T.CL>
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

  async function onInit() {
    const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
    const {data: mentorships} = await axios.get(`${config.BASE_PATH}/api/mentorship.list`, opts);  
    setMentorshipList({...mentorships});
  }

  function getSubProps() {
        
    const TABS = [
      'Mentor',
      'Mentee',
      'Resources',
    ];

    return {
      initialRouteName: 'Mentor',
      tabBar: subProps => (<TabsHeader {...subProps} tabs={TABS} />),
    };
  }

}


const S = {};

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
}))`

`;

S.Container = styled.View`
  flex: 1;
  padding: 0 0 30px 0;
`;

S.Section = styled.View`
  padding: 10px 15px;
  margin-top: 20px;
`;