import React from 'react';
import styled from 'styled-components/native';
import * as Navi from '@react-navigation/native';

import * as I from './Icons';
import * as T from './Typography';
import * as U from './Utils';
import Modal from './Modal';


export default function MentorshipProgress(props) {

  const nav = Navi.useNavigation();
  const [ isDroppedDown, setIsDroppedDown ] = React.useState(props.isDroppedDown ?? true);
  const [ showModal, setShowModal ] = React.useState(false);
  const isMentor = props.isMentor;

  return (
    <S.Container isDroppedDown={isDroppedDown}>

      {showModal ? <Modal
        title='Ready to Mentor?'
        cancelLabel='OK'
        onCancelClick={() => setShowModal(false)}
        > 
        <S.InfoBlock>
          <T.CM>Anyone who has chosen to become a mentee will now be able to see you when they search for a mentor.</T.CM>
          <U.Space height={10} />
          <T.CM>Ensuring your profile is up to date with the top 3 skills you’d want to share, and a short bio explaining 
            a bit about your experience is the best way to show yourself off to potential mentees.</T.CM>
        </S.InfoBlock>
        <S.InfoBlock>
          <T.CM weight={'bold'}>What happens when you get a match?</T.CM>
          <T.CM>When someone requests a mentorship with you, you’ll receive a notification via your AllBright account and 
            email. You’ll then have 10 days to decide if they’re a suitable match for you.</T.CM>
          <U.Space height={10} />
          <T.CM>If you do accept, you’ll be connected here and direct messaging will become active. If you don’t wish to 
            accept, we will simply cancel the request.</T.CM>
        </S.InfoBlock>
        </Modal> : null
      }

      <S.StepWrap onPress={() => setIsDroppedDown(!isDroppedDown)}>
        <T.H5>To-do list{' '}
          <T.H5 weight={'normal'}>{props.steps.filter(step => step.checked).length}/{props.steps.length} complete</T.H5>
        </T.H5>
        <S.DropdownArrow isDroppedDown={isDroppedDown}>
          <S.ArrowDown size='22'/>
        </S.DropdownArrow>
      </S.StepWrap>
      {props.steps.map(step => <ProgressStep key={step.title} step={step}/>)}
    </S.Container>
  );

  function ProgressStep(props) {

    const step = props.step;
    const isFinal = (step.title.includes('Next step'));

    return (
      <>
        <S.Line/>
        <S.ProgressStep onPress={() => onPress(step.title)}>
            <S.TitleWrap>
              <T.H5>{step.title}</T.H5>
              {step.description && !step.checked ? <T.CS>{step.description}</T.CS> : null}
            </S.TitleWrap>
            {step.checked ? <S.TickRound size={'35'}/> 
            : 
            <S.Checkbox>
              {isFinal && <S.Arrow/>}
            </S.Checkbox>
            }
        </S.ProgressStep>
      </>
    );

    function onPress(elm) {
      if (elm === 'Next step: Get matched!') {
        if (isMentor) setShowModal(true);
        else nav.navigate('Connect', { screen: 'Mentor matching'});
      }
    }
  }
}


const S = {};

S.Container = styled.View`
  background: ${p => p.theme.bg.overlay};
  border-radius: 5px;
  padding: 5px 18px;
  overflow: hidden;
  ${p => !p.isDroppedDown && 'max-height: 65px;'}
`;

S.StepWrap = styled.TouchableOpacity`
  height: 60px;
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

S.TitleWrap = styled.View`
  width: 270px;
`;

S.DropdownArrow = styled.View`
  margin-right: 7px;
  ${p => p.isDroppedDown && `transform: rotate(180deg);`}
`;

S.ArrowDown = styled(I.ArrowDown)`
  color: ${p => p.theme.txt.primo};
  height: 22px;
  width: 22px;
`;

S.ProgressStep = styled.TouchableOpacity`
  min-height: 70px;
  background: ${p => p.theme.bg.overlay};
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: space-between;
`;

S.Line = styled.View`
  height: 2px;
  width: 100%;
  background: ${p => p.theme.bg.base};
`;

S.Checkbox = styled.View`
  border: 2px solid ${p => p.theme.colours.teal};
  border-radius: 100px;
  height: 34px;
  width: 34px;
  align-self: flex-end;
  margin-bottom: 17px;
`;


S.TickRound = styled(I.TickRound)`
  margin-top: 4px;
`;

S.Arrow = styled(I.ArrowRight)`
  color: ${p => p.theme.isDark ? p.theme.colours.turquoise : p.theme.colours.teal};
  margin: auto;
`;

S.InfoBlock = styled.View`
  margin-bottom: 20px;
`;