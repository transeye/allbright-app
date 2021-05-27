import React from 'react';
import * as Recoil from 'recoil';
import RN, { useColorScheme } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import { NavigationContainer } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Atoms from '../src/atoms';
import * as Theme from '../src/components/Theme';
import * as c from '../src/constants';


// import CurrStory from './01.Icons';
// import CurrStory from './02.Button';
// import CurrStory from './03.Input';
// import CurrStory from './04.Reset';
// import CurrStory from './05.ScrollView';
// import CurrStory from './06.KeyboardAvoidingView';
// import CurrStory from './07.Header';
// import CurrStory from './08.ImageInitials';
// import CurrStory from './09.Activity';
// import CurrStory from './10.Connect';
// import CurrStory from './11.TabNavigator';
// import CurrStory from './12.Messages';
// import CurrStory from './13.ChatPane';
// import CurrStory from './14.Feed';
// import CurrStory from './15.ActivityLoading';
// import CurrStory from './16.ActivityHeader';
// import CurrStory from './17.Activity';
// import CurrStory from './18.RichText';
// import CurrStory from './19.ActivityComment';
// import CurrStory from './20.ImageBackground';
// import CurrStory from './21.Groups';
// import CurrStory from './22.Group';
// import CurrStory from './23.On.Welcome';
// import CurrStory from './24.Profile';
// import CurrStory from './25.CreatePost';
// import CurrStory from './26.CameraRoll';
// import CurrStory from './27.WhatsYourMind';
// import CurrStory from './28.Notifications';
// import CurrStory from './29.Settings';
// import CurrStory from './30.Events';
import CurrStory from './31.Event';
// import CurrStory from './32.Courses';
// import CurrStory from './33.Login';
// import CurrStory from './34.Register';
// import CurrStory from './35.Onboarding';
// import CurrStory from './36.PreAuthStack';
// import CurrStory from './37.Images';
// import CurrStory from './38.AppStart';
// import CurrStory from './39.Linking';
// import CurrStory from './40.SubMode';
// import CurrStory from './41.OnShort';
// import CurrStory from './42.NewMessage';
// import CurrStory from './43.Chat.Bubble';
// import CurrStory from './44.Lightbox';
// import CurrStory from './45.Payment';
// import CurrStory from './46.Report';
// import CurrStory from './47.SisterBanner';
// import CurrStory from './48.Edit';
// import CurrStory from './49.Membership';
// import CurrStory from './50.Cards';
// import CurrStory from './51.ToDoCheckList';
// import CurrStory from './52.Profile.Edit';
// import CurrStory from './53.Connect.Button';
// import CurrStory from './54.Subscribe';
// import CurrStory from './55.Membership.Cancel';
// import CurrStory from './56.Upgrade';
// import CurrStory from './57.Loading';
// import CurrStory from './99.Bench.Firebase';
// import CurrStory from './99.Bench.Navigator';


/**
 *
 *
 *
 *
 */
export function SubStory() {

  const currScheme = useColorScheme();
  const isDark = (currScheme === 'dark');
  const currTheme = isDark ? Theme.dark : Theme.light;
  const navTheme = isDark ? Theme.NavDark : Theme.NavLight;
  const setUserState = Recoil.useSetRecoilState(Atoms.userState);
  const setConnIds = Recoil.useSetRecoilState(Atoms.connIds);
  const [ isLoading, setIsLoading ] = React.useState(true);
  React.useEffect(() => { onInit(); }, []);
  if (isLoading) return null;

  return (
    <ThemeProvider theme={currTheme}>
      <NavigationContainer theme={navTheme}>
        <CurrStory />
      </NavigationContainer>
    </ThemeProvider>
  );

  /**
   *
   *
   *
   */
  async function onInit() {

    const maybeUser = await AsyncStorage.getItem(c.USER_INFO);
    const maybeConnsIds = await AsyncStorage.getItem(c.CONNECTIONS_IDS);
    if (maybeUser) setUserState(JSON.parse(maybeUser));
    if (maybeConnsIds) setConnIds(JSON.parse(maybeConnsIds));
    setTimeout(() => { setIsLoading(false); }, 0);
  }
}


/**
 *
 *
 *
 */
export default function SuperStory() {

  return (
    <Recoil.RecoilRoot>
      <SubStory />
    </Recoil.RecoilRoot>
  );
}
