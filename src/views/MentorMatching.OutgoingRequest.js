import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Sentry from '@sentry/react-native';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';
import axios from 'axios';

import * as firebase from '../utils/firebase';
import * as u from '../utils';
import * as s from '../utils/stream';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import config from '../../config';
import Button from '../components/Button';
import ImageInitials from '../components/ImageInitials';

const NOTCH = DeviceInfo.hasNotch();
const IMG_HEIGHT = 100;


export default function MentorRequest(props) {

  const nav = Navi.useNavigation();
  const params = props.route.params;
  const [ mentorships, setMentorships ] = Recoil.useRecoilState(Atoms.mentorshipList);
  const [ currInfo, setCurrInfo ] = React.useState(params || {});
  const [ message, setMessage ] = React.useState('');
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ buttonText, setButtonText ] = React.useState('Send request');
  const [ errorMsg, setErrorMsg ] = React.useState();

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
        <T.H4>Mentor request</T.H4>
        <U.Space height={10} />
        <T.CS>You’ve chosen a potential match! You only get 3 mentorship requests at once, so let them know why you want them to be your mentor and why they should choose you.</T.CS>
        <U.Space height={20} />
        <T.H4>Introduce yourself</T.H4>
        <S.TextArea
          multiline={true}
          onChangeText={txt => setMessage(txt)}
          placeholder={'Your request will be shown to your chosen mentor.'}
          value={message}
        />
        <U.Space height={20} />
        <Button 
          disabled={!message} 
          isLoading={isLoading}
          onPress={() => onRequest()}>
          {buttonText}</Button>
          <T.CM>{errorMsg}</T.CM>
      </S.ScrollView>
    </S.Container>
  );


  async function onInit() {

    const data = await firebase.get('users', params);
    setCurrInfo(data);
  }


  function onBack() {
    props.navigation.goBack();
  }

  async function onRequest() {
    
    setIsLoading(true);
    setErrorMsg('');
    
    try {
      const PATH_URL = config.BASE_PATH + '/api/mentorship.request';
      const opts = {headers: {authorization: `Bearer ${await firebase.getAccessToken()}`}};
      const res = await axios.post(`${PATH_URL}`, {mentorId: currInfo.id, message}, opts);

      const newMentorships = {...mentorships}
      const newPending = mentorships.pending.concat(res.data.mentorship);
      newMentorships.pending = newPending;
      setMentorships(newMentorships)

      if (res.data.err === 'max requests exceeded') setErrorMsg(`You've already sent the maximum number of mentor requests. Please review your pending requests on your Mentee profile.`)
      else if (res.data.err === 'duplicate request') setErrorMsg(`You've already requested this mentor!`)
      else {
        const activity = {
          verb: 'mentorRequest',
          object: message,
        };
        const client = await s.connect();
        const mentorNotifications = client.feed('notification', currInfo.id);
        await mentorNotifications.addActivity(activity);

        setButtonText('Request sent!');
        await u.pause(1500);
       props.navigation.goBack();
      }      
    } catch (err) {
      setIsLoading(false);
      Sentry.captureException(err);
      console.log('ERR', err);
    }
    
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

S.IconWrapper = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  width: 40px;
  height: 40px;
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
