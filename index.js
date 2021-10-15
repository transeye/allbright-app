import 'react-native-gesture-handler';
import { AppRegistry, LogBox } from 'react-native';
import * as Sentry from '@sentry/react-native';
import './globals';
import { name as appName } from './app.json';
import App from './src/App';



LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'Constants.manifest is null because the embedded',
]);



Sentry.init({dsn: 'https://37952651e4334e7b960bd783dd369f59@o614253.ingest.sentry.io/5749632'});



AppRegistry.registerComponent(appName, () => App);
