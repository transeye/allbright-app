import React from 'react';
import styled from 'styled-components/native';

import config from '../../config';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as Icons from '../components/Icons';
import Button from '../components/Button';
import WhatsYourMind from '../components/WhatsYourMind';
import { Placeholders } from '../components/ActivityLoading';
import Activity from '../components/Activity';
import * as AuthContext from '../components/AuthContext';


/**
 *
 *
 *
 */
export default function Group(props) {
  // console.log(`Group:props`, props);
  const info = props.route.params;
  const auth = React.useContext(AuthContext.Context);
  const [ feed, setFeed ] = React.useState();
  React.useEffect(() => { onGetGroupFeed(); }, []);

  return (
    <S.Container>
      <S.HeaderContainer>
        <S.BackWrapper onPress={() => props.navigation.pop()}>
          <Icons.ArrowLeft color={'white'} />
        </S.BackWrapper>
      </S.HeaderContainer>
      <S.InnerContainer>
        <S.InnerInfo>
          <S.Image source={{uri: info.imageSrc}} />
          <T.H3>{info.name}</T.H3>
          <U.Space height={10} />
          <T.CM>{info.description}</T.CM>
          <U.Space height={20} />
          {getButtonAction()}
        </S.InnerInfo>
        <WhatsYourMind />
        {feed?.reduce(getSingleFeed, []) ?? <Placeholders />}
      </S.InnerContainer>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getSingleFeed(acc, elm, idx) {

    // if (idx > 0 && idx % 2 === 0) {
    //   acc.push(<FeedCarousel key={idx} />);
    // }

    const subProps = { key: elm.id, isShort: true, ...elm };
    acc.push(<Activity {...subProps} />);
    return acc;
  }

  /**
   *
   *
   *
   */
  async function onGetGroupFeed() {

    const PATH_URL = `${config.BASE_PATH}/api/stream/group?id=${info.id}`;
    const opts = { headers: { JWT: auth.info.JWT } };
    const data = await (await fetch(PATH_URL, opts)).json();
    setFeed(data);
  }

  /**
   *
   *
   *
   */
  function getButtonAction() {

    // return (
    //   <Button>
    //     JOIN GROUP
    //   </Button>
    // );

    return (
      <S.ButtonContainer>
        <Button style={{flex: 1}} isTertiary={true}>
          LEAVE
        </Button>
        <U.Space width={10} />
        <Button style={{flex: 1}}>
          VIEW MEMBERS
        </Button>
      </S.ButtonContainer>
    );
  }
}


/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  flex: 1;
  background: rgb(249, 244, 241);
`;

S.HeaderContainer = styled.View`
  display: flex;
  flex-direction: row;
  padding-top: 50px;
  padding-bottom: 16px;
  padding-left: 10px;
  width: 100%;
  background: rgb(242, 231, 223);
  border-color: rgb(242, 231, 223);
  border-bottom-width: 1px;
`;

S.BackWrapper = styled.TouchableOpacity`
  width: 50px;
`;

S.InnerContainer = styled.ScrollView`
  display: flex;
`;

S.InnerInfo = styled.View`
  display: flex;
  align-items: center;
  padding: 0px 15px;
  padding-bottom: 20px;
  background: rgb(255, 255, 255);
`;

S.ButtonContainer = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

S.Image = styled.Image`
  width: 132px;
  height: 132px;
  border-radius: 4px;
  margin-bottom: 15px;
`;
