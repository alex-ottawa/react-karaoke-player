import React from 'react'

function booleanToInt(val) {
  return val ? 1 : 0;
};

function intToBoolean(val) {
  return (val > 0) ? true : false;
};

function makeResourcePath(dir, name, ext) {
  console.log("[makeResourcePath]", dir, name, ext);
  return (dir + '/' + name + '.' + ext);
};

function convertToTimeString(currentTime) {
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

export { booleanToInt, intToBoolean, makeResourcePath, convertToTimeString}
