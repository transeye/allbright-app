/**
 *
 *
 *
 *
 */
import React from 'react';
import { useColorScheme } from 'react-native';
import { ThemeProvider } from 'styled-components/native';
import * as Theme from '../src/components/Theme';


/**
 *
 *
 *
 */
import CurrStory from './00.App';
// import CurrStory from './01.Icons';
// export default require('./00.App.js').default;
// export default require('./01.Icons.js').default;
// export default require('./02.Button.js').default;
// export default require('./03.Input.js').default;
// export default require('./04.Reset.js').default;
// export default require('./05.ScrollView.js').default;
// export default require('./06.KeyboardAvoidingView.js').default;
// export default require('./07.Header.js').default;
// export default require('./08.ImageInitials.js').default;
// export default require('./09.Activity.js').default;
// export default require('./10.Connect.js').default;
// export default require('./11.TabNavigator.js').default;
// export default require('./12.Messages.js').default;
// export default require('./13.ChatPane.js').default;
// import CurrStory from './14.Feed';
// import CurrStory from './15.ActivityLoading';
// export default require('./16.ActivityHeader.js').default;
// export default require('./17.Activity.js').default;
// export default require('./18.RichText.js').default;
// export default require('./19.ActivityComment.js').default;
// export default require('./20.ImageBackground.js').default;
// export default require('./21.Groups.js').default;
// export default require('./22.Group.js').default;
// export default require('./23.On.Welcome.js').default;
// export default require('./24.Profile.js').default;
// export default require('./25.CreatePost.js').default;
// export default require('./26.CameraRoll.js').default;
// export default require('./27.WhatsYourMind.js').default;
// export default require('./28.Notifications.js').default;
// export default require('./29.Settings.js').default;
// export default require('./30.Events.js').default;
// export default require('./31.Event.js').default;
// export default require('./32.Courses.js').default;
// export default require('./33.Login.js').default;
// export default require('./34.Register.js').default;
// import CurrStory from './35.Onboarding';
// import CurrStory from './99.Bench';


/**
 *
 *
 *
 */
export default function MainStory() {

  const currScheme = useColorScheme();
  const isDark = (currScheme === 'dark');
  const currTheme = isDark ? Theme.dark : Theme.light;

  return (
    <ThemeProvider theme={currTheme}>
      <CurrStory />
    </ThemeProvider>
  );
}
