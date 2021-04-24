import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components';
import FastImage from 'react-native-fast-image';
import * as T from './Typography';
import * as Atoms from '../atoms';


/**
 *
 *
 *
 *
 */
export default function ImageInitials(props) {

  const currUser = Recoil.useRecoilValue(Atoms.userState);
  const [ isError, setIsError ] = React.useState(false);
  const maybeSrc = (props.imageSrc ?? props.imgSrc ?? props.plainProfileUrl ?? props.profileImageUrl ?? props.photoURL);
  const maybeInit = getMaybeInit().toUpperCase();

  if (props.isMe) {

    const { isMe, ...rest } = props;

    return (
      <ImageInitials
        size={props.size}
        {...currUser}
        {...rest}
      />
    );
  }

  if (maybeSrc && !isError) {

    if (props.onPress) {
      return (
        <S.TouchContainer size={props.size} onPress={props.onPress}>
          <S.Image size={props.size} source={{uri: maybeSrc}} />
        </S.TouchContainer>
      );
    }

    return (
      <S.Container size={props.size}>
        <S.Image size={props.size} source={{uri: maybeSrc}} />
      </S.Container>
    );
  }

  if (props.onPress) {
    return (
      <S.TouchContainer size={props.size} onPress={props.onPress}>
        <S.CM size={props.size}>{maybeInit}</S.CM>
      </S.TouchContainer>
    );
  }

  return (
    <S.Container size={props.size}>
      <S.CM size={props.size}>{maybeInit}</S.CM>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getMaybeInit() {

    if (props.icon) return props.icon;
    if (props.inits) return props.inits;
    if (!props.firstName && !props.lastName) return trySplitName();
    if (!props.firstName) return props.lastName?.charAt(0);
    if (!props.lastName) return props.firstName?.charAt(0);
    return props.firstName?.charAt(0) + props.lastName?.charAt(0);
  }

  /**
   *
   *
   *
   */
  function trySplitName() {

    if (!props.name) return '';
    const parts = props.name.split(' ');
    return parts.map(elm => elm?.charAt(0)).join('');
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${p => p.theme.bg.due};
  width: 32px;
  height: 32px;
  border-radius: 200px;
  ${props => {
    if (!props.size) return '';
    if (props.size === 'sml') return `width: 25px; height: 25px`;
    if (props.size === 'mid') return `width: 40px; height: 40px`;
    if (props.size === 'big') return `width: 50px; height: 50px`;
    if (props.size === 'xl')  return `width: 55px; height: 55px`;
    if (props.size === 'xxl') return `width: 75px; height: 75px`;
    if (props.size === 'px')  return `width: 120px; height: 120px`;
    if (props.size === 'pxl') return `width: 135px; height: 135px`;
    if (props.size === 'tx')  return `width: 190px; height: 190px`;
  }}
`;

S.TouchContainer = styled.TouchableOpacity.attrs(p => ({

}))`
  display: flex;
  align-items: center;
  justify-content: center;
  background: ${p => p.theme.bg.due};
  width: 32px;
  height: 32px;
  border-radius: 200px;
  ${props => {
    if (!props.size) return '';
    if (props.size === 'sml') return `width: 25px; height: 25px`;
    if (props.size === 'mid') return `width: 40px; height: 40px`;
    if (props.size === 'big') return `width: 50px; height: 50px`;
    if (props.size === 'xl')  return `width: 55px; height: 55px`;
    if (props.size === 'xxl') return `width: 75px; height: 75px`;
    if (props.size === 'px')  return `width: 120px; height: 120px`;
    if (props.size === 'pxl') return `width: 135px; height: 135px`;
    if (props.size === 'tx')  return `width: 190px; height: 190px`;
  }}
`;

S.Image = styled(FastImage)`
  resize-mode: cover;
  width: 32px;
  height: 32px;
  border-radius: 200px;
  background: ${p => p.theme.bg.due};
  ${props => {
    if (!props.size) return '';
    if (props.size === 'sml') return `width: 25px; height: 25px`;
    if (props.size === 'mid') return `width: 40px; height: 40px`;
    if (props.size === 'big') return `width: 50px; height: 50px`;
    if (props.size === 'xl')  return `width: 55px; height: 55px`;
    if (props.size === 'xxl') return `width: 75px; height: 75px`;
    if (props.size === 'px')  return `width: 120px; height: 120px`;
    if (props.size === 'pxl') return `width: 135px; height: 135px`;
    if (props.size === 'tx')  return `width: 190px; height: 190px`;
  }}
`;

S.CM = styled(T.CM)`
  color: ${p => p.theme.txt.primo};
  ${props => {
    if (!props.size) return '';
    if (props.size === 'sml') return `font-size: 12px;`;
    if (props.size === 'mid') return `font-size: 14px;`;
    if (props.size === 'big') return `font-size: 18px; line-height: 24px;`;
    if (props.size === 'xl')  return `font-size: 18px; line-height: 24px;`;
    if (props.size === 'xxl') return `font-size: 22px; line-height: 30px;`;
    if (props.size === 'px')  return `font-size: 30px; line-height: 50px;`;
    if (props.size === 'pxl') return `font-size: 35px; line-height: 45px;`;
    if (props.size === 'tx')  return `font-size: 60px; line-height: 90px;`;
  }}
`;
