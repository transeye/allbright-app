import React from 'react';
import { ActivityIndicator, Modal } from 'react-native';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import DeviceInfo from 'react-native-device-info';
import { BlurView } from 'expo-blur';
import FastImage from 'react-native-fast-image';
import ImagePicker from 'react-native-image-crop-picker';
import * as Sentry from '@sentry/react-native';

import * as Atoms from '../atoms';
import * as firebase from '../utils/firebase';
import * as utils from '../utils';
import * as H from '../utils/hooks';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as U from '../components/Utils';
import * as u from '../utils';
import { TinyButton } from '../components/Button';
import ImageInitials from '../components/ImageInitials';
import { BasicHeader } from '../components/Header';
import config from '../../config';

const NOTCH = DeviceInfo.hasNotch();

const OPTS_PICKER = {
  cropperCircleOverlay: true,
  width: 600,
  height: 600,
  cropping: true,
  forceJpg: true,
};

export default function ChatPaneInfo(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const others = props.route.params.members.filter(e => e.id !== userState.id);
  const userIds = props.route.params.members.map(member => member.id);
  const isOwner = props.route.params.isOwner;
  const isAB = userState.id === config.ALLBRIGHT;
  const canEdit = isOwner && isAB;
  const { channel } = H.useWatchChannel(props.route.params);
  const [ isLoading, setIsLoading ] = React.useState(false);
  const [ imageUrl, setImageUrl ] = React.useState(channel?.data?.image);
  const [ users, onNext ] = H.useGetInfoUsers(userIds);
  const [ showRemoveMemberModal, setShowRemoveMemberModal ] = React.useState({});
  const [ isEditingName, setIsEditingName ] = React.useState(false);

  React.useEffect(() => setImageUrl(channel?.data?.image), [channel]);

  return (
    <S.BlurWrapper>
    <BasicHeader name={'Group Information'}/>
      {!isOwner && isAB &&
      <S.InfoContainer>
        <T.CL opacity={0.5}>You can only edit Group information for Group messages which you created.</T.CL>
      </S.InfoContainer>
      }
      <GroupInformation/>
    </S.BlurWrapper>
  );

  function GroupInformation () {
    const [ newChatName, setNewChatName ] = React.useState(channel?.data.name);

    return (
      <S.InfoContainer>
      {Object.keys(showRemoveMemberModal).length > 0 && RemoveMemberModal(showRemoveMemberModal)}
        <S.ImageWrapper isLoading={isLoading} onPress={onPressCamera}>
          {getInnerImage()}
        </S.ImageWrapper>
        <S.ChannelName>
          {isEditingName &&
          <>
            <S.ChatNameInput
            hint={channel?.data?.name || 'Add chat name here'}
            value={newChatName}
            onChangeText={txt => { channel.keystroke(); setNewChatName(txt); }}
            />
            <S.NameButtons>
              <S.Button onPress={updateChatName}>
                <S.TickWrapper>
                  <I.Tick color={'#414143'}/>
                </S.TickWrapper>
              </S.Button>
              <S.Button onPress={() => setIsEditingName(false)}>
                <S.TickWrapper>
                  <I.Cross color={'#414143'}/>
                </S.TickWrapper>
              </S.Button>
            </S.NameButtons>
          </> }
          { !isEditingName && <T.H3 onPress={() => setIsEditingName(true)}>{channel?.data?.name || others.reduce(getOthersName, []).join(', ')}</T.H3> }
          { canEdit && !isEditingName &&
            <S.IconWrapper onPress={() => setIsEditingName(true)}>
              <I.Pen color={'#414143'} onPress={() => setIsEditingName(true)}/>
            </S.IconWrapper>
          }
        </S.ChannelName>
        <U.Space height={10} />
        { canEdit && <TinyButton isRound onPress={() => removeGroupData()}>Remove image &amp; name</TinyButton>}
        <S.MembersHeader>
          <S.MembersTitle>Members</S.MembersTitle>
        </S.MembersHeader>
        <S.Users>
          <S.FlatList
            data={users}
            onEndReached={onNext}
            keyExtractor={onGetKey}
            ListEmptyComponent={<ActivityIndicator />}
            onEndReachedThreshold={0.8}
            renderItem={onGetUser}
            />
        </S.Users>
      </S.InfoContainer>
    );



    async function onPressCamera() {

      setIsLoading(true);
      try {
        const file = await ImagePicker.openPicker(OPTS_PICKER);
        const response = await firebase.upload(file);
        const IMAGE_URL = `${firebase.baseImage}/${response.name}_800x800?alt=media`;
        await channel.updatePartial({ set:{ image: IMAGE_URL } });
        await utils.pause(4000);
        setImageUrl(IMAGE_URL);
        setIsLoading(false);
      } catch (err) {
        Sentry.captureException(err);
      }
    }
    function getInnerImage() {

      if (isLoading) { return <ActivityIndicator size={'large'} />; }
      if (imageUrl) { return <S.FastImage source={{uri: imageUrl}} />; }
      if (others?.length > 1) { return <I.Group width={135} height={135} />; }
      const [ other = {} ] = others ?? [];
      const subProps = { size: 'pxl', ...other };
      return <ImageInitials {...subProps} />;
    }

    async function updateChatName () {
      await channel.updatePartial({ set:{ name: newChatName } });
      setIsEditingName(false);
    }

    function getOthersName(acc, elm, idx, self) {

      if (self.length === 1) { return [elm.name ?? 'undefined']; }
      return acc.concat(elm.firstName);
    }

    function onGetKey(elm) {
      return elm.user.uid ?? elm.user.id;
    }

    function onGetUser(elm) {

      const user = elm.item.user;
      const desc = ['Digital', 'Allbright'].filter(e => e).join(' - ');

      return (
        <S.Name>
          <ImageInitials size={'big'} {...user}/>
          <S.UserInfoContainer>
            <T.H5>{user.name}</T.H5>
            {!!desc && <T.CS>{u.trimStr(desc, 25)}</T.CS>}
          </S.UserInfoContainer>
          { canEdit && (
            <S.RemoveWrapper onPress={() => removeUser(user)}>
              <I.ProfileMinus color={'#414143'}/>
            </S.RemoveWrapper>
          )}
        </S.Name>
      );
    }


    async function removeUser(user){

      setShowRemoveMemberModal(user);
    }


    async function removeGroupData() {
      setIsLoading(true);
      setImageUrl('');
      setNewChatName('');

      const toUnset = [];
      if (channel.data.image) { toUnset.push('image'); }
      if (channel.data.name) { toUnset.push('name'); }
      await channel.updatePartial({ unset: toUnset });
      setIsLoading(false);
    }

  }

  function RemoveMemberModal (user) {

    if (others.length === 1) {

      return (
        <Modal animationType={'slide'} onClose={() => setShowRemoveMemberModal({})}>
          <BasicHeader title={''}/>
          <S.Content>
            <T.CL opacity={0.5}>It is not possible to remove this user from the chat.</T.CL>
          </S.Content>
      </Modal>
      );
    }

    return (
      <Modal animationType={'slide'} onClose={() => setShowRemoveMemberModal({})}>
        <BasicHeader title={''}/>
        <S.Content>
          <T.CL opacity={0.5}>Are you sure you want to remove this user from the chat?</T.CL>
          <U.Space height={20} />
          <T.CS>This action cannot be undone and you cannot recreate a DM with these members again</T.CS>
          <U.Space height={20} />
          <S.ButtonsContainer>
            <TinyButton isRound onPress={async() => {
              await channel.removeMembers([user.id], {text: user.name + ' left the channel'});
              setShowRemoveMemberModal({});
              }}>Yes</TinyButton>
            <TinyButton isRound onPress={() => setShowRemoveMemberModal({})}>No</TinyButton>
          </S.ButtonsContainer>
        </S.Content>
      </Modal>
    );
  }

}




const S = {};

S.BlurWrapper = styled(BlurView).attrs(p => ({
  tint: p.theme.isDark ? 'dark' : 'light',
  intensity: p.theme.isDark ? 70 : 50,
}))`
  flex: 1;
`;

S.FlatList = styled.FlatList.attrs(() => ({
  showsVerticalScrollIndicator: true,
  scrollEnabled: true,
  contentContainerStyle: [{
    paddingTop: 10,
    paddingBottom: 20,
  }],
}))`
  flex: 1;
`;

S.FastImage = styled(FastImage).attrs(() => ({
  resizeMode: 'cover',
}))`
  width: 135px;
  height: 135px;
  border-radius: 70px;
`;

S.HeaderContainer = styled.View`
  padding-top: ${NOTCH ? 50 : 30}px;
  padding-bottom: 5px;
  width: 100%;
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
  border-bottom-width: 0.5px;
  display: flex;
  flex-direction: row;
  z-index: 2;
`;

S.BackWrapper = styled.TouchableOpacity`
  width: 50px;
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: center;
  padding-left: 5px;
`;

S.InfoContainer = styled.View`
  margin-top: 30px;
  display: flex;
  flex-direction: column;
  align-items: center;
`;

S.Users = styled.View`
  display: flex;
  flex-direction: column;
  align-items: center;
`;

S.Name = styled.View`
  width: 100%;
  display: flex;
  flex-direction: row;
  padding-top: 15px;
  padding-horizontal: 15px;
`;

S.RemoveWrapper = styled.TouchableOpacity`
  align-items: center;
  background-color: ${p => p.theme.bg.overlay};
  border-radius: 20px;
  display: flex;
  flex-direction: row;
  justify-content: center;
  height: 40px;
  margin-left: auto;
  padding: 8px 0px;
  width: 50px;
`;

S.ImageWrapper = styled.TouchableOpacity`
  width: 120px;
  height: 120px;
  border-radius: 80px;
  background: rgb(200, 200, 200);
  display: flex;
  justify-content: center;
  align-items: center;
  margin-bottom: 30px;
`;

S.RemoveUser = styled.Text`
  padding: 15px;
`;

S.Member = styled.Text`
  padding: 15px;
`;

S.UserInfoContainer = styled.View`
  display: flex;
  flex-direction: column;
  padding-horizontal: 15px;
`;

S.ChannelName = styled.View`
  display: flex;
  flex-direction: row;
  max-width: 80%;
`;

S.ChatNameInput = styled.TextInput`
  height: 30px;
  font-family: 'HK Grotesk';
  font-style: normal;
  font-weight: normal;
  font-size: 16px;
  color: ${p => p.theme.txt.primo};
  background: ${p => p.theme.bg.card};
  border: 0.5px solid ${p => p.theme.bg.overlay};
  border-radius: 4px;
  padding-left: 15px;
  width: 150px;
`;

S.NameButtons = styled.View`
  display: flex;
  flex-direction: row;
`;

S.Button = styled.TouchableOpacity`
  height: 30px; 
  margin-horizontal: 2px;
  width: 30px;
`;

S.TickWrapper = styled.View`
  align-items: center;
  background-color: ${p => p.theme.bg.overlay};
  border-radius: 10px;
  display: flex;
  height: 30px;
  justify-content: center;
  margin-horizontal: 10px;
  width: 30px;
`;

S.IconWrapper = styled.View`
  align-items: center;
  background-color: ${p => p.theme.bg.overlay};
  border-radius: 15px;
  display: flex;
  height: 30px;
  justify-content: center;
  margin-horizontal: 10px;
  width: 30px;
`;

S.MembersTitle = styled(T.H4)`
`;

S.ProfileWrapper = styled.TouchableOpacity`
  align-items: center;
  background-color: ${p => p.theme.bg.overlay};
  border-radius: 20px;
  display: flex;
  height: 40px;
  justify-content: center;
  position: absolute;
  right: 20px;
  width: 50px;
`;

S.MembersHeader = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: center;
  margin-top: 40px;
  position: relative;
  width: 100%;
`;

S.AddButton = styled(TinyButton)`
  background-color: ${p => p.theme.bg.overlay};
`;

S.Content = styled.View`
  padding: 40px;
`;

S.ButtonsContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: center;
`;
