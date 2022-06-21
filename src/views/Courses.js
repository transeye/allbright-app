import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import * as R from 'ramda';
import * as Sentry from '@sentry/react-native';

import config from '../../config';
import * as c from '../constants';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import Button, { TinyButton } from '../components/Button';
import CourseCard from '../components/Course.Card';
import PromoBanner from '../components/PromoBanner';

const NOTCH = DeviceInfo.hasNotch();



const OPTS_A = [
  'Diversity & Inclusion',
  'Personal Development',
  'Pivoting',
  'Business Toolkit',
  'Leadership',
  'Networking',
  'Confidence',
  'Financial Wellness',
  'Negotiation',
  'Resilience',
  'Mindfulness',
];



const OPTS_B = [
  'Her Story',
  'Short Courses',
  'Be Inspired',
];



export default function Courses(props) {

  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ isOpen, setIsOpen ] = React.useState(false);
  const [ opts, setOpts ] = React.useState();
  const [ currOff, setCurrOff ] = React.useState(5);
  const [ courses, setCourses ] = React.useState();
  const [ subCourses, setSubCourses ] = React.useState();
  const [ showAccessCourses, setShowAccessCourses ] = React.useState(false);
  React.useEffect(() => { onGetCourses(); }, []);
  React.useEffect(() => { onSubCourses(); }, [opts]);

  return (
    <S.Container>
      <S.ScrollView>
      <PromoBanner page="academy" />
        {getInnerContent()}
      </S.ScrollView>
      <S.Button onPress={() => setIsOpen(true)}>
        <T.C color={'white'}>FILTER</T.C>
        <S.IconWrapper>
          {subCourses && <S.Circle />}
          <I.Filter color={'white'} />
        </S.IconWrapper>
      </S.Button>
      {isOpen && (
        <ModeFilter
          onClear={onClear}
          setIsOpen={setIsOpen}
          setOpts={setOpts}
          opts={opts}
          canFilter={!userState.isClub}
          showAccessCourses={showAccessCourses}
          setShowAccessCourses={setShowAccessCourses}
        />
      )}
    </S.Container>
  );


  function getInnerContent() {

    const currWin = [0, currOff];
    if (isLoading) return <S.ActivityIndicator />;
    const currData = subCourses ? subCourses : courses;
    const hasLimitedAccess = showAccessCourses && !userState.isPaid;
    const lessons = currData?.lessonCollection?.items;
    const shownLessons = hasLimitedAccess ? lessons.filter(e => e.isFree) : lessons;
    const currPage = shownLessons?.slice(...currWin);
    const onMore = () => setCurrOff(prev => (prev + 5));

    return (
      <React.Fragment>
        {currPage?.map(getCourse)}
        {currOff < shownLessons?.length && <S.MoreButton onPress={onMore} name={'SHOW MORE'} />}
      </React.Fragment>
    );
  }


  function onClear() {

    return RN.unstable_batchedUpdates(() => {
      setOpts(undefined);
      setIsOpen(false);
      setSubCourses(undefined);
      setShowAccessCourses(false);
    });
  }

  /**
   *
   *
   *  /api/content?courses=true&clause=["Mindfulness"]
   */
  async function onSubCourses() {

    if (!opts || R.isEmpty(opts)) return setSubCourses(courses);
    setIsLoading(true);

    const clause = JSON.stringify(opts);
    const query = `courses=true&clause=${encodeURIComponent(clause)}`;
    const PATH_URL = config.BASE_PATH + '/api/content?' + query;
    try {
      const data = await (await fetch(PATH_URL)).json();
      setSubCourses(data);
    } catch (err) {
      Sentry.captureException(err);
    }
    setIsLoading(false);
  }


  async function onGetCourses() {

    const maybeCache = await AsyncStorage.getItem(c.CACHE_COURSES);
    if (maybeCache) { setCourses(JSON.parse(maybeCache)); setIsLoading(false); }

    const PATH_URL = config.BASE_PATH + '/api/content?courses=true';
    try {
      const data = await (await fetch(PATH_URL)).json();
      setCourses(data);
      setIsLoading(false);

      const writeCache = JSON.stringify(data);
      await AsyncStorage.setItem(c.CACHE_COURSES, writeCache);
    }  catch (err) {
      Sentry.captureException(err);
    }
  }


  function getCourse(elm) {

    const subProps = { key: elm?.sys?.id, ...elm };
    return <CourseCard {...subProps} />;
  }
}


export function ModeFilter(props) {

  const initOpts = props.opts ?? [];
  const [ opts, setOpts ] = React.useState(initOpts);

  return (
    <Modal animationType={'slide'}>
      <SA.Container>
        <SA.InnerTop>
          <T.H2>Filter</T.H2>
          <SA.TinyButton name={'CLEAR'} onPress={() => props.onClear()} />
          <SA.TouchClose onPress={() => props.setIsOpen(false)}>
            <I.Cross size={32} />
          </SA.TouchClose>
        </SA.InnerTop>
        <SA.ScrollView>
          <U.Space height={20} />
          {props.canFilter &&
            <S.TickBoxWrapper>
              <S.TickBox
                onPress={() => props.setShowAccessCourses(!props.showAccessCourses)}
                showAccessCourses={props.showAccessCourses}
              >
                {props.showAccessCourses && <I.Tick color={'white'} height={'27px'} width={'27px'}/>}
              </S.TickBox>
              <T.CXL>Only show courses available with my membership</T.CXL>
            </S.TickBoxWrapper>
          }
          <T.H3>Categories</T.H3>
          <SA.OptionsContainer>
            {OPTS_A.map(getOption)}
          </SA.OptionsContainer>
          <U.Space height={20} />
          <T.H3>Course type</T.H3>
          <SA.OptionsContainer>
            {OPTS_B.map(getOption)}
          </SA.OptionsContainer>
        </SA.ScrollView>
        <SA.InnerBottom>
          <Button
            onPress={onSearch}
            name={'SHOW RESULTS'}
          />
        </SA.InnerBottom>
      </SA.Container>
    </Modal>
  );


  function onSearch() {

    const currOpts = opts;
    props.setIsOpen(false);
    if (R.isEmpty(currOpts)) return props.setOpts();
    props.setOpts(currOpts);
  }


  function getOption(elm) {

    const isSelect = opts.includes(elm);
    const onPress = () => setOpts(onChange);
    const subProps = { key: elm, onPress, isSelect };
    const color = isSelect ? 'rgb(255, 255, 255)' : '';

    return (
      <SA.Option {...subProps}>
        <T.CMX weight={'bold'} color={color}>
          {elm.toUpperCase()}
        </T.CMX>
      </SA.Option>
    );


    function onChange(prev) {
      const noElm = e => e !== elm;
      if (!prev.includes(elm)) return prev.concat(elm);
      return prev.filter(noElm);
    }
  }
}




const S = {};

S.Container = styled.View`
  position: relative;
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 10,
    paddingBottom: 60,
  }],
}))`
`;

S.ActivityIndicator = styled.ActivityIndicator`
  margin-top: 15px;
`;

S.Button = styled(Button)`
  position: absolute;
  bottom: 15px;
  z-index: 1;
  width: 110px;
  height: 40px;
  align-self: center;
`;

S.MoreButton = styled(TinyButton)`
  margin: 10px auto;
`;

S.IconWrapper = styled.View`
  position: relative;
  margin-left: 3px;
  margin-top: -2px
`;

S.Circle = styled.View`
  position: absolute;
  z-index: 2;
  width: 8px;
  height: 8px;
  border-radius: 10px;
  background: ${p => p.theme.colours.teal};
  top: 2px;
  right: 0px;
`;

S.Separator = styled.View`
  width: 60%;
  margin: 15px auto;
  border-bottom-width: 3px;
  border-color: ${p => p.theme.bg.due};
`;

S.SectionContainer = styled.View`
  padding: 0px 15px;
  margin-bottom: 10px;
`;

S.TickBox = styled.TouchableOpacity`
  background-color: ${p => p.showAccessCourses ? '#77C8C3' : p.theme.bg.due};
  border: ${p => p.showAccessCourses ? 'none' : 'solid 0.5px #C1BBB6'};
  display: flex;
  height: 27px;
  margin-horizontal: 12px;
  width: 27px;
`;

S.TickBoxWrapper = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  margin: 0 0 20px 0;
`;

const SA = {};

SA.Container = styled.View`
  flex: 1;
  padding-top: ${NOTCH ? 40 : 20}px;
  background: ${p => p.theme.bg.primo};
`;

SA.InnerTop = styled.View`
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
  height: 65px;
  padding: 0px 15px;
  border-bottom-width: 0.5px;
  border-color: ${p => p.theme.bg.due};
`;

SA.TinyButton = styled(TinyButton)`
  margin-left: auto;
  margin-right: 10px;
`;

SA.TouchClose = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  background: ${p => p.theme.bg.due};
  width: 35px;
  height: 35px;
  border-radius: 20px;
`;

SA.ScrollView = styled.ScrollView.attrs(p => ({
  contentContainerStyle: [{
    paddingHorizontal: 15,
  }],
}))`
`;

SA.InnerBottom = styled.View`
  margin-top: auto;
  height: ${NOTCH ? 90 : 70}px;
  width: 100%;
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-start;
  padding: 10px 15px;
  border-top-width: 0.5px;
  border-color: ${p => p.theme.bg.due};
  background: ${p => p.theme.bg.due};
`;

SA.OptionsContainer = styled.View`
  display: flex;
  flex-direction: row;
  justify-content: flex-start;
  align-items: flex-start;
  flex-wrap: wrap;
`;

SA.Option = styled.TouchableOpacity`
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: center;
  padding: 10px 15px;
  border-radius: 20px;
  margin: 10px 10px 0px 0px;
  border: 0.5px solid rgba(85, 85, 87, 0.3);
  background: ${p => p.theme.bg.due};
  ${p => p.isSelect && `
    background: ${p.theme.colours.cta};
    border: 0.5px solid rgba(6, 189, 182, 0.3);
  `}
`;
