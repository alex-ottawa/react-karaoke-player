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

export { booleanToInt, intToBoolean, makeResourcePath}
