import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Academy } from '../src/views/_index';
import Course from '../src/views/Course';
import { ModeFilter } from '../src/views/Courses';


/**
 *
 *
 *
 */
const Stack = createStackNavigator();


/**
 *
 *
 *
 */
// export default function CurrentStory() {
//
//   return (
//     <Stack.Navigator>
//       <Stack.Screen name="Academy" component={Academy} />
//       <Stack.Screen name="Course"  component={Course} options={{headerShown: false}} />
//     </Stack.Navigator>
//   );
// }


/**
 *
 *
 *
 */
export default function CurrentStory() {

  return <ModeFilter />
}
