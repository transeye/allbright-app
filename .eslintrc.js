module.exports = {
  root: true,
  extends: '@react-native-community',
  rules: {
    "prettier/prettier": "off",
    "react-hooks/exhaustive-deps": "off",
    "no-unused-vars": ["warn", { "argsIgnorePattern": "^_" }],
    "brace-style": ["error", "1tbs", { "allowSingleLine": true }],
    "curly": "off"
  },
};
