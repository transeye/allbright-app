import React from 'react';
import * as Recoil from 'recoil';
import RN, { Easing } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';

import * as Atoms from '../atoms';

import * as I from '../components/Icons';
import { getHeader } from '../components/Header';
import TabsHeader from '../components/TabsHeader';
import * as theme from '../components/Theme';

import AppStart from './AppStart';
import Register from './Register';
import SelectSignUp from './SelectSignUp';
import * as On from './Onboarding';
import OnShort from './Onboarding.Short';
import Login from './Login';
import Subscribe from './Subscribe';
import NFT from './NFT';
import Gift from './Gift';
import Reset from './Reset';
import EventsInner from './Events';
import Event from './Event';
import EventAttendees from './Event.Attendees';
import OnDemand from './OnDemand';
import MyEvents from './MyEvents';
import * as Edit from './Edit';
import EditArticle from './Edit.Article';
import Messages from './Messages';
import NewMessage from './NewMessage';
import ChatPane from './ChatPane';
import ChatPaneInfo from './ChatPane.Info';
import Notifications from './Notifications';
import Settings from './Settings';
import Support from './Support';
import Membership from './Membership';
import MembershipCancel from './Membership.Cancel';
import MentorMatching from './MentorMatching';
import MentorMatchingOnboarding from './MentorMatching.Onboarding';
import MentorMatchingFeedback from './MentorMatching.Feedback';
import MentorMatchingProfile from './MentorMatching.Profile';
import MentorProfile from './MentorMatching.MentorProfile';
import MentorRequest from './MentorMatching.OutgoingRequest';
import MenteeRequest from './MentorMatching.IncomingRequest';
import AccountSettings from './AccountSettings';
import AccountDetailsEdit from './AccountDetails.Edit';
import Feed from './Feed';
import Groups from './Groups';
import Group from './Group';
import GroupMembers from './Group.Members';
import ConnectInner from './Connect';
import ConnectList from './Connect.List';
import Profile from './Profile';
import ProfileEdit from './Profile.Edit';
import Activity from './Activity';
import Courses from './Courses';
import CoursesCollection from './Courses.Collection';
import Course from './Course';
import MyCourses from './MyCourses';
import Collections from './Collections';
import Test from './Test';
import Report from './Report';
import AppSettings from './NotificationSettings';
import DeleteAccount from './DeleteAccount';


/**
 *  Resources:
 *  - https://reactnavigation.org/docs/nesting-navigators
 */
const Tab = createBottomTabNavigator();
const Top = createMaterialTopTabNavigator();
const Stack = createStackNavigator();
const OnStack = createStackNavigator();
const NOTCH = DeviceInfo.hasNotch();



export default function AppNavigator() {
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const isBoarding = Recoil.useRecoilValue(Atoms.isBoarding);

  if (userState && !isBoarding) {return <PostAuthStack />;}
  if (userState && isBoarding) {return <OnShortStack />;}
  return <PreAuthStack />;
}


export function PreAuthStack() {

  return (
    <Stack.Navigator {...getSubProps()}>
      <Stack.Screen name="AppStart" component={AppStart} />
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Reset" component={Reset} />
      <Stack.Screen name="Register" component={Register} />
      <Stack.Screen name="SelectSignUp" component={SelectSignUp} />
    </Stack.Navigator>
  );


  function getSubProps() {

    return {
      initialRouteName: 'AppStart',
      headerMode: 'screen',
      screenOptions: {
        headerShown: false,
        transitionSpec: {
          open:  { animation: 'timing', config: { duration: 200, easing: Easing.out(Easing.poly(4)) } },
          close: { animation: 'timing', config: { duration: 500, easing: Easing.out(Easing.poly(4)) } },
        },
      },
    };
  }
}



export function OnShortStack() {

  return (
    <Stack.Navigator {...getSubProps()}>
      <Stack.Screen name="Onboarding" component={OnShort} />
    </Stack.Navigator>
  );


  function getSubProps() {

    return {
      initialRouteName: 'Onboarding',
      headerMode: 'screen',
      screenOptions: {
        headerShown: false,
        transitionSpec: {
          open:  { animation: 'timing', config: { duration: 200, easing: Easing.out(Easing.poly(4)) } },
          close: { animation: 'timing', config: { duration: 500, easing: Easing.out(Easing.poly(4)) } },
        },
      },
    };
  }
}



export function PostAuthStack(props) {


  return (
    <Stack.Navigator {...getSubProps(props)}>
      <Stack.Screen name="TabNavigator"                  component={TabNavigator}                options={getHeader} />
      <Stack.Screen name="Messages"                      component={Messages}                    options={{headerShown: false}} />
      <Stack.Screen name="NewMessage"                    component={NewMessage}                  options={{headerShown: false}} />
      <Stack.Screen name="ChatPane"                      component={ChatPane}                    options={{headerShown: false}} />
      <Stack.Screen name="ChatPane.Info"                 component={ChatPaneInfo}                options={{headerShown: false}} />
      <Stack.Screen name="Notifications"                 component={Notifications}               options={{headerShown: false}} />
      <Stack.Screen name="Settings"                      component={Settings}                    options={{headerShown: false}} />
      <Stack.Screen name="Contact Us"                    component={Support}                     options={{headerShown: false}} />
      <Stack.Screen name="Membership"                    component={Membership}                  options={{headerShown: false}} />
      <Stack.Screen name="Membership.Cancel"             component={MembershipCancel}            options={{headerShown: false}} />
      <Stack.Screen name="AccountSettings"               component={AccountSettings}              options={{headerShown: false}} />
      <Stack.Screen name="AccountDetails.Edit"           component={AccountDetailsEdit}          options={{headerShown: false}} />
      <Stack.Screen name="Activity"                      component={Activity}                    options={{headerShown: false}} />
      <Stack.Screen name="Event"                         component={Event}                       options={{headerShown: false}} />
      <Stack.Screen name="Courses.Collection"            component={CoursesCollection}           options={{headerShown: false}} />
      <Stack.Screen name="Course"                        component={Course}                      options={{headerShown: false}} />
      <Stack.Screen name="Courses"                       component={Courses}                     options={{headerShown: false}} />
      <Stack.Screen name="Group"                         component={Group}                       options={{headerShown: false}} />
      <Stack.Screen name="Group.Members"                 component={GroupMembers}                options={{headerShown: false}} />
      <Stack.Screen name="Profile"                       component={Profile}                     options={{headerShown: false}} />
      <Stack.Screen name="Profile.Edit"                  component={ProfileEdit}                 options={{headerShown: false}} />
      <Stack.Screen name="Test"                          component={Test}                        options={{headerShown: false}} />
      <Stack.Screen name="Connect.List"                  component={ConnectList}                 options={{headerShown: false}} />
      <Stack.Screen name="Event.Attendees"               component={EventAttendees}              options={{headerShown: false}} />
      <Stack.Screen name="Subscribe"                     component={Subscribe}                   options={{headerShown: false}} />
      <Stack.Screen name="NFT"                           component={NFT}                         options={{headerShown: false}} />
      <Stack.Screen name="Gift"                          component={Gift}                        options={{headerShown: false}} />
      <Stack.Screen name="Report"                        component={Report}                      options={{headerShown: false}} />
      <Stack.Screen name="Edit.Article"                  component={EditArticle}                 options={{headerShown: false}} />
      <Stack.Screen name="MentorMatching"                component={MentorMatching}              options={{headerShown: false}} />
      <Stack.Screen name="MentorMatching.Onboarding"     component={MentorMatchingOnboarding}    options={{headerShown: false}} />
      <Stack.Screen name="MentorMatching.Feedback"       component={MentorMatchingFeedback}      options={{headerShown: false}} />
      <Stack.Screen name="MentorMatchingProfile"         component={MentorMatchingProfile}       options={{headerShown: false}} />
      <Stack.Screen name="MentorProfile"                 component={MentorProfile}               options={{headerShown: false}} />
      <Stack.Screen name="MentorRequest"                 component={MentorRequest}               options={{headerShown: false}} />
      <Stack.Screen name="MenteeRequest"                 component={MenteeRequest}               options={{headerShown: false}} />
      <Stack.Screen name="DeleteAccount"                 component={DeleteAccount}               options={{headerShown: false}} />
    </Stack.Navigator>
  );

  /**
   *
   *
   *  Resources:
   *  - https://javascript.plainenglish.io/personalised-navigation-transition-effects-with-react-native-fc1493a4b7a9
   *  - https://reactnavigation.org/docs/stack-navigator/#animations
   */
  function getSubProps() {
    return {
      initialRouteName: 'TabNavigator',
      headerMode: 'screen',
      screenOptions: {
        transitionSpec: {
          open:  { animation: 'timing', config: { duration: 200, easing: Easing.out(Easing.poly(4)) } },
          close: { animation: 'timing', config: { duration: 500, easing: Easing.out(Easing.poly(4)) } },
        },
      },
    };
  }
}



export function Onboarding() {

  return (
    <OnStack.Navigator {...getSubProps()}>
      <OnStack.Screen name="On.Welcome"  component={On.Welcome}  />
      <OnStack.Screen name="On.Goals"    component={On.Goals}    />
      <OnStack.Screen name="On.Location" component={On.Location} />
      <OnStack.Screen name="On.UserBio"  component={On.UserBio}  />
      <OnStack.Screen name="On.Industry" component={On.Industry} />
      <OnStack.Screen name="On.Picture"  component={On.Picture}  />
    </OnStack.Navigator>
  );


  function getSubProps() {

    return {
      screenOptions: {
        headerShown: false,
        cardOverlayEnabled: true,
        cardOverlay: On.Background,
        cardStyle: { backgroundColor: 'transparent' },
        cardStyleInterpolator: opts => ({
          cardStyle: { opacity: opts.current.progress },
        }),
      },
    };
  }
}



export function TabNavigator() {

  return (
    <Tab.Navigator {...subProps()}>
      <Tab.Screen name="Home"    component={Home}     />
      <Tab.Screen name="Connect" component={Connect}  />
      <Tab.Screen name="Academy" component={Academy}  />
      <Tab.Screen name="Events"  component={Events}   />
      <Tab.Screen name="Edit"    component={EditPart} />
    </Tab.Navigator>
  );


  function subProps() {

    const size = NOTCH ? 30 : 28;
    // eslint-disable-next-line react-hooks/rules-of-hooks
    const currScheme = RN.useColorScheme();
    const isDark = (currScheme === 'dark');

    return {
      initialRouteName: 'Home',
      tabBarOptions: {
        showLabel: true,
        activeTintColor: isDark ? theme.colours.turquoise : theme.colours.teal,
        inactiveTintColor: 'rgb(158, 158, 158)',
        labelStyle: { marginBottom: NOTCH ? 0 : 5 },
        style: { height: NOTCH ? 80 : 55 },
      },
      screenOptions: opts => ({
        tabBarIcon: subOpts => {
          const subProp = {width: size, height: size, color: 'rgb(158, 158, 158)'};
          if (subOpts.focused) {subProp.color = isDark ? theme.colours.turquoise : theme.colours.teal;}
          if (opts.route.name === 'Home') { subProp.width = (size + 2); subProp.height = (size + 2); }
          if (opts.route.name === 'Connect') { subProp.width = (size + 5); subProp.height = (size + 5); }
          const CurrIcon = I[opts.route.name];
          return <CurrIcon {...subProp} />;
        },
      }),
    };
  }
}



export function Home() {

  return (
    <Top.Navigator {...getSubProps()}>
      <Top.Screen name="Feed"    component={Feed}          />
      <Top.Screen name="Groups"  component={Groups}        />
    </Top.Navigator>
  );


  function getSubProps() {

    const TABS = [
      'Feed',
      'Groups',
    ];

    return {
      initialRouteName: 'Feed',
      lazy: false,
      lazyPlaceholder: () => null,
      tabBar: subProps => (<TabsHeader {...subProps} tabs={TABS} />),
    };
  }
}

export function Connect() {

  return (
    <Top.Navigator {...getSubProps()}>
      <Top.Screen name="Connections" component={ConnectInner} />
      {/* <Top.Screen name="Your Sisterhood" component={SisterMatching} /> */}
      <Top.Screen name="Mentor matching" component={MentorMatching} />
    </Top.Navigator>
  );

  function getSubProps() {

    const TABS = [
      'Connections',
      // 'Your Sisterhood',
      'Mentor matching',
    ];

    return {
      initialRouteName: 'Connections',
      tabBar: subProps => (<TabsHeader {...subProps} tabs={TABS} />),
    };
  }
}


export function Academy() {

  return (
    <Top.Navigator {...getSubProps()}>
      <Top.Screen name="All Courses" component={Courses} />
      <Top.Screen name="Collections" component={Collections} />
      <Top.Screen name="My Learning"  component={MyCourses} />
    </Top.Navigator>
  );


  function getSubProps() {

    const TABS = [
      'All Courses',
      'Collections',
      'My Learning',
    ];

    return {
      initialRouteName: 'All Courses',
      tabBar: subProps => (<TabsHeader {...subProps} tabs={TABS} />),
    };
  }
}



export function Events() {

  return (
    <Top.Navigator {...getSubProps()}>
      <Top.Screen name="All Events" component={EventsInner} />
      <Top.Screen name="On-demand"  component={OnDemand} />
      <Top.Screen name="My Events"  component={MyEvents} />
    </Top.Navigator>
  );


  function getSubProps() {

    const TABS = [
      'All Events',
      'On-demand',
      'My Events',
    ];

    return {
      lazy: true,
      initialRouteName: 'All Events',
      tabBar: subProps => (<TabsHeader {...subProps} tabs={TABS} />),
    };
  }
}



export function EditPart() {

  return (
    <Top.Navigator {...getSubProps()}>
      <Top.Screen name="Home"         component={Edit.All}   />
      <Top.Screen name="Saved"        component={Edit.User}  />
      <Top.Screen name="Followed"     component={Edit.User}  />
      <Top.Screen name="Recommended"  component={Edit.User}  />
    </Top.Navigator>
  );


  function getSubProps() {

    const TABS = [
      'Home',
      'Saved',
      'Followed',
      'Recommended',
    ];

    return {
      lazy: true,
      initialRouteName: 'All',
      tabBar: subProps => (<TabsHeader {...subProps} tabs={TABS} />),
    };
  }
}

export const linkingConfig = {
  screens: {
    TabNavigator: {
      screens: {
        Academy: {
          screens: {
            'All Courses': {
              path: 'academy/*',
            },
            'My Learning': {
              path: 'academy/saved',
            },
          },
        },
        Connect: {
          screens: {
            Connect: {
              path: 'connect',
            },
            'Mentor matching': {
              path: 'connect/mentorship',
            },
          },
        },
        Edit: {
          screens: {
            Home: {
              path: 'edit',
            },
            Articles: {
              path: 'edit/articles',
            },
            Preview: {
              path: 'edit/articles/preview',
            },
          },
        },
        Events: {
          screens: {
            'All Events': {
              path: 'events',
            },
            Join: {
              path: 'events/join',
            },
            'On-demand': {
              path: 'events/on-demand',
            },
            'My Events': {
              path: 'events/my-events',
            },
          },
        },
        Home: {
          screens: {
            Feed: {
              path: 'home/feed',
            },
            Groups: {
              path: 'home/groups',
            },
          },
        },
      },
    },

    Activity: {
      path: 'post/:id',
    },

    'Courses.Collection': {
      path: 'academy/collection/:collectionSlug',
    },

    Course: {
      path: 'academy/course/:courseSlug',
    },

    'Edit.Article': {
      path: 'edit/articles/:articleSlug',
    },

    Event: {
      path: 'events/:eventId',
    },

    Group: {
      path: 'home/groups/:groupId',
    },

    Messages: {
      path: 'messages',
    },

    NFT: {
      path: 'nft/*',
    },

    Notifications: {
      path: 'activity',
    },

    Profile: {
      path: 'member/:id',
    },

    Settings: {
      path: 'account',
    },

    MentorProfile: {
      path: 'mentor/:id',
    },

    'MentorMatching.Feedback': {
      path: 'mentorship/feedback',
    },

    'MentorMatching.Onboarding': {
      path: 'mentorship/welcome',
    },

    Support: {
      path: 'contact',
    },
  },
};
