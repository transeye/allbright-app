import React from 'react';
import styled from 'styled-components/native';
import RN, { ActivityIndicator } from 'react-native';
import * as Nav from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import duration from 'dayjs/plugin/duration';
import { Video } from 'expo-av';
import * as R from 'ramda';
import dayjs from 'dayjs';

import config from '../../config';
import * as utils from '../utils';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';
import * as AuthContext from '../components/AuthContext';
import TabsHeader from '../components/TabsHeader';


/**
 *
 *
 *
 */
dayjs.extend(duration);


/**
 *  Course
 *
 *
 *
 *  Resources:
 *  - https://stackoverflow.com/q/53220524
 *  - https://developer.apple.com/streaming
 */
export default function Course(props) {

  const params = props.route.params;
  const paramsLesson = R.head(params.lessonActivitiesCollection.items);
  const videoRef = React.useRef(null);
  const navigation = Nav.useNavigation();
  const auth = React.useContext(AuthContext.Context);
  const [ rawData, setRawData ] = React.useState();
  const [ info, setInfo ] = React.useState(params);
  const [ currLesson, setCurrLesson ] = React.useState(paramsLesson);
  const [ videoUrl, setVideoUrl ] = React.useState();
  React.useEffect(() => { getGetInfo(); }, []);
  React.useEffect(() => { getVideoRaw(); }, [currLesson]);
  const title = currLesson?.activityTitle ?? info?.activityTitle;
  const maxLetter = DeviceInfo.hasNotch() ? 30 : 25;

  return (
    <S.Container>
      <BasicHeader name={utils.trimStr(info.lessonName, maxLetter)} />
      <S.VideoContainer>
        <ActivityIndicator />
        {videoUrl && (
          <S.Video
            key={videoUrl}
            ref={videoRef}
            source={{uri: videoUrl}}
            useNativeControls
            resizeMode="contain"
          />
        )}
      </S.VideoContainer>
      <S.ScrollView showsVerticalScrollIndicator={false}>
        <S.InnerPadding>
          <T.H3>{title}</T.H3>
          <U.Space height={10} />
          <T.CL>{info.lessonIntroductionText}</T.CL>
          <S.Activities>
            {info.lessonActivitiesCollection.items.map(getActivity)}
          </S.Activities>
          <S.Button>
            DOWNLOAD COURSE WORKSHEET
          </S.Button>
        </S.InnerPadding>
        <SubTabCourse />
        <U.Space height={20} />
      </S.ScrollView>
    </S.Container>
  );

  /**
   *
   *
   *
   */
  async function getGetInfo() {

    const { id } = props.route.params.sys;
    const PATH_URL = config.BASE_PATH + '/api/content?course=' + id;
    const data = await (await fetch(PATH_URL)).json();
    console.log(`data`, JSON.stringify(data, null, 2));
    const lesson = R.head(data.lesson.lessonActivitiesCollection.items);

    RN.unstable_batchedUpdates(() => {
      setRawData(data);
      setInfo(data.lesson);
      setCurrLesson(lesson);
    });
  }

  /**
   *
   *
   *
   */
  async function getVideoRaw() {

    if (!currLesson) return;
    const [ , VIMEO_ID ] = currLesson.vimeoUrl.match(/https:\/\/vimeo.com\/(\d*)\//);
    const PATH_URL = `https://player.vimeo.com/video/${VIMEO_ID}/config`;
    const data = await (await fetch(PATH_URL)).json();
    const HLS = data.request.files.hls;
    setVideoUrl(HLS.cdns[HLS.default_cdn].url);
  }

  /**
   *
   *
   *
   */
  function getActivity(elm) {

    const subProps = {
      key: elm.sys.id,
      onPress: () => setCurrLesson(elm),
    };

    return (
      <S.Activity {...subProps}>
        <I.Play />
        <U.Space width={5} />
        <T.CMB>{elm.activityTitle}</T.CMB>
        <T.CM style={{marginLeft: 'auto'}}>
          {dayjs.duration(elm.runtime, 'seconds').format('mm:ss')}
        </T.CM>
      </S.Activity>
    );
  }
}


/**
 *
 *
 *
 */
const Top = createMaterialTopTabNavigator();


/**
 *
 *
 *
 */
export function SubTabCourse(props) {

  return (
    <Top.Navigator {...getSubProps()}>
      <Top.Screen name="Introduction" component={Introduction} />
      <Top.Screen name="Author Bio"   component={AuthorBio} />
      <Top.Screen name="Reading List" component={ReadingList} />
    </Top.Navigator>
  );

  /**
   *
   *
   *
   */
  function getSubProps() {

    const TABS = [
      'Introduction',
      'Author Bio',
      'Reading List',
    ];

    return {
      initialRouteName: 'Introduction',
      tabBar: subProps => (<TabsHeader {...subProps} tabs={TABS} />),
    };
  }
}


/**
 *
 *
 *
 */
export function Introduction(props) {

  return (
    <S.InnerContainer />
  );
}


/**
 *
 *
 *
 */
export function AuthorBio(props) {

  return (
    <S.InnerContainer />
  );
}


/**
 *
 *
 *
 */
export function ReadingList(props) {

  return (
    <S.InnerContainer />
  );
}


/**
 *
 *
 *
 */
const S = {};

S.SafeArea = styled.View`
  position: relative;
  flex: 1;
`;

S.Container = styled.View`
  flex: 1;
  display: flex;
`;

S.InnerContainer = styled.View`
  flex: 1;
  display: flex;
  height: 100px;
  background: ${p => p.theme.bg.primo};
`;

S.ScrollView = styled.ScrollView.attrs(p => ({

}))`

`;

S.InnerPadding = styled.View`
  padding: 10px 15px;
`;

S.Activities = styled.View`
  border-width: 1px;
  border-radius: 4px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
  margin-top: 30px;
`;

S.Activity = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 10px;
`;

S.VideoContainer = styled.View`
  position: relative;
  height: 200px;
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.primo};
`;

// S.Video = styled.View`
S.Video = styled(Video)`
  position: absolute;
  top: 0;
  height: 200px;
  width: 100%;
  background: ${p => p.theme.bg.primo};
  background: transparent;
`;

S.Button = styled(Button)`
  border-radius: 10px;
  margin: 20px 0px;
`;
