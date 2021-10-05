import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { KeyboardAvoidingView, Dimensions, Image, Platform, Modal } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as MediaLibrary from 'expo-media-library';
import FastImage from 'react-native-fast-image';
import ImagePicker from 'react-native-image-crop-picker';

import * as u from '../utils';
import * as s from '../utils/stream';
import * as f from '../utils/firebase';
import * as U from './Utils';
import * as I from './Icons';
import * as T from './Typography';
import * as Atoms from '../atoms';
import Button from './Button';
import ImageInitials from './ImageInitials';
import CameraRoll from './CameraRoll';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();
const { width: WIDTH } = Dimensions.get('window');


/**
 *
 *
 *
 */
const OPTS_PICKER = {
  cropperCircleOverlay: false,
  width: 600,
  height: 600,
  cropping: true,
  forceJpg: true,
  multiple: true,
};


/**
 *  CreatePost
 *
 *
 *  Resources:
 *  - https://docs.expo.io/bare/installing-unimodules
 *  - https://docs.expo.io/versions/latest/sdk/media-library
 */
export default function CreatePost(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ textValue, setText ] = React.useState();
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ hasPermission, setHasPermission ] = React.useState();
  const [ previewPhotos, setPreviewPhotos ] = React.useState();
  const [ currentPhotos, setCurrentPhotos ] = React.useState();
  React.useEffect(() => { onCameraAssets(); }, []);

  return (
    <Modal animationType={'slide'}>
      <S.Container behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <S.HeaderContainer>
          <U.ThreeColumns>
            <S.CloseWrapper onPress={props.onClose}>
              <I.Cross width={30} height={30} />
            </S.CloseWrapper>
            <T.H3>Create post</T.H3>
            <S.Button isLoading={isLoading} onPress={onPost}>
              <TT.H4>Post</TT.H4>
            </S.Button>
          </U.ThreeColumns>
        </S.HeaderContainer>
        <S.ScrollView>
          <S.PreviewTop>
            <ImageInitials size={'big'} isMe={true} />
            <S.PreviewInfo>
              <T.CMB>{userState.name}</T.CMB>
              <T.CS>{props.postingTo ?? 'Posting to Feed'}</T.CS>
            </S.PreviewInfo>
          </S.PreviewTop>
          <S.TextArea onChangeText={setText} value={textValue} />
          {currentPhotos?.map(getCurrentPhoto)}
          <S.CameraContainer>
            <U.SpaceBetween>
              <T.H3>Choose photos</T.H3>
              <T.H4 onPress={onSee}>See All</T.H4>
            </U.SpaceBetween>
            <U.Space height={10} />
            {getMaybePreview()}
          </S.CameraContainer>
        </S.ScrollView>
      </S.Container>
    </Modal>
  );

  /**
   *
   *
   *
   */
  function getMaybePreview() {

    if (!hasPermission) return <Permission />;
    return <Preview onPress={onOpenPicker} photos={previewPhotos} />;
  }

  /**
   *
   *
   *
   */
  function getCurrentPhoto(elm) {

    const style = { width: '100%', height: 200, borderRadius: 4 };
    const onRemove = () => setCurrentPhotos(prev => prev.filter(sub => sub !== elm));

    return (
      <S.ImageContainer key={elm.path}>
        <Image style={style} source={{uri: elm.path}} />
        <S.RemoveWrapper onPress={onRemove}>
          <I.Cross width={30} height={30} />
        </S.RemoveWrapper>
      </S.ImageContainer>
    );
  }

  /**
   *
    Array<{
      "exif": null,
      "filename": "IMG_0001.JPG",
      "path": "/Users/besartshyti/Library/Developer/CoreSimulator/Devices/42EC8047-2472-4662-8011-DFBCBD54F13B/data/Containers/Data/Application/DB9E1EAF-044D-4DBF-8AF4-C76CF32D25E1/tmp/react-native-image-crop-picker/6649EE7F-B38B-457A-9B92-9CF823DC0B50.jpg",
      "height": 2848,
      "width": 4288,
      "data": null,
      "modificationDate": "1441224147",
      "localIdentifier": "106E99A1-4F6A-45A2-B320-B0AD4A8E8473/L0/001",
      "size": 1882587,
      "sourceURL": "file:///Users/besartshyti/Library/Developer/CoreSimulator/Devices/42EC8047-2472-4662-8011-DFBCBD54F13B/data/Media/DCIM/100APPLE/IMG_0001.JPG",
      "mime": "image/jpeg",
      "cropRect": null,
      "duration": null,
      "creationDate": "1299975445"
    }>
   *
   */
  async function onOpenPicker() {

    const files = await ImagePicker.openPicker(OPTS_PICKER);
    setCurrentPhotos(files);
  }

  /**
   *
   *
   *
   */
  async function onPost() {

    setIsLoading(true);
    const [ name, id ] = props.toFeed?.split(':');
    const client = await s.connect();
    const currBase = client.feed(name, id);
    const opts = { verb: 'post', post: textValue || '', object: '{}' };
    if (currentPhotos) opts.assets = await getCurrImages();
    await currBase.addActivity(opts);

    await u.pause(5000);
    setIsLoading(false);
    props.onClose();
  }

  /**
   *
   *
   *
   */
  async function getCurrImages() {

    const res = await u.mapAsync(currentPhotos, async file => await f.upload(file));
    return res.map(e => ({type: 'image', url: `${f.baseImage}/${e.name}_800x800?alt=media`}));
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
    setPreviewPhotos(list.assets);
  }

  /**
   *
   *
   *
   */
  async function onSee() {

    if (hasPermission) return onOpenPicker();
    const res = await MediaLibrary.requestPermissionsAsync();
    if (res.granted) return setHasPermission(true);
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

S.Container = styled.KeyboardAvoidingView`
  flex: 1;
  background-color: ${p => p.theme.bg.primo};
  padding-top: ${NOTCH ? 50 : 20}px;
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

S.ScrollView = styled.ScrollView.attrs(p => ({
  contentContainerStyle: [{
    paddingBottom: 50,
    paddingTop: 15,
    paddingHorizontal: 15,
  }]
}))`

`;

S.CloseWrapper = styled.TouchableOpacity`
  width: 35px;
  height: 35px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
`;

S.RemoveWrapper = styled.TouchableOpacity`
  position: absolute;
  top: 10px;
  right: 10px;
  width: 35px;
  height: 35px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.due};
  border-radius: 20px;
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
  placeholder: 'What\'s on your mind?',
  multiline: true,
}))`
  margin-top: 10px;
  min-height: 130px;
  border-width: 0.5px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.primo};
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

S.ImageContainer = styled.View`
  position: relative;
  margin-bottom: 15px;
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

S.Button = styled(Button)`
  width: 70px;
  border-radius: 20px;
  height: 32px;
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
