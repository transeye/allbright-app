import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { StyleSheet, Linking, ActivityIndicator, Share } from 'react-native';
import * as Nav from '@react-navigation/native';
import DeviceInfo from 'react-native-device-info';
import { createMaterialTopTabNavigator } from '@react-navigation/material-top-tabs';
import Markdown from 'react-native-markdown-display';
import duration from 'dayjs/plugin/duration';
import { Video, Audio } from 'expo-av';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';
import dayjs from 'dayjs';

import config from '../../config';
import * as utils from '../utils';
import * as f from '../utils/firebase';
import * as A from '../atoms';
import * as U from '../components/Utils';
import * as T from '../components/Typography';
import * as I from '../components/Icons';
import Button from '../components/Button';
import { BasicHeader } from '../components/Header';
import TabsHeader from '../components/TabsHeader';
import ImageInitials from '../components/ImageInitials';
import * as theme from '../components/Theme';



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
  const paramsLesson = R.head(params.lessonActivitiesCollection?.items ?? []);
  const videoRef = React.useRef(null);
  const nav = Nav.useNavigation();
  const [ userState, setUserState ] = Recoil.useRecoilState(A.userState);
  const [ startedCourses, setStartedCourses ] = Recoil.useRecoilState(A.startedCourses);
  const [ course, setCourse ] = React.useState(params.sys?.id ? params : undefined);
  const [ rawData, setRawData ] = React.useState();
  const [ info, setInfo ] = React.useState(params);
  const [ currLesson, setCurrLesson ] = React.useState(paramsLesson);
  const [ videoUrl, setVideoUrl ] = React.useState();
  React.useEffect(() => { onGetCourse(); }, [params.courseSlug]);
  React.useEffect(() => { getGetInfo(); }, [course?.sys?.id]);
  React.useEffect(() => { getVideoRaw(); updateStartedCourses(currLesson); }, [currLesson]);
  React.useEffect(() => { setAudio(); }, []);
  const title = currLesson?.activityTitle ?? info?.activityTitle;
  const maxLetter = DeviceInfo.hasNotch() ? 30 : 25;
  const worksheet = rawData?.lesson?.courseWorksheet?.url;
  const lessonTxt = currLesson?.activityIntroduction?.json?.content?.map(onOnlyText)?.join('\n\n')?.trim();

  const thisCourse = startedCourses?.filter(course => course.id === params.sys.id)[0];
  const myCompletedLessons = thisCourse?.completedLessons;

  return (
    <S.Container>
      <BasicHeader name={utils.trimStr(info.lessonName, maxLetter)} />
      <S.VideoContainer>
        {getVideoContent()}
      </S.VideoContainer>
      <S.ScrollView showsVerticalScrollIndicator={false}>
        <S.InnerPadding>
          <S.Row>
            <S.Title>
              <T.H4>{title}</T.H4>
            </S.Title>
            <S.IconWrapper onPress={() => shareEvent()}>
              <I.Share />
            </S.IconWrapper>
          </S.Row>
          <U.Space height={10} />
          <T.CL opacity={0.7}>{lessonTxt ?? info?.lessonIntroductionText}</T.CL>
          {/* <Markdown style={SS}>{info.lessonIntroductionText}</Markdown> */}
          <S.Activities>
            {info?.lessonActivitiesCollection?.items?.map(getActivity)}
          </S.Activities>
          {worksheet && (
            <S.Button onPress={async () => await Linking.openURL(worksheet)}>
              <I.Download fill={'white'} />
              <U.Space width={10} />
              <T.CM colour={'white'}>Download course worksheet</T.CM>
            </S.Button>
          )}
        </S.InnerPadding>
        <SubTabCourse {...rawData} />
        <U.Space height={20} />
      </S.ScrollView>
    </S.Container>
  );


  function getVideoContent() {

    const videoProps = {
      key: videoUrl,
      ref: videoRef,
      source: { uri: videoUrl },
      useNativeControls: true,
      shouldPlay: true,
      resizeMode:'contain',
    };

    if (userState?.isPaid || params?.isFree)
      return (
        <React.Fragment>
          <ActivityIndicator />
          {videoUrl && <S.Video {...videoProps}/>}
        </React.Fragment>
      );


    return (
      <S.UpgradeContainer>
        <Button onPress={() => nav.navigate('Subscribe')}>
          <T.CM colour={'white'}>Upgrade to unlock</T.CM>
          <U.Space width={5} />
          <II.Lock fill={'white'} />
        </Button>
      </S.UpgradeContainer>
    );
  }


  function onOnlyText(elm) {

    return elm.content.map(e => e?.value || '');
  }


  async function onGetCourse() {
    try {
      const data = await (
        await fetch(`${config.BASE_PATH}/api/content?courses=true`)
      ).json();

      const courseData = data?.find(
        ({urlSlug}) => urlSlug === params.courseSlug,
      );
      setCourse(courseData);
    } catch (err) {
      console.error(err);
      Sentry.captureException(err);
      nav.navigate('Courses');
    }
  }


  async function getGetInfo() {
    const id = course?.sys?.id;
    if (id) {
      const PATH_URL = config.BASE_PATH + '/api/content?course=' + id;
      try {
        const data = await (await fetch(PATH_URL)).json();
        const lesson = R.head(data.lesson.lessonActivitiesCollection.items);

        RN.unstable_batchedUpdates(() => {
          setRawData(data);
          setInfo(data.lesson);
          setCurrLesson(lesson);
        });
      } catch (err) {
        Sentry.captureException(err);
      }
    }
  }


  async function getVideoRaw() {

    if (!currLesson) return;
    let PATH_URL;
    try {
      const regex = currLesson.vimeoUrl[currLesson.vimeoUrl.length - 1] === '/' ? /https:\/\/vimeo.com\/(\d*)\// : /https:\/\/vimeo.com\/(\d*)/;
      const [ , VIMEO_ID ] = currLesson.vimeoUrl?.match(regex);
      PATH_URL = `https://player.vimeo.com/video/${VIMEO_ID}/config`;
    } catch (err) {
      Sentry.captureException('Inproperly formatted Vimeo URL');
    }
    try {
      const data = await (await fetch(PATH_URL)).json();
      const HLS = data.request.files.hls;
      setVideoUrl(HLS.cdns[HLS.default_cdn].url);
      const payload = { todos: { ...(userState.todos || {}), watch: true } };
      const currRes = await f.patch('users', userState.id, payload);
      setUserState(currRes);
    } catch (err) {
      Sentry.captureException(err);
    }
  }


  function getActivity(elm) {

    const isCompleted = myCompletedLessons?.some(lesson => lesson === elm.sys.id);
    const isCurrent = currLesson.sys.id === elm.sys.id;

    const subProps = {
      key: elm.sys.id,
      onPress: () => setCurrLesson(elm),
      isCurrent,
    };

    return (
      <S.Activity {...subProps}>
        {isCompleted ? <I.Tick /> : <I.Play />}
        <U.Space width={5} />
        <T.CM weight={'bold'} style={isCompleted && {opacity: 0.6}}>{elm.activityTitle}</T.CM>
        <T.CM style={{marginLeft: 'auto'}}>
          {dayjs.duration(elm.runtime, 'seconds').format('mm:ss')}
        </T.CM>
      </S.Activity>
    );
  }
  

  async function updateStartedCourses(elm) {

    let startedCoursesUpdate = [];
    startedCourses.forEach(e => {
      if (e.id !== params.sys.id) startedCoursesUpdate.push(e);
    });
    const currentLessonId = elm.sys.id;
    const currentCourse = startedCourses.find(e => e.id === params?.sys.id);
    const hasCourse = !!currentCourse;
    const hasLesson = currentCourse?.completedLessons.includes(currentLessonId);
    
    if (hasLesson) return setCurrLesson(elm);

    if (!hasCourse) {
      startedCoursesUpdate.push({id: params.sys.id, completedLessons : [currentLessonId]});
      const payload = utils.clean({
        courses: startedCoursesUpdate,
      });
      try {
        await f.patch('users', userState.id, payload);
      } catch(err) {
        Sentry.captureException(err);
      }
      setStartedCourses(startedCoursesUpdate);
    }

    if (hasCourse && !hasLesson) {
      const updatedLessons = currentCourse?.completedLessons.concat([currentLessonId]);
      startedCoursesUpdate.push({id : currentCourse.id, completedLessons : updatedLessons});
      const payload = utils.clean({
        courses: startedCoursesUpdate,
      });
      try {
        await f.patch('users', userState.id, payload);
      } catch(err) {
        Sentry.captureException(err);
      }
      setStartedCourses(startedCoursesUpdate);
    }
  }

  async function shareEvent() {
    const MESSAGE = [
      'Check out this course on AllBright:',
      `https://www.allbrightcollective.com/academy/${params.urlSlug}`,
    ].join('\n\n');

    const result = await Share.share({message: MESSAGE});
    if (result.action === Share.dismissedAction) return;
    if (!result.activityType) return;
    return;
  }
}


const setAudio = async () => {
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
    })
  } catch (err) {
    console.log(err)
  }
}

const Top = createMaterialTopTabNavigator();


export function SubTabCourse(props) {

  return (
    <Top.Navigator {...getSubProps()}>
      <Top.Screen name="Introduction">
        {() => <Introduction {...props} />}
      </Top.Screen>
      <Top.Screen name="Author Bio">
        {() => <AuthorBio {...props} />}
      </Top.Screen>
      <Top.Screen name="Reading List">
        {() => <ReadingList {...props} />}
      </Top.Screen>
    </Top.Navigator>
  );


  function getSubProps() {

    const TABS = [];
    if (props?.lesson?.lessonIntroductionText) TABS.push('Introduction');
    if (props?.lesson?.lessonAuthor) TABS.push('Author Bio');
    if (props?.lesson?.readingListUse) TABS.push('Reading List');

    return {
      initialRouteName: 'Introduction',
      tabBar: subProps => (<TabsHeader {...subProps} tabs={TABS} />),
    };
  }
}



export function Introduction(props) {

  return (
    <S.InnerContainer>
      <U.Space height={10} />
      <T.CL>
        {props?.lesson?.lessonIntroductionText}
      </T.CL>
    </S.InnerContainer>
  );
}



export function AuthorBio(props) {

  const authorName = props?.lesson?.lessonAuthor;
  const inits = authorName?.split(' ').map(e => e.charAt(0)).slice(0, 2).join(' ');
  const paragraphs = props?.lesson?.authorBiography?.json?.content;

  return (
    <S.InnerContainer>
      <U.Row style={{height: 80}}>
        <ImageInitials size={'xxl'} inits={inits} />
        <S.InnerInfo>
          <T.H4 numberOfLines={2}>{authorName}</T.H4>
          <T.CL opacity={0.5}>Author Bio</T.CL>
        </S.InnerInfo>
      </U.Row>
      <U.Space height={10} />
      <T.CL>{paragraphs?.map(onOnlyText)}</T.CL>
      {/* <Markdown style={SS}>{paragraphs?.map(onOnlyText) ?? ''}</Markdown> */}
      <U.Space height={10} />
    </S.InnerContainer>
  );


  function onOnlyText(elm) {

    return elm.content.map(e => e?.value || '');
  }
}



export function ReadingList(props) {

  return (
    <S.InnerContainer>
      <Markdown style={SS}>
        {props?.lesson?.readingListUse || ''}
      </Markdown>
    </S.InnerContainer>
  );
}



const SS = StyleSheet.create({
  text: { fontFamily: 'HK Grotesk', fontSize: 16, lineHeight: 22 },
  link: { color: theme.colours.teal },
});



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
  justify-content: flex-start;
  background: ${p => p.theme.bg.card};
  padding: 0px 15px;
`;

S.InnerInfo = styled.View`
  flex: 1;
  display: flex;
  flex-direction: column;
  justify-content: center;
  height: 100%;
  margin-left: 10px;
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
  background: ${p => p.theme.bg.card};
  border-color: ${p => p.theme.bg.overlay};
  margin-top: 30px;
`;

S.Activity = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  align-items: center;
  padding: 10px;
  ${p => p.isCurrent && `
    background: ${p.theme.colours.pillTeal};
  `}
`;

S.VideoContainer = styled.View`
  position: relative;
  height: 200px;
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.card};
`;

// S.Video = styled.View`
S.Video = styled(Video)`
  position: absolute;
  top: 0;
  height: 200px;
  width: 100%;
  background: ${p => p.theme.bg.card};
  background: transparent;
`;

S.UpgradeContainer = styled.View`

`;

S.Button = styled(Button)`
  margin: 20px 0px;
  display: flex;
  flex-direction: row;
  align-items: center;
`;


S.Title = styled.View`
  width: 90%;
  margin-right: 10px;
`;

S.Row = styled.View`
  flex-direction: row;
`;

S.IconWrapper = styled.TouchableOpacity`
`;

const II = {};

II.Lock = styled(I.Lock)`
  margin-top: -5px;
`;
