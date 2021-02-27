/**
 *
 *
 *
 */
import React from 'react';
import { TouchableOpacity, ActivityIndicator } from 'react-native';

import { smallScreen } from '../utils';
import * as T from './Typography';


/**
 *
 *
 *
 */
export default function Button(props) {

  const styles = getStyles();
  const contentComponent = getContent();

  return (
    <TouchableOpacity
      onPress={props.onPress}
      disabled={props.disabled}
      style={[styles.container, props.style]}
    >
      {contentComponent}
    </TouchableOpacity>
  );

  /**
   *
   *
   *
   */
  function getContent() {

    const styles = getStyles();
    const TypoFont = props.smallText ? T.B4 : T.B1;
    const Icon = props.icon || null;

    if (props.isLoading) {
      return (
        <ActivityIndicator
          style={{height: 30, width: 75}}
          animating
          size="large"
          color="white"
        />
      );
    }

    if (props.icon && typeof props.icon === 'function') {

      return (
        <React.Fragment>
          <Icon />
          <TypoFont primary style={styles.text}>
            {props.children}
          </TypoFont>
        </React.Fragment>
      );
    }

    if (props.icon && typeof props.icon === 'object') {

      return (
        <React.Fragment>
          <Icon />
          <TypoFont key={'btn-text'} primary style={styles.text}>
            {props.children}
          </TypoFont>
        </React.Fragment>
      );
    }

    return (
      <TypoFont primary style={styles.text}>
        {props.children}
      </TypoFont>
    );
  }

  /**
   *
   *
   *
   */
  function getStyles() {

    const local = { container: {}, text: {} };

    if (props.disabled) {
      local.container.backgroundColor = 'rgba(38, 148, 209, 0.2)';
    } else {
      local.container.backgroundColor = 'rgb(38, 148, 209)';
    }

    if (props.icon) {
      local.container.flexDirection = 'row';
      local.text.marginLeft = 10;
    }

    if (props.containerStyle) {
      local.container = { ...local.container, ...props.containerStyle };
    }

    if (props.secondary) {
      local.container.backgroundColor = 'rgb(254, 253, 250)';
      local.container.borderColor = 'rgb(38, 148, 209)';
      local.container.borderWidth = 2;
      local.text.color = 'rgb(38, 148, 209)';
    }

    return {
      container: [
        {
          alignItems: 'center',
          justifyContent: 'center',
          height: smallScreen ? 45 : 56,
          width: '100%',
        },
        local.container,
      ],
      text: {
        ...local.text,
      },
    };
  };
}
