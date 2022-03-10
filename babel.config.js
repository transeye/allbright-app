module.exports = {
  presets: ['module:metro-react-native-babel-preset'],
  plugins: [['module:react-native-dotenv', {allowlist: ['NODE_ENV', 'APP_ENV']}]],
};
