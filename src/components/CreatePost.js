import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import { Dimensions, Image, Platform, Modal } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import * as MediaLibrary from 'expo-media-library';
import ImagePicker from 'react-native-image-crop-picker';
import analytics from '@react-native-firebase/analytics';
import getVideoId from 'get-video-id';
import YoutubePlayer from "react-native-youtube-iframe";
import { Vimeo } from 'react-native-vimeo-iframe';


import * as u from '../utils';
import * as s from '../utils/stream';
import * as f from '../utils/firebase';
import * as U from './Utils';
import * as I from './Icons';
import * as T from './Typography';
import * as Atoms from '../atoms';
import Button from './Button';
import ImageInitials from './ImageInitials';



const NOTCH = DeviceInfo.hasNotch();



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
  const [ showCameraOpts, setShowCameraOpts ] = React.useState(false);
  const [ showVidInput , setShowVidInput ] = React.useState(false);
  const [ vidURL, setVidURL ] = React.useState();
  const [ vidPreview, setVidPreview ] = React.useState({});
  React.useEffect(() => { onCameraAssets(); }, []);

  return (
    <Modal animationType={'slide'}>
      <S.Container behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <S.HeaderContainer>
          <U.ThreeColumns>
            <S.CloseWrapper onPress={props.onClose}>
              <I.Cross width={30} height={30} />
            </S.CloseWrapper>
            <T.H4>Create post</T.H4>
            <S.Button isLoading={isLoading} onPress={onPost}>
              <TT.H5>Post</TT.H5>
            </S.Button>
          </U.ThreeColumns>
        </S.HeaderContainer>
        <S.ScrollView>
          <S.PreviewTop>
            <ImageInitials size={'big'} isMe={true} />
            <S.PreviewInfo>
              <T.CM weight={'bold'}>{userState.name}</T.CM>
              <T.CS>{props.postingTo ?? 'Posting to Feed'}</T.CS>
            </S.PreviewInfo>
          </S.PreviewTop>
          <S.TextArea onChangeText={setText} value={textValue} />
          {currentPhotos?.map(getCurrentPhoto)}
          {vidPreview.src && (
            <S.VidContainer>
              {getVideoContent()}
            </S.VidContainer>
          )}
          <S.IconsContainer>
            <S.Icon onPress={() => {
              setShowCameraOpts(true);
              setShowVidInput(false);
              setVidPreview({});
            }}>
              <I.Camera width={28} height={28}/>
            </S.Icon>
            <S.Icon onPress={() => {
              setShowVidInput(true);
              setShowCameraOpts(false);
            }}>
              <I.Play size={31}/>
            </S.Icon>
          </S.IconsContainer>
          {showCameraOpts && (
            <S.CameraContainer>
              <U.SpaceBetween>
                <T.H4>Choose photos</T.H4>
                <T.H5 onPress={onSee}>See All</T.H5>
              </U.SpaceBetween>
              <U.Space height={10} />
              {getMaybePreview()}
            </S.CameraContainer>
          )}
          {showVidInput && (
            <S.Input
              placeholder="Paste video URL here"
              value={vidURL}
              onChangeText={validateVidUrl}
              autocorrect={false}
            />
          )}
        </S.ScrollView>
      </S.Container>
    </Modal>
  );


  function getMaybePreview() {

    if (!hasPermission) return <Permission />;
    return <Preview onPress={onOpenPicker} photos={previewPhotos} />;
  }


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


  function validateVidUrl(url) {
    setVidPreview({});
    setVidURL(url);
    const id = getVideoId(url);
    if (id?.service === 'youtube') {
      setVidPreview({ platform: 'youtube', src: `https://www.youtube.com/embed/${id.id}?rel=0`, id: id.id });
    }
    if (id?.service === 'vimeo') {
      setVidPreview({ platform: 'vimeo', src: `https://player.vimeo.com/video/${id.id}?rel=0`, id: id.id });
    }
  }

  function getVideoContent() {

    if (vidPreview.platform === 'youtube') return (
        <YoutubePlayer
          height={300}
          videoId={vidPreview.id}
        />
    );

    if (vidPreview.platform === 'vimeo') return (
        <Vimeo
          videoId={vidPreview.id}
        />
    );

    return <></>;
  }


  async function onPost() {

    setIsLoading(true);
    const [ name, id ] = props.toFeed.split(':');
    const client = await s.connect();
    const currBase = client.feed(name, id);
    const opts = { verb: 'post', post: textValue || '', object: '{}' };
    if (id !== 'base') opts.feed_name = (await f.get('groups', id)).name;
    if (currentPhotos) opts.assets = await getCurrImages();
    if (vidPreview?.src) opts.video = vidPreview;
    await currBase.addActivity(opts);

    await analytics().logEvent('Engagement', {
      action: 'New Post',
      label: props.postingTo ?? 'Posting to Feed',
    });

    await u.pause(5000);
    setIsLoading(false);
    props.onClose();
  }


  async function getCurrImages() {

    const res = await u.mapAsync(currentPhotos, async file => await f.upload(file));
    return res.map(e => ({type: 'image', url: `${f.baseImage}/${e.name}_800x800?alt=media`}));
  }


  async function onCameraAssets() {

    const perm = await MediaLibrary.getPermissionsAsync();
    if (!perm.granted) return;
    // TODO

    const opts = {first: 3, mediaType: ['photo']};
    const list = await MediaLibrary.getAssetsAsync(opts);

    setHasPermission(true);
    setPreviewPhotos(list.assets);
  }


  async function onSee() {

    if (hasPermission) return onOpenPicker();
    const res = await MediaLibrary.requestPermissionsAsync();
    if (res.granted) return setHasPermission(true);
  }


  function Permission() {

    return (
      <SS.Permission>
        <T.H4>No permission</T.H4>
        <U.Space height={10} />
        <Button onPress={onPress} style={{width: 150, height: 40}}>
          Access Library
        </Button>
      </SS.Permission>
    );


    async function onPress() {

      const res = await MediaLibrary.requestPermissionsAsync();
      if (res.granted) return setHasPermission(true);
      // TODO
    }
  }
}



export function Preview(props) {

  return (
    <React.Fragment>
      <S.PreviewContainer>
        {props.photos?.map(getPreview)}
      </S.PreviewContainer>
    </React.Fragment>
  );


  function getPreview(elm, idx) {

    const isLast = (idx === 2);
    const style = {height: 150, borderRadius: 10, borderColor: 'rgb(220, 220, 220)', borderWidth: 0.5};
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



const S = {};

S.SuperContainer = styled.Modal`

`;

S.Container = styled.KeyboardAvoidingView`
  flex: 1;
  background-color: ${p => p.theme.bg.card};
  padding-top: ${NOTCH ? 50 : 20}px;
`;

S.HeaderContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-end;
  padding: 5px 10px;
  border-bottom-width: 0.5px;
  border-color: ${p => p.theme.bg.overlay};
`;

S.SubOneContainer = styled.View`
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  contentContainerStyle: [{
    paddingBottom: 50,
    paddingTop: 15,
    paddingHorizontal: 15,
  }],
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
  background: ${p => p.theme.bg.overlay};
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
  placeholderTextColor: p.theme.txt.placeholder,
  placeholder: 'What\'s on your mind?',
  multiline: true,
}))`
  margin-top: 10px;
  min-height: 130px;
  border-width: 0.5px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.card};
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

S.IconsContainer = styled.View`
  display: flex;
  flex-direction: row;
`;

S.Icon = styled.TouchableOpacity`
  display: flex;
  margin: 3px;
`;

S.Input = styled.TextInput`
  height: 50px;
  font-family: 'HK Grotesk';
  margin-top: 10px;
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border: 0.5px solid ${p => p.theme.bg.overlay};
  border-radius: 4px;
  padding-left: 15px;
`;

S.VidContainer = styled.View`
  height: 240px;
  width: 101%;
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



const TT = {};

TT.H5 = styled(T.H5)`
  color: rgb(255, 255, 255);
`;



const SS = {};

SS.Permission = styled.View`
  display: flex;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.card};
  height: 150px;
  border-radius: 4px;
  width: 100%;
`;
