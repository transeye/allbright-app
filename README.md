## AllBright App

### make sure x-code is installed correctly
https://www.ryadel.com/en/xcode-sdk-iphoneos-cannot-be-located-mac-osx-error-fix/


Android is not supported any more.

```sh
$ yarn install
$ npx pod-install
$ npx react-native start
$ npx react-native run-ios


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
 # open xCode
$ open ios/TestyTest.xcworkspace
# choose "Any iOS Device (arm64)"
# and under "Product" select "Archive"
```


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
https://github.com/facebook/flipper/issues/2215#issuecomment-827422023


## Resources
- https://reactnative.dev
- https://reactnative.dev/docs/environment-setup
- https://github.com/google/android-emulator-m1-preview
- https://firebase.google.com/docs/firestore/use-rest-api
