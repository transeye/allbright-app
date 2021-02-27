import React from 'react';
import Svg, { Polygon } from 'react-native-svg';


/**
 *
 *
 *
 */
export function Close(props) {

  const { fill = 'black', scale = 1 } = props;
  let width = 16, height = 16;

  if (scale !== 1) {
    width = width * scale;
    height = height * scale;
  }

  return (
    <Svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} scale={scale}>
      <Polygon
        scale={scale}
        fill={fill}
        points="16 2.67 13.33 0 8 5.33 2.67 0 0 2.67 5.33 8 0 13.33 2.67 16 8 10.67 13.33 16 16 13.33 10.67 8 16 2.67"
      />
    </Svg>
  );
}
