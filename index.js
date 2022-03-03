import 'react-native-gesture-handler';
import 'react-native-url-polyfill/auto';
import { AppRegistry, LogBox } from 'react-native';
import * as Sentry from '@sentry/react-native';
import './globals';
import { name as appName } from './app.json';
import App from './src/App';
import config from './config';



LogBox.ignoreLogs([
  'Non-serializable values were found in the navigation state',
  'Constants.manifest is null because the embedded',
]);



Sentry.init({
  dsn: config.SENTRY_DSN,
  environment: config.isProd ? 'production' : 'development',
});


AppRegistry.registerComponent(appName, () => App);
