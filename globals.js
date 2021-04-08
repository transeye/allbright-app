/**
 *  Because of Draft.js which targets browsers
 *  and not native. It's used for mentions and
 *  rich text functionality
 *
 *  Resources:
 *  - https://stackoverflow.com/q/49798615
 */
global.navigator.userAgent = 'React Native';
global.Buffer = require('buffer/').Buffer;
