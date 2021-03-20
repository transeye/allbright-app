import React from 'react';
import AppStart from '../src/views/AppStart';


/**
 *
 *
 *
 */
export default function CurrentStory() {

  const subProps = {
    navigation: { push: () => {} }
  };

  return (
    <AppStart {...subProps} />
  );
}
