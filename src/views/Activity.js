import React from 'react';
import styled from 'styled-components/native';
import { Platform, Keyboard } from 'react-native';

import * as T from '../components/Typography';
import { TinyButton } from '../components/Button';
import Activity from '../components/Activity';


/**
 *
 *
 *
 */
export default function ActivityPage(props) {
  console.log(`Activity:props`, props);
  const params = props.route.params;

  return (
    <S.Container>
      <S.InnerContainer onPress={Keyboard.dismiss} activeOpacity={1}>
        <Activity {...params} noLink={true} isShort={false} />
        <SubTextArea />
      </S.InnerContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function SubTextArea() {

    return (
      <S.TextAreaContainer>
        <S.TextArea
          placeholder={'Write a comment...'}
          multiline={true}
        />
        <S.PostWrapper>
          <TinyButton width={55} onPress={onPressPost}>
            <T.C color={'rgb(65, 65, 67)'}>
              POST
            </T.C>
          </TinyButton>
        </S.PostWrapper>
      </S.TextAreaContainer>
    );
  }

  /**
   *
   *
   *
   */
  async function getActivity() {}

  /**
   *
   *
   *
   */
  async function onPressPost() {}
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.KeyboardAvoidingView.attrs(props => ({
  keyboardVerticalOffset: 70,
  behavior: Platform.OS === 'ios' ? 'padding' : 'height',
}))`
  flex: 1;
  background: rgb(255, 255, 255);
`;

S.InnerContainer = styled.TouchableOpacity`
  flex: 1;
`;

S.TextAreaContainer = styled.View`
  margin-top: auto;
  background: rgb(255, 255, 255);
  border-color: rgb(242, 231, 223);
  border-top-width: 0.5px;
  display: flex;
  flex-direction: row;
`;

S.TextArea = styled.TextInput`
  flex: 1;
  min-height: 30px;
  padding: 15px 15px;
  margin-bottom: 40px;
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  line-height: 22px;
`;

S.PostWrapper = styled.TouchableOpacity`
  width: 80px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-end;
  padding-bottom: 40px;
`;
