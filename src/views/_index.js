/**
 *
 *
 *
 */
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';


/**
 *
 *
 *
 */
import * as Icons from '../components/Icons';
import Header, { BasicHeader, getHeader } from '../components/Header';
import TabsHeader from '../components/TabsHeader';


/**
 *
 *
 *
 */
import AppStart from './AppStart';
import Register from './Register';
import Welcome from './On.Welcome';
import Goals from './On.Goals';
import Login from './Login';
import Reset from './Reset';
import Home from './Home';
import Events from './Events';
import Edit from './Edit';
import Messages from './Messages';
import ChatPane from './ChatPane';
import Notifications from './Notifications';
import Settings from './Settings';
import Feed from './Feed';
import Groups from './Groups';
import Group from './Group';
import Members from './Members';
import Labs from './Labs';
import Activity from './Activity';
import Courses from './Courses';
import MyCourses from './MyCourses';


/**
 *
 *
 *
 *  Resources:
 *  - https://reactnavigation.org/docs/nesting-navigators
 */
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();


/**
 *
 *
 *
 */
export default function StackNavigator() {

  return (
    <Stack.Navigator {...getSubProps()}>
      <Stack.Screen name="AppStart" component={AppStart} options={{headerShown: false}} />
      <Stack.Screen name="Register" component={Register} />
      <Stack.Screen name="Welcome" component={Welcome} />
      <Stack.Screen name="Goals" component={Goals} />
      <Stack.Screen name="Login" component={Login} options={{header: BasicHeader}} />
      <Stack.Screen name="Reset" component={Reset} />
      <Stack.Screen name="TabNavigator" component={TabNavigator} options={getHeader} />
      <Stack.Screen name="Messages" component={Messages} />
      <Stack.Screen name="ChatPane" component={ChatPane} options={{headerShown: false}} />
      <Stack.Screen name="Notifications" component={Notifications} />
      <Stack.Screen name="Settings" component={Settings} />
      <Stack.Screen name="Activity" component={Activity} />
      <Stack.Screen name="Group" component={Group} options={{headerShown: false}} />
    </Stack.Navigator>
  );

  /**
   *
   *
   *
   */
  function getSubProps() {

    // const open = {
    //   animation: 'timing',
    //   config: { duration: 100 }
    // };

    // const close = {};

    return {
      initialRouteName: 'AppStart',
      headerMode: 'screen',
      // options: { transitionSpec: { open, close } },
    };
  }
}


/**
 *
 *
 *
 */
export function TabNavigator(props) {

  return (
    <Tab.Navigator {...subProps()}>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Connect" component={Connect} />
      <Tab.Screen name="Academy" component={Academy} />
      <Tab.Screen name="Events" component={Events} />
      <Tab.Screen name="Edit" component={Edit} />
    </Tab.Navigator>
  );

  /**
   *
   *
   *
   */
  function subProps() {

    return {
      tabBarOptions: {
        activeTintColor: '#414143',
        inactiveTintColor: '#DADADA',
      },
      screenOptions: opts => ({
        tabBarIcon: subOpts => {
          const subProps = {color: '#DADADA'};
          if (subOpts.focused) subProps.color = '#06BDB6';
          const CurrIcon = Icons[opts.route.name];
          return <CurrIcon {...subProps} />
        }
      })
    };
  }
}


/**
 *
 *
 *
 */
export function Connect() {

  return (
    <Stack.Navigator {...getSubProps()}>
      <Stack.Screen name="Feed" component={Feed} />
      <Stack.Screen name="Groups" component={Groups} />
      <Stack.Screen name="Members" component={Members} />
      <Stack.Screen name="Labs" component={Labs} />
    </Stack.Navigator>
  );

  /**
   *
   *
   *
   */
  function getSubProps() {

    const TABS = [
      'Feed',
      'Groups',
      'Members',
      'Labs'
    ];

    return {
      initialRouteName: 'Feed',
      headerMode: 'screen',
      screenOptions: {
        animationEnabled: false,
        header: subProps => (<TabsHeader {...subProps} tabs={TABS} />),
      },
    };
  }
}


/**
 *
 *
 *
 */
export function Academy() {

  return (
    <Stack.Navigator {...getSubProps()}>
      <Stack.Screen name="All Courses" component={Courses} />
      <Stack.Screen name="My Courses" component={MyCourses} />
    </Stack.Navigator>
  );

  /**
   *
   *
   *
   */
  function getSubProps() {

    const TABS = [
      'All Courses',
      'My Courses'
    ];

    return {
      initialRouteName: 'All Courses',
      headerMode: 'screen',
      screenOptions: {
        animationEnabled: false,
        header: subProps => (<TabsHeader {...subProps} tabs={TABS} />),
      },
    };
  }
}
