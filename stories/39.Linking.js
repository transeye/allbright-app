import React from 'react';
import styled from 'styled-components/native';
import { Linking } from 'react-native';

import * as T from '../src/components/Typography';
import Button from '../src/components/Button';


/**
 *
 *  $ npx uri-scheme open allbright://hello --ios
 *
 *  Resources:
 *  - https://reactnative.dev/docs/linking#get-the-deep-link
 *  - https://reactnavigation.org/docs/deep-linking
 *  - https://github.com/expo/expo-cli/tree/master/packages/uri-scheme
 *  - https://medium.com/react-native-training/deep-linking-your-react-native-app-d87c39a1ad5e
 *  - https://rossbulat.medium.com/deep-linking-in-react-native-with-universal-links-and-url-schemes-7bc116e8ea8b
 */
export default function CurrentStory() {

  const [ deepLink, setDeepLink ] = React.useState();
  const [ initLink, setInitLink ] = React.useState();
  React.useEffect(onAttachEvent, []);
  React.useEffect(() => { onMaybeInit(); }, []);

  return (
    <S.Container>
      <T.H3>Deep Link</T.H3>
      <S.TextArea value={JSON.stringify(deepLink, null, 2)} />
      <T.H3>Init Link</T.H3>
      <S.TextArea value={JSON.stringify(initLink, null, 2)} />
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function onAttachEvent() {

    Linking.addEventListener('url', onOpenUrl);
    return () => Linking.removeEventListener('url', onOpenUrl);

    /**
     *
     *
     *
     */
    function onOpenUrl(evt) {
      setDeepLink(evt);
    }
  }

  /**
   *
   *
   *
   */
  async function onMaybeInit() {
    const initUrl = await Linking.getInitialURL();
    setInitLink(initUrl);
  }
}

// https://www.google.com

/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 0px 20px;
  background: ${p => p.theme.bg.zero};
`;

S.TextArea = styled.TextInput.attrs(() => ({
  editable: false,
  multiline: true,
}))`
  min-height: 150px;
  width: 100%;
  border-radius: 10px;
  background: ${p => p.theme.bg.primo};
  margin-bottom: 20px;
  padding: 10px;
  font-size: 10px;
  color: ${p => p.theme.txt.primo};
`;
