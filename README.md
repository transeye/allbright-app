## AllBright App

### make sure x-code is installed correctly
https://www.ryadel.com/en/xcode-sdk-iphoneos-cannot-be-located-mac-osx-error-fix/


Android is not supported any more.

```sh
$ yarn install
$ npx pod-install
$ yarn dev (for dev backend) or yarn prod (for prod backend)
$ yarn ios




# utils command
$ xcrun simctl list devices
$ npx react-native run-ios --simulator="iPhone 8"
$ npx react-native run-ios --simulator="iPhone 8 Plus"
$ npx react-native run-ios --simulator="iPhone 12 Pro Max"
$ npx react-native run-ios --simulator="iPhone 12 mini"

$ npx uri-scheme open allbright://chat/jane --ios
```


## Deploy


```sh
 # Open xCode
$ open ios/TestyTest.xcworkspace
# Set build to ‘Any iOS Device’
# under TestyTest -> Overview -> increase version number by 1
# Product -> Archive (once loaded, opens Window -> Organiser)
# Distribute App
# keep App Store Connect selected
# Click Next then Upload
# From here: private key & certification in keychain required to progress
# Click through final steps, ensuring Automatic Manage Signing is selected
# Once prepared for distribution, click Upload
# Test app in TestFlight
# Submit for Apple Review

```

## CodePush
To run CodePush, an administrator needs to add you to the account. Then install Microsoft's app center CLI and follow steps to log in.

```
npm i -g appcenter-cli
appcenter login
```

Once you have code to push, run 

```
appcenter codepush release-react -a allbright-software/AllbrightApp -d Production --target-binary-version "11.1"
```

This will update all versions on 11.1, which is the most recent Xcode build - on the next Xcode build version, update this README to push to 11.2.

This will load the new code on app start, within ten minutes of the code push.

## Troubleshooting


```sh
# on Android check what version is installed
$ /usr/libexec/java_home -V | grep jdk
# Matching Java Virtual Machines (2):
#   1.8.281.09 (x86_64) "Oracle Corporation" - "Java" /Library/Internet Plug-Ins/JavaAppletPlugin.plugin/Contents/Home
#   1.8.0_282 (x86_64) "AdoptOpenJDK" - "AdoptOpenJDK 8" /Library/Java/JavaVirtualMachines/adoptopenjdk-8.jdk/Contents/Home
```

Make sure to use the version from AdoptOpenJDK. This will prevent errors with
AsyncStorage. It can be done by setting `JAVA_HOME` env variable.

```sh
export JAVA_HOME="/Library/Java/JavaVirtualMachines/adoptopenjdk-8.jdk/Contents/Home"
```



https://github.com/facebook/react-native/issues/31179


## Resources
- https://reactnative.dev
- https://reactnative.dev/docs/environment-setup
- https://github.com/google/android-emulator-m1-preview
- https://firebase.google.com/docs/firestore/use-rest-api
