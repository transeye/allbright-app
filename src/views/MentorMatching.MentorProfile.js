import React from 'react';
import RN from 'react-native';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Sentry from '@sentry/react-native';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';

import * as f from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import Button, { TinyButton } from '../components/Button';
import MentorshipButton from '../components/MentorshipButton';
import ImageInitials from '../components/ImageInitials';

const NOTCH = DeviceInfo.hasNotch();
const IMG_HEIGHT = 100;


export default function MentorProfile(props) {

  const nav = Navi.useNavigation();
  const params = props.route.params;
  const mentorship = params.mentorship;
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ currInfo, setCurrInfo ] = React.useState(params || {});
  const [ isLoading, setIsLoading ] = React.useState(false);

  React.useEffect(() => { onInit(); }, []);



  return (
    <S.Container>
      <S.ScrollView>
        <S.Header>
          <S.IconWrapper onPress={onBack}>
            <I.ShortArrow />
          </S.IconWrapper>
          <T.H1C>{u.trimStr(currInfo?.name, 18)}</T.H1C>
        </S.Header>
        <S.InfoContainer>
          <S.ImageWrapper>
            <ImageInitials size={'tx'} {...currInfo} />
          </S.ImageWrapper>
        </S.InfoContainer>
        <U.Space height={140} />
        {currInfo?.mentorBio?.length > 0 && 
          <>
            <T.H3>Why choose me?</T.H3>
            <U.Space height={10} />
            <T.CM>{currInfo?.mentorBio}</T.CM>  
          </>
        }
        {currInfo?.mentorSkills?.length > 0 && 
          <>
            <U.Space height={30} />
            <T.H3>My expertise</T.H3>
            <U.Space height={5} />
            <T.CS fontStyle={'italic'}>
              These are the skills I'm looking to share.
            </T.CS>
            <U.Space height={5} />
            <Pills skills={currInfo?.mentorSkills}/>
          </>
        }
        {currInfo?.menteeSkills?.length > 0 && 
          <>
            <U.Space height={30} />
            <T.H3>My interests</T.H3>
            <U.Space height={5} />
            <T.CS fontStyle={'italic'}>
              These are the ares I'd like to grow.
            </T.CS>
            <U.Space height={5} />
            <Pills skills={currInfo?.menteeSkills}/>
          </>
        }
        {currInfo?.linkedin?.length > 0 && 
          <>
            <U.Space height={30} />
            <T.H3>LinkedIn</T.H3>
            <U.Space height={10} />
            <T.CM onPress={() => RN.Linking.openURL(currInfo?.linkedin)}>{currInfo?.linkedin}</T.CM>  
          </>
        }
        {currInfo?.jobIndustry && 
          <>
            <U.Space height={30} />
            <T.H3>Industry</T.H3>
            <U.Space height={10} />
            <T.CM>{currInfo?.jobIndustry}</T.CM>  
          </>
        }
        <>
          <U.Space height={30} />
          <T.H3>Country</T.H3>
          <U.Space height={10} />
          <T.CM>{currInfo?.country}</T.CM>  
        </>
        <U.Space height={40} />
        <MentorshipButton disabled={isLoading} isProfile mentorship={mentorship} mentorId={params.mentorId}/>
      </S.ScrollView>
    </S.Container>
  );

  function Pills(props) {

    return (
      <S.PillWrap>
        {props?.skills?.map(skill => <S.Pill key={skill}><T.CS weight={'bold'}>{skill}</T.CS ></S.Pill>)}
      </S.PillWrap>
    );
  }

  async function onInit() {

    const mentorData = await f.get('users', params.mentorId);
    setCurrInfo(mentorData);
  }


  function onBack() {
    props.navigation.goBack();
  }


  function onReport() {

    nav.navigate('Report', { type: 'profile', profile: currInfo });

  }
}


const S = {};

S.Container = styled.View`
  margin-top: ${NOTCH ? 50 : 25}px;
  padding: 0 20px;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingHorizontal: 15,
    paddingBottom: 80,
  }],
}))`
`;

S.Header = styled.View`
  height: 50px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.InfoContainer = styled.View`
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  height: ${IMG_HEIGHT}px;
  border-top-left-radius: 10px;
  border-top-right-radius: 10px;
`;

S.ImageWrapper = styled.View`
  position: absolute;
  bottom: -100px;
  display: flex;
  justify-content: center;
  align-items: center;
  width: 200px;
  height: 200px;
  border-radius: 100px;
  background: ${p => p.theme.bg.base};
`;

S.IconWrapper = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  width: 40px;
  height: 40px;
`;

S.TinyButton = styled(TinyButton)`
  margin-left: auto;
`;

S.PillWrap = styled.View`
  padding: 5px 0 5px 0;
  display: flex;
  flex-direction: row;
  flex-wrap: wrap;
`;

S.Pill = styled.View`
  align-self: flex-start;
  height: 30px;
  background: ${p => p.theme.bg.overlay};
  border-radius: 20px;
  margin: 10px 5px 0 0;
  padding: 0 10px;
  display: flex;
  align-items: center;
  justify-content: center;
`;