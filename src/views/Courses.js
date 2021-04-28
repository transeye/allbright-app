import React from 'react';
import * as Recoil from 'recoil';
import styled from 'styled-components/native';
import RN, { StyleSheet, Dimensions, Modal } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DeviceInfo from 'react-native-device-info';
import * as Nav from '@react-navigation/native';
import FastImage from 'react-native-fast-image';
import * as R from 'ramda';

import config from '../../config';
import * as c from '../constants';
import * as U from '../components/Utils';
import * as I from '../components/Icons';
import * as T from '../components/Typography';
import * as Atoms from '../atoms';
import Button, { TinyButton } from '../components/Button';
import CourseCard from '../components/Course.Card';
import SubMode from '../components/SubMode';


/**
 *
 *
 *
 */
const NOTCH = DeviceInfo.hasNotch();


/**
 *
 *
 *
 */
const OPTS_A = [
  'All Courses',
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


/**
 *
 *
 *
 */
const OPTS_B = [
  'All Tourse Types',
  'Short Courses',
  'Be Inspired',
];


/**
 *
 *
 *
 */
export default function Courses(props) {

  const nav = Nav.useNavigation();
  const userState = Recoil.useRecoilValue(Atoms.userState);
  const [ isLoading, setIsLoading ] = React.useState(true);
  const [ isOpen, setIsOpen ] = React.useState(false);
  const [ opts, setOpts ] = React.useState();
  const [ currOff, setCurrOff ] = React.useState({a: 5, b: 5});
  const [ courses, setCourses ] = React.useState();
  const [ subCourses, setSubCourses ] = React.useState();
  React.useEffect(() => { onGetCourses(); }, []);
  React.useEffect(() => { onSubCourses(); }, [opts]);

  return (
    <S.Container>
      <S.ScrollView>
        {getInnerContent()}
      </S.ScrollView>
      <S.Button onPress={() => setIsOpen(true)}>
        <T.C color={'white'}>FILTER</T.C>
        <S.IconWrapper>
          {subCourses && <S.Cirlce />}
          <I.Filter color={'white'} />
        </S.IconWrapper>
      </S.Button>
      {isOpen && (
        <ModeFilter
          onClear={onClear}
          setIsOpen={setIsOpen}
          setOpts={setOpts}
          opts={opts}
        />
      )}
    </S.Container>
  );

  /**
   *
   *
   *
   */
  function getInnerContent() {

    const currWinA = [0, currOff.a];
    const currWinB = [0, currOff.b];
    if (isLoading) return <S.ActivityIndicator />;
    const currData = subCourses ? subCourses : courses;
    const currPage = currData?.lessonCollection?.items?.slice(...currWinA);
    const currColl = currData.courseCollection?.items?.slice(...currWinB);
    const onMoreA = () => setCurrOff(prev => ({...prev, a: prev.a + 5}));
    const onMoreB = () => setCurrOff(prev => ({...prev, b: prev.b + 5}));

    return (
      <React.Fragment>
        {currPage?.map(getCourse)}
        <S.MoreButton onPress={onMoreA} name={'SHOW MORE'} />
        {currColl && (
          <React.Fragment>
            <S.Separator />
            <S.SectionContainer>
              <T.H4>Collections</T.H4>
            </S.SectionContainer>
            {currColl.map(getCollection)}
            <S.MoreButton onPress={onMoreB} name={'SHOW MORE'} />
          </React.Fragment>
        )}
      </React.Fragment>
    );
  }

  /**
   *
   *
   *
   */
  function onClear() {

    return RN.unstable_batchedUpdates(() => {
      setOpts(undefined);
      setIsOpen(false);
      setSubCourses(undefined);
    });
  }

  /**
   *
   *
   *  /api/content?courses=true&clause=["Mindfulness"]
   */
  async function onSubCourses() {

    if (!opts || R.isEmpty(opts)) return;
    setIsLoading(true);

    const currOpts = opts?.filter(e => ![OPTS_A[0], OPTS_B[0]].includes(e));
    const clause = JSON.stringify(currOpts);
    const query = `courses=true&clause=${clause}`;
    const PATH_URL = config.BASE_PATH + '/api/content?' + query;
    const data = await (await fetch(PATH_URL)).json();
    setSubCourses(data);
    setIsLoading(false);
  }

  /**
   *
   *
   *
   */
  async function onGetCourses() {

    const maybeCache = await AsyncStorage.getItem(c.CACHE_COURSES);
    // if (maybeCache) { setCourses(JSON.parse(maybeCache)); setIsLoading(false); }

    const PATH_URL_A = config.BASE_PATH + '/api/content?courses=true';
    const PATH_URL_B = config.BASE_PATH + '/api/content?collections=true';
    const dataA = await (await fetch(PATH_URL_A)).json();
    const dataB = await (await fetch(PATH_URL_B)).json();
    const data = {...dataA, ...dataB};
    setCourses(data);
    setIsLoading(false);

    const writeCache = JSON.stringify(data);
    await AsyncStorage.setItem(c.CACHE_COURSES, writeCache);
  }

  /**
   *
   *
   *
   */
  function getCourse(elm) {

    const subProps = { key: elm?.sys?.id, ...elm };
    return <CourseCard {...subProps} />;
  }

  /**
   *
   *
   *
   */
  function getCollection(elm) {

    const onPress = () => nav.navigate('Courses.Collection', elm);
    const subProps = { key: elm.sys?.id, onPress };

    return (
      <S.Collection {...subProps}>
        <FastImage style={SS.img} source={{uri: elm.courseCardImage?.url}} />
        <S.InfoContainer>
          <T.H3>{elm.courseName}</T.H3>
          <U.Space height={5} />
          <T.CS opacity={0.7}>
            {elm.coursesCollection.total} courses
          </T.CS>
        </S.InfoContainer>
      </S.Collection>
    );
  }
}


/**
 *
 *
 *
 */
export function ModeFilter(props) {

  const initOpts = props.opts ?? [OPTS_A[0], OPTS_B[0]];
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

  /**
   *
   *
   *
   */
  function onSearch() {

    const byExclude = e => ![OPTS_A[0], OPTS_B[0]].includes(e);
    const currOpts = opts?.filter(byExclude);
    props.setIsOpen(false);
    if (R.isEmpty(currOpts)) return props.setOpts();
    props.setOpts(currOpts);
  }

  /**
   *
   *
   *
   */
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

    /**
     *
     *
     *
     */
    function onChange(prev) {
      const noElm = e => e !== elm;
      if (!prev.includes(elm)) return prev.concat(elm);
      return prev.filter(noElm);
    }
  }
}


/**
 *
 *
 *
 */
const SS = StyleSheet.create({
  img: { height: 380 }
});



/**
 *
 *
 *
 */
const S = {};

S.Container = styled.View`
  position: relative;
  flex: 1;
`;

S.ScrollView = styled.ScrollView.attrs(p => ({
  showsVerticalScrollIndicator: false,
  contentContainerStyle: [{
    paddingTop: 10,
    paddingBottom: 60
  }]
}))`
`;

S.ActivityIndicator = styled.ActivityIndicator.attrs(p => ({
  // size: 'large'
}))`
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

S.Cirlce = styled.View`
  position: absolute;
  z-index: 2;
  width: 8px;
  height: 8px;
  border-radius: 10px;
  background: rgb(250, 150, 0);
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

S.Collection = styled.TouchableOpacity`
  position: relative;
  border-width: 1px;
  margin: 0px 15px;
  margin-bottom: 10px;
  border-radius: 4px;
  background: ${p => p.theme.bg.primo};
  border-color: ${p => p.theme.bg.due};
`;

S.InfoContainer = styled.View`
  padding: 15px;
`;


/**
 *
 *
 *
 */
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
    paddingHorizontal: 15
  }]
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
    background: rgb(6, 189, 182);
    border: 0.5px solid rgba(6, 189, 182, 0.3);
  `}
`;
