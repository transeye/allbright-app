import React from 'react';
import styled from 'styled-components/native';
import { KeyboardAvoidingView } from 'react-native';

import * as U from './Utils';
import * as Icons from './Icons';
import * as T from './Typography';
import Button from './Button';
import * as AuthContext from './AuthContext';
import ImageInitials from './ImageInitials';
import { Constants } from 'react-native-unimodules';


/**
 *
 *
 *
 *
 */
export default function CreatePost() {

  const auth = React.useContext(AuthContext.Context);
  const [ text, setText ] = React.useState();
  console.log(`Constants.systemFonts`, Constants.systemFonts);
  // <Modal animationType={'slide'}></Modal>

  return (
    <S.SafeContainer>
      <S.Container behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <S.HeaderContainer>
          <U.ThreeColumns>
            <S.CloseWrapper>
              <Icons.Close />
            </S.CloseWrapper>
            <T.H3>Create post</T.H3>
            <Button onPress={onPress} style={{width: 60, borderRadius: 4, height: 35}}>
              <TT.H3>Post</TT.H3>
            </Button>
          </U.ThreeColumns>
        </S.HeaderContainer>
        <S.ScrollView>
          <S.PreviewTop>
            <ImageInitials size={'mid'} isMe={true} />
            <S.PreviewInfo>
              <T.CMB color={'black'}>{auth.info.USER.name}</T.CMB>
              <T.CS>Posting to Feed</T.CS>
            </S.PreviewInfo>
          </S.PreviewTop>
          <S.TextArea
            multiline={true}
            onChangeText={txt => setText(txt)}
            value={text}
            placeholder={'What\'s on your mind?'}
            autoFocus={true}
          />
          <U.SpaceBetween>
            <T.H3>Choose photos</T.H3>
            <T.H4 color={'rgb(0, 100, 250)'}>See All</T.H4>
          </U.SpaceBetween>
        </S.ScrollView>
        <S.MediaContainer>
          <S.CameraWrapper>
            <Icons.Camera />
          </S.CameraWrapper>
        </S.MediaContainer>
      </S.Container>
    </S.SafeContainer>
  );

  /**
   *
   *
   *
   */
  function onPress() {
    console.log(`onPress`, onPress);
  }
}


/**
 *
 *
 *
 */
const S = {};

S.SafeContainer = styled.SafeAreaView`
  flex: 1;
`;

S.Container = styled.KeyboardAvoidingView`
  flex: 1;
`;

S.HeaderContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-end;
  padding: 5px 10px;
  border-bottom-width: 0.5px;
  border-color: rgb(242, 231, 223);
`;

S.SubOneContainer = styled.View`
  flex: 1;
`;

S.ScrollView = styled.ScrollView`
  padding: 0px 15px;
  padding-top: 15px;
`;

S.CloseWrapper = styled.TouchableOpacity`
  width: 35px;
  height: 35px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.PreviewTop = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
`;

S.PreviewInfo = styled.View`
  margin-left: 10px;
  margin-top: -5px;
`;

S.TextArea = styled.TextInput`
  margin-top: 10px;
  min-height: 100px;
  border-width: 0.5px;
  border-color: rgb(202, 201, 203);
  border-radius: 4px;
  padding: 5px;
  margin-bottom: 10
`;

S.MediaContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  height: 40px;
`;

S.CameraWrapper = styled.TouchableOpacity`
  width: 35px;
  height: 35px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

/**
 *
 *
 *
 */
const TT = {};

TT.H3 = styled(T.H3)`
  color: rgb(255, 255, 255);
`;
