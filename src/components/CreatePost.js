import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { KeyboardAvoidingView, Dimensions, Image, Platform } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import FastImage from 'react-native-fast-image';

import * as U from './Utils';
import * as I from './Icons';
import * as T from './Typography';
import * as Atoms from '../atoms';
import Button from './Button';
import ImageInitials from './ImageInitials';
import CameraRoll from './CameraRoll';


/**
 *  CreatePost
 *
 *
 *  Resources:
 *  - https://docs.expo.io/bare/installing-unimodules
 *  - https://docs.expo.io/versions/latest/sdk/media-library
 */
export default function CreatePost(props) {

  const currUser = Recoil.useRecoilValue(Atoms.userState);
  const [ text, setText ] = React.useState();
  const [ hasPermission, setHasPermission ] = React.useState();
  const [ photos, setPhotos ] = React.useState();
  const [ isPreviewOpen, setIsPreviewOpen ] = React.useState();
  React.useEffect(() => { onCameraAssets(); }, []);

  return (
    <S.SuperContainer animationType={'slide'} onRequestClose={() => {}}>
      <S.SafeContainer>
        <S.Container behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <S.HeaderContainer>
            <U.ThreeColumns>
              <S.CloseWrapper onPress={props.onClose}>
                <I.Cross width={30} height={30} />
              </S.CloseWrapper>
              <T.H3>Create post</T.H3>
              <Button onPress={onPost} style={{width: 70, borderRadius: 20, height: 32}}>
                <TT.H4>Post</TT.H4>
              </Button>
            </U.ThreeColumns>
          </S.HeaderContainer>
          <S.ScrollView>
            <S.PreviewTop>
              <ImageInitials size={'big'} isMe={true} />
              <S.PreviewInfo>
                <T.CMB>{currUser.name}</T.CMB>
                <T.CS>{props.postingTo ?? 'Posting to Feed'}</T.CS>
              </S.PreviewInfo>
            </S.PreviewTop>
            <S.TextArea
              multiline={true}
              onChangeText={txt => setText(txt)}
              placeholder={'What\'s on your mind?'}
              value={text}
            />
            <S.CameraContainer>
              <U.SpaceBetween>
                <T.H3>Choose photos</T.H3>
                <T.H4 color={'rgb(0, 100, 250)'}>See All</T.H4>
              </U.SpaceBetween>
              <U.Space height={10} />
              {hasPermission ? <Preview onPress={() => setIsPreviewOpen(true)} photos={photos} /> : <Permission />}
              {isPreviewOpen && <CameraRoll onClose={() => setIsPreviewOpen(false)} />}
            </S.CameraContainer>
            {/*
            <S.Option>
              <I.Poll color={'rgb(50, 250, 0)'} width={35} height={35} />
              <U.Space width={10} />
              <T.H4 weight={'normal'} color={'black'}>Create Poll</T.H4>
            </S.Option>
            */}
          </S.ScrollView>
        </S.Container>
      </S.SafeContainer>
    </S.SuperContainer>
  );

  /**
   *
   *
   *
   */
  function onPost() {

  }

  /**
   *
   *
   *
   */
  async function onCameraAssets() {

    const perm = await MediaLibrary.getPermissionsAsync();
    if (!perm.granted) return;
    // TODO

    const opts = {first: 3, mediaType: ['photo']};
    const list = await MediaLibrary.getAssetsAsync(opts);

    setHasPermission(true);
    setPhotos(list.assets);
  }

  /**
   *
   *
   *
   */
  function Permission() {

    return (
      <SS.Permission>
        <T.H3>No permission</T.H3>
        <U.Space height={10} />
        <Button onPress={onPress} style={{width: 150, height: 40}}>
          Access Library
        </Button>
      </SS.Permission>
    );

    /**
     *
     *
     *
     */
    async function onPress() {

      const res = await MediaLibrary.requestPermissionsAsync();
      if (res.granted) return setHasPermission(true);
      // TODO
    }
  }
}


/**
 *
 *
 *
 */
export function Preview(props) {

  return (
    <React.Fragment>
      <S.PreviewContainer>
        {props.photos?.map(getPreview)}
      </S.PreviewContainer>
    </React.Fragment>
  );

  /**
   *
   *
   *
   */
  function getPreview(elm, idx) {

    const isLast = (idx === 2);
    const style = {height: 150, borderRadius: 10, borderColor: 'rgb(220, 220, 220)', borderWidth: .5};
    const winWidth = Dimensions.get('window').width;
    const currWidth = winWidth - 30 - 10;
    style.width = (currWidth / 3);
    style.height = (currWidth / 3);
    const subProps = { key: elm.id, onPress: () => props.onPress(), isLast };

    return (
      <S.PreviewOne {...subProps}>
        <Image style={style} source={{uri: elm.uri}} />
      </S.PreviewOne>
    );
  }
}



/**
 *
 *
 *
 */
const S = {};

S.SuperContainer = styled.Modal`

`;

S.SafeContainer = styled.SafeAreaView`
  flex: 1;
  background-color: ${p => p.theme.bg.zero};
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
  border-color: ${p => p.theme.bg.due};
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

S.TextArea = styled.TextInput.attrs(p => ({
  placeholderTextColor: p.theme.isDark ? 'rgba(185, 185, 187, 0.5)' : 'rgba(65, 65, 67, 0.5)',
}))`
  margin-top: 10px;
  min-height: 130px;
  border-width: 0.5px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
  border-radius: 4px;
  padding: 10px;
  margin-bottom: 10px;
  font-size: 16px;
`;

S.MediaContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: flex-start;
  height: 40px;
`;

S.CameraContainer = styled.View`
  margin-top: 10px;
  margin-bottom: 15px;
`;

S.CameraWrapper = styled.TouchableOpacity`
  width: 35px;
  height: 35px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.PreviewContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
`;

S.PreviewOne = styled.TouchableOpacity`
  margin-right: ${props => props.isLast ? 0 : 5}px;
`;

S.Option = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
`;


/**
 *
 *
 *
 */
const TT = {};

TT.H4 = styled(T.H4)`
  color: rgb(255, 255, 255);
`;


/**
 *
 *
 *
 */
const SS = {};

SS.Permission = styled.View`
  display: flex;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.primo};
  height: 150px;
  border-radius: 4px;
  width: 100%;
`;
