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
import Header, { getHeader } from '../components/Header';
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
import Academy from './Academy';
import Events from './Events';
import Edit from './Edit';
import Messages from './Messages';
import ChatPane from './ChatPane';
import Notifications from './Notifications';
import Settings from './Settings';
import Feed from './Feed';
import Groups from './Groups';
import Members from './Members';
import Labs from './Labs';
import Activity from './Activity';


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
    <Stack.Navigator initialRouteName="TabNavigator" headerMode="screen">
      <Stack.Screen name="AppStart" component={AppStart} options={{headerShown: false}} />
      <Stack.Screen name="Register" component={Register} />
      <Stack.Screen name="Welcome" component={Welcome} />
      <Stack.Screen name="Goals" component={Goals} />
      <Stack.Screen name="Login" component={Login} />
      <Stack.Screen name="Reset" component={Reset} />
      <Stack.Screen name="TabNavigator" component={TabNavigator} options={getHeader} />
      <Stack.Screen name="Messages" component={Messages} />
      <Stack.Screen name="ChatPane" component={ChatPane} options={{headerShown: false}} />
      <Stack.Screen name="Notifications" component={Notifications} />
      <Stack.Screen name="Settings" component={Settings} />
      <Stack.Screen name="Activity" component={Activity} />
    </Stack.Navigator>
  );
}


/**
 *
 *
 *
 */
export function TabNavigator(props) {

  return (
    <Tab.Navigator>
      <Tab.Screen name="Home" component={Home} />
      <Tab.Screen name="Connect" component={Connect} />
      <Tab.Screen name="Academy" component={Academy} />
      <Tab.Screen name="Events" component={Events} />
      <Tab.Screen name="Edit" component={Edit} />
    </Tab.Navigator>
  );
}


/**
 *
 *
 *
 */
export function Connect() {

  const TABS = [
    { name: 'Feed' },
    { name: 'Groups' },
    { name: 'Members' },
    { name: 'Labs' },
  ];

  return (
    <Stack.Navigator {...getSubProps()}>
      <Tab.Screen name="Feed" component={Feed} />
      <Tab.Screen name="Groups" component={Groups} />
      <Tab.Screen name="Members" component={Members} />
      <Tab.Screen name="Labs" component={Labs} />
    </Stack.Navigator>
  );

  /**
   *
   *
   *
   */
  function getSubProps() {

    const opts = {
      animationEnabled: false,
      header: subProps => (
        <TabsHeader
          {...subProps}
          tabs={TABS}
        />
      ),
    };

    return {
      initialRouteName: 'Feed',
      headerMode: 'screen',
      screenOptions: opts,
    };
  }
}
