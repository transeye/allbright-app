import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import * as Sentry from '@sentry/react-native';
import { StyleSheet, ActionSheetIOS } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as Navi from '@react-navigation/native';
import analytics from '@react-native-firebase/analytics';

import * as f from '../utils/firebase';
import * as u from '../utils';
import * as U from '../components/Utils';
import * as theme from '../components/Theme';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import * as Atoms from '../atoms';
import Button, { TinyButton } from '../components/Button';
import ConnectButton from '../components/ConnectButton';
import ImageInitials from '../components/ImageInitials';



const NOTCH = DeviceInfo.hasNotch();
const IMG_HEIGHT = 100;



const SECTIONS = [
  { key: 'bio',           txt: 'About Me'                       },
  { key: 'jobTitle',      txt: 'Job Title'                      },
  { key: 'jobLevel',      txt: 'Job Level'                      },
  { key: 'jobCompany',    txt: 'Company'                        },
  { key: 'jobIndustry',   txt: 'Industry'                       },
  { key: 'city',          txt: 'City'                           },
  { key: 'country',       txt: 'Country'                        },
  { key: 'talkToMeAbout', txt: 'Talk to me about'               },
  { key: 'contentTags',   txt: 'My Interests'                   },
  { key: 'instagram',     txt: 'Instagram', onPress: u.openLink },
  { key: 'website',       txt: 'Website',   onPress: u.openLink },
  { key: 'linkedin',      txt: 'Linkedin',  onPress: u.openLink },
];



export default function Profile(props) {

  const nav = Navi.useNavigation();
  const params = props.route.params;
  const [ connIds = {}, setConnIds ] = Recoil.useRecoilState(Atoms.connIds);
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ currInfo, setCurrInfo ] = React.useState(params || {});
  const [ isLoading, setIsLoading ] = React.useState(false);
  React.useEffect(() => { onInit(); }, [userState]);
  const isMe = (currInfo.id === userState.id);
  const connectionToThisUser = connIds[currInfo.id];
  const isAcceptedConnection = connectionToThisUser?.state === 'ACCEPTED';

  return (
    <S.Container>
      <S.ScrollView>
        <S.Header>
          <S.IconWrapper onPress={onBack}>
            <I.ShortArrow />
          </S.IconWrapper>
          <T.H1C>{u.trimStr(currInfo?.name, 18)}</T.H1C>
          {isMe && <S.TinyButton onPress={() => nav.push('Profile.Edit')} name={'Edit'} />}
        </S.Header>
        <S.InfoContainer>
          <S.ImageWrapper>
            <ImageInitials size={'tx'} {...currInfo} />
          </S.ImageWrapper>
        </S.InfoContainer>
        <U.Space height={120} />
        <T.H3 style={{textAlign: 'center'}}>
          {currInfo?.name}
        </T.H3>
        <U.Space height={10} />
        {isMe || (
          <S.ActionContainer>
            <S.ConnectButton id={currInfo.id} />
            <U.Space width={10} />
            <Button isSecondary={true} onPress={onOptions} style={SS.sml}>
              <I.ThreeDots />
            </Button>
          </S.ActionContainer>
        )}
        {SECTIONS.reduce(getSection, [])}
      </S.ScrollView>
    </S.Container>
  );


  function getSection(acc, elm, idx) {

    if (!currInfo[elm?.key]) {return acc;}

    if (elm.key === 'contentTags') {
      acc.push(
        <S.Section key={elm.key}>
          <T.CXS opacity={0.5}>{elm.txt}</T.CXS>
          <SO.Container>{currInfo[elm.key].map(getOption)}</SO.Container>
        </S.Section>,
      );
    } else {
      const subProps = {opacity: 1};
      if (elm.onPress) {
        subProps.onPress = () => elm.onPress(currInfo[elm.key]);
      }

      acc.push(
        <S.Section key={elm.key}>
          <T.CXS opacity={0.5}>{elm.txt}</T.CXS>
          <T.CL {...subProps}>{currInfo[elm.key].trim()}</T.CL>
        </S.Section>,
      );
    }

    return acc;
  }


  function getOption(elm) {

    return (
      <SO.Option key={elm}>
        <T.CMX colour={theme.colours.charcoal}>
          {elm}
        </T.CMX>
      </SO.Option>
    );
  }


  async function onInit() {

    const data = await f.get('users', params.id);
    setCurrInfo(data);
  }


  function onBack() {
    props.navigation.goBack();
  }


  function onOptions() {

    const options = {
      options: [ 'Cancel', 'Report', isAcceptedConnection && 'Remove connection'].filter(Boolean),
      cancelButtonIndex: 0,
      destructiveButtonIndex: 1,
    };

    ActionSheetIOS.showActionSheetWithOptions(options, idx => {
      if (idx === 0) {return;}
      if (idx === 1) {nav.navigate('Report', { type: 'profile', profile: currInfo });}
      if (idx === 2) {onRemoveConnection();}

    });
  }


  async function onRemoveConnection() {

    try {
      await f.patch('connections', connectionToThisUser.id, {state: 'REMOVED'});
      const nextConnsIds = { ...connIds, [currInfo.id]: { ...connIds[currInfo.id], state: 'REMOVED' } };
      setConnIds(nextConnsIds);

      await analytics().logEvent('Connect', {
        action: 'Remove Connection',
      });

    } catch (err) {
      Sentry.captureException(err);
    }
  }
}



const SS = StyleSheet.create({
  image: {
    width: '100%',
    height: IMG_HEIGHT,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  btn: { flex: 1 },
  sml: { width: 50 },
});



const S = {};

S.Container = styled.View`
  margin-top: ${NOTCH ? 50 : 25}px;
  /* border-top-width: 0.5; */
  /* border-color: ${p => p.theme.bg.overlay}; */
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

S.ActionContainer = styled.View`
  display: flex;
  flex-direction: row;
`;

S.Section = styled.View`
  margin-top: 25px;
`;

S.TinyButton = styled(TinyButton)`
  margin-left: auto;
`;

S.ConnectButton = styled(ConnectButton)`
  flex: 1;
  height: 45px;
`;



const SO = {};

SO.Container = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: flex-start;
  flex-wrap: wrap;
  margin: 10px 0 0 0;
`;

SO.Option = styled.View`
  height: 35px;
  align-items: center;
  justify-content: center;
  background: ${p => p.theme.colours.pillTeal};
  border-radius: 50px;
  display: flex;
  margin: 0 5px 8px 0;
  padding: 0 15px;
  font-weight: 500;
`;
