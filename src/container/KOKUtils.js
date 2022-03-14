import React from 'react'

export function booleanToInt(val) {
  return val ? 1 : 0;
};

export function intToBoolean(val) {
  return (val > 0) ? true : false;
};

export function makeResourcePath(dir, name, ext) {
  console.log("[makeResourcePath]", dir, name, ext);
  return (dir + '/' + name + '.' + ext);
};

export function convertToTimeString(currentTime) {
  let minutes = '' + Math.floor(currentTime/60);
  if (minutes.length === 1) {
    minutes = '0' + minutes;
  }
  let seconds = currentTime%60;
  seconds = seconds.toFixed(2);
  if (seconds.indexOf('.') < 2) {
    seconds = '0' + seconds;
  }
  return minutes + ':' + seconds;

};
