import React from 'react';
import axios from 'axios';
import {convertToTimeString} from "./KOKUtils";

// constant strings
const cValue = {
  font: '92px SimSun', //font-family: cursive,SimSun, NSimSun, SimSun-ExtB;
  fillStyleText: '#0000ff',
  fillStyleDot: '#ff0000',
}
const lineOffset = 15;

let state = {
  inputLRCText: null,
  outLRCText: null,
  canvas: null,
  ctx: null,
  title: null,
  artist: null,
  album: null,
  offset: null,
  lines: [],
  countDown: null,
  lrcSource: null,
  audioSource: null,
  duration: 0,
  media: {
    playing: false,
    currentTime: 0,
    duration: 0,
    minTime: 0,
    maxTime: 0,
    lyrics: {
      current: null
    }
  },
  line: {
    time: null,
    timeMax: null,
    text: null,
    title: null,
    artist: null,
    album: null,
    offset: null
  }
};

// exported method
function loadLRCFile (lrcFile, divLyricsArea, callback) {
  try {
    const self = this;
    state.lrcSource = lrcFile;
    state.canvas = divLyricsArea;
    state.ctx = state.canvas.getContext('2d');
    axios.get(lrcFile)
      .then(function(result) {
        state.inputLRCText = result.data;
        state.line = {};
        parseLines(result.data);
        if (callback) {
          console.log('[loadLRCFile]--calling back...');
          callback(result.data);
        }
        console.log('[loadLRCFile]--return 1');
        return;
      }, function(error) {
//        console.log('[loadLRCFile]--errror', error);
        createDefaultLrc();
        callback(error);
    });
  } finally {
    console.log('[loadLRCFile]--finally');
  };
  console.log('[loadLRCFile]--return 3');
}
  
function isDotLine (line) {
  if (line && line.text) {
    return line.text.startsWith('。。。');
  }
  return false;
}

function initLyrics() {
  console.log('###initLyrics begin', state);
  if (!state.lines || state.lines.length === 0) {
    console.log('###initLyrics no lines, create defaults');
    createDefaultLrc();
    return;
  }
  state.media = {lyrics: {}};
  const current = setCurrentLyricsLine(state.lines[0]);
  state.media.minTime = current.time;
  const lastLine = state.lines[state.lines.length - 1];
  if (lastLine && !lastLine.timeMax && state.media.duration && state.media.playing) {
    lastLine.timeMax = lastLine.time + 5;
  }
  // clear canvas
  initCanvas();

  console.log('###initLyrics end', state);
}

function initCanvas() {
  console.log('###initCanvas');
  // clear canvas
  const {canvas, ctx} = state;
  ctx.font = cValue.font;
  ctx.fillStyle = cValue.fillStyleText;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
}

function getCurrentLyricsLine() {
  return state.media.lyrics.current;
}

function setCurrentLyricsLine(line) {
  //line not changed
  if (state.media.lyrics.current === line) {
    console.log('currentLine not changed?');
    return null;
  }
  // this line is incomplete and waiting for editing
  if (state.media.lyrics.current && !state.media.lyrics.current.timeMax) {
    console.log('currentLine cannot be changed!');
    return null;
  }
  // line changed!
  state.media.lyrics.current = line;

  if (!state.pos) {
    state.pos = [{}, {}];
  }
  // current line is ...
  if (isDotLine(line)) {
    state.countDown = { line };
    state.pos[0] = {line: line};
    state.pos[1] = {line: line.next};
    return line;
  } else {
    state.countDown = null;
  }
  // new line is already visible
  if (line === state.pos[0].line) {
    state.pos[1] = {line: line.next};
    return line;
  }
  // new line is already visible
  if (line === state.pos[1].line) {
    state.pos[0] = {line: line.next};
    return line;
  }
  // new line not visible, start fresh
  state.pos[0] = {line: line};
  state.pos[1] = {line: line.next};
  return line;
}

function loadLyrics(currentTime) {
  let current = getCurrentLyricsLine();

  // do not move if current line's time is 0
  if (!current || current.time < 0 || !current.timeMax) {
    return;
  }
  // fast forward
  while (current && current.timeMax && current.next && (current.next.time < currentTime)) {
    current = setCurrentLyricsLine(current.next);
  }
  // fast backwords
  while (current && current.timeMax && current.time > currentTime && current.last) {
    current = setCurrentLyricsLine(current.last);
  }
}

function parseTimeString(ss) {
  const s1 = ss.split(':');
  const minute = s1[0];
  const seconds = s1[1];
  const time = Number(minute) * 60 + Number(seconds);
  return time;
}

function parseLines(data) {
  state.lines = [];
  const strings = data ? data.split('\n') : null;
  if (!strings || !strings.length) {
    createDefaultLrc();
    return;
  }
  let lastLine = {time: 0, text: '。。。'};
  state.lines.push(lastLine);
  strings.forEach(s => {
    const str = s.trim();
    if (str.length > 0) {
      if (str.startsWith('[')) {
        const n = str.search('ti:');
        const n2 = str.search('ar:');
        const n3 = str.search('al:');
        const n4 = str.search('offset:');
        if (n === 1 || n2 === 1 || n3 === 1 || n4 === 1) {
          if ( n === 1) state.title = str.replace('[ti:', '').replace(']', '');
          if ( n2 === 1) state.artist = str.replace('[ar:', '').replace(']', '');
          if ( n3 === 1) state.album = str.replace('[al:', '').replace(']', '');
          if ( n4 === 1) state.offset = Number(str.replace('[offset:', '').replace(']', ''));
        } else {
          const str2 = str.replace('[', '');
          const ss = str2.split(']');
          if (ss[0]) {
            const s1 = ss[1] ? ss[1].trim() : '';
            const newLine = {time: parseTimeString(ss[0]), text: s1};
            if (!lastLine.timeMax && newLine.time > 0) {
              lastLine.timeMax = newLine.time;
            }
            if (newLine.text.length) {
              state.lines.push(newLine);
              lastLine.next = newLine;
              newLine.last = lastLine;
              lastLine = newLine;
            }	
          }
        }
      } else {
        // create line with 0 time for editing
        const tempLine = {text: str, time: -1};
        lastLine.next = tempLine;
        state.lines.push(tempLine);
        tempLine.last = lastLine;
        lastLine = tempLine;
      }
    }
  });
}

// only to be invoked by timer
function drawCountDownNumber() {
  if (!state.canvas || 
    !state.ctx || 
    !state.countDown || 
    !state.countDown.timeOut) {
      return;
    }
  const {canvas, ctx} = state;
  ctx.clearRect(0, 0, canvas.width, canvas.height/2);
  if (state.countDown.timeOut.count === 0) {
    state.countDown = undefined;
    return;
  }

  let cnt = state.countDown.timeOut.count;
  const r = 15;
  const y = canvas.height/2 - r * 3;
  const a2 = 2 * Math.PI;
  let x = 20;
  ctx.fillStyle = cValue.fillStyleDot;
  ctx.beginPath();
  while (cnt > 0) {
    ctx.arc(x, y, r, 0, a2);
    ctx.fill();
    x += r * 2 + 10;
    cnt--;
  }		
  state.countDown.timeOut.count--;
  state.countDown.timeOut.timeOutId = setTimeout(drawCountDownNumber, 1000);
}

function redrawCountDown(canvas, ctx, currentTime) {
  const line = state.countDown.line;
  state.media.currentTime = currentTime;
  if (!state.countDown.drawn) {
    // draw dot dot dot and next line
    drawLine(canvas, ctx, 0);
    drawLine(canvas, ctx, 1);
    state.countDown.drawn = true;
    return;
  }

  // draw count down if time is close
  const dTime = Math.ceil(line.timeMax - currentTime); //float to int
  if (dTime > 5 || dTime === 0) {
    return;
  }
  // dTime must be between 1 and 5
  if (state.countDown.timeOut) { // redraw is handled by timer, do nothing here
    return;
  }

  // create timer and draw number 5
  state.countDown.timeOut = {count: 5};
  const timeout = (line.timeMax - currentTime - 4) * 1000;
  if (timeout < 100) {
    console.debug('unexpected timeout:' + timeout);
    return;
  }
  drawCountDownNumber(); // draw number 5
}

function getLineText(line, editMode) {
  let text = line ? line.text : '';
  if(!editMode || !text || isDotLine(line)) {
    return text;
  }
  if (line.time <= 0) {
    text = "***" + text;
  } else if (line.time == line.last.timeMax) {
    text = "*" + text;
  }
  if (!line.timeMax) {
    text = text + "***";
  }
  return text;
}

// position can be 0 or 1
function drawLine(canvas, ctx, position, editMode) {
  const pos = state.pos[position];
  const line = pos.line;
  const text = getLineText(line, editMode);
  let h = canvas.height/2;
  ctx.clearRect(0, position * h, canvas.width, h);
  ctx.fillStyle = cValue.fillStyleText;
  h = (position > 0) ? h + canvas.height/4 : canvas.height/4;
  ctx.fillText(text, lineOffset, h);
  if (line && line.timeMax) {
    pos.x0 = lineOffset;
    pos.xMax = ctx.measureText(text).width;
    pos.xPerSec = pos.xMax / (line.timeMax - line.time);
  }
}

/* 
  The getImageData() method returns an ImageData object that copies the pixel data for the specified rectangle on a canvas.
    Note: The ImageData object is not a picture, it specifies a part (rectangle) on the canvas, and holds information of every pixel inside that rectangle.
    For every pixel in an ImageData object there are four pieces of information, the RGBA values:

    R - The color red (from 0-255)
    G - The color green (from 0-255)
    B - The color blue (from 0-255)
    A - The alpha channel (from 0-255; 0 is transparent and 255 is fully visible)

    The color/alpha information is held in an array, and is stored in the data property of the ImageData object.
    Tip: After you have manipulated the color/alpha information in the array, you can copy the image data back onto the canvas with the putImageData() method.

    Example:
    The code for getting color/alpha information of the first pixel in the returned ImageData object:

    red=imgData.data[0];
    green=imgData.data[1];
    blue=imgData.data[2];
    alpha=imgData.data[3];
*/
function drawLineDelta(canvas, ctx, currentTime, position) {
  const pos = state.pos[position];
  const line = pos.line;
  if (!line || line.time < 0 || !line.timeMax || line.time > currentTime || line.timeMax < currentTime) {
    return;
  }

  const dTime = currentTime - state.media.currentTime;
  const dPixel = Math.round(dTime * pos.xPerSec);
  if (dPixel < 1 || dPixel > pos.xMax) {
    return;
  }
  const h = canvas.height/2;
  let imgData = null;
  try {
    imgData = ctx.getImageData(pos.x0, h * position, dPixel, h);
  } catch (err) {
    console.log('drawLineDelta--exception catched:', pos.x0, h * position, dPixel, err);
    return;
  }
  if (!imgData || !imgData.data || !imgData.data.length) {
    return;
  }
  for (let i = 0; i < imgData.data.length; i += 4) {
    if (imgData.data[i] || imgData.data[i + 1] || imgData.data[i + 2] || imgData.data[i + 3]) {
      imgData.data[i] = 255;
      imgData.data[i+1] = 0
      imgData.data[i+2] = 0;
      imgData.data[i+3] = 255;
    }
  }
  ctx.putImageData(imgData, pos.x0, h * position);
  pos.x0 += dPixel;
}

function redrawLines(currentTime, forceRedraw, editMode) {
  if (!state.lines || state.lines.length === 0) {
    return;
  }
  const canvas = state.canvas;
  const ctx = state.ctx;
  if (!canvas || !ctx ) {
    return;
  }
  if (state.countDown) {
    return redrawCountDown(canvas, ctx, currentTime);
  }

  const currentLine = getCurrentLyricsLine();
  state.pos.forEach((p, position) => {
    if (p) {
      if (!p.xMax || forceRedraw) {
        drawLine(canvas, ctx, position, editMode);
      } else if (p.line === currentLine) {
        drawLineDelta(canvas, ctx, currentTime, position);
      }
    }
  });
  state.media.currentTime = currentTime;
}

function onReadyCallback(audio) {
  console.log('###onReadyCallback', audio);
  state.duration = audio.duration,
  state.media.playing = true;
  state.media.currentTime = audio.currentTime;
  state.media.duration = audio.duration;
  if (state.pendingSeekTo) {
    state.pendingSeekTo = undefined;
    onCurrentTimeChange(audio);
    return;
  }
  initLyrics();
}

function onEndedCallback(audio) {
	console.log('###onEndedCallback', audio);
  state.media.playing = false;
  state.media.currentTime = audio.currentTime;
  state.media.duration = audio.duration;
}

function onPayPauseCallback(audio) {
	console.log('###onPayPauseCallback', audio, state);
  state.media.playing = !state.media.playing;
  state.media.currentTime = audio.currentTime;
  state.media.duration = audio.duration;
}

function onCurrentTimeChange (currentTime) {
  const {media} = state;
//  console.log('###onCurrentTimeChange', currentTime, media);
  if (media.currentTime === currentTime ||
    media.minTime > currentTime) {
    return;
  }
  loadLyrics(currentTime);
  redrawLines(currentTime);
}

/* ******************************************
 editing mode support 
********************************************/

function exportLyrics() {
  const strings = [];
  strings.push('[ti:' + state.title + ']');
  strings.push('[ar:' + state.artist + ']');
  strings.push('[al:' + state.album + ']');
  strings.push('[offset: 0]');
  let line = state.lines[0];
  while (line) {
    if (!isDotLine(line)) {
      const str = line.time > 0 ? '[' + convertToTimeString(line.time) + ']' + line.text : line.text;
      strings.push(str);
      if ((line.next && line.timeMax && line.timeMax < line.next.time) || (!line.next && line.timeMax)) {
        const str2 = '[' + convertToTimeString(line.timeMax) + ']';
        strings.push(str2);
      }
    } else if (line.last) { // music line
      const str = '[' + convertToTimeString(line.time) + ']。。。';
      strings.push(str);
    }
    if(line.newDotLine) {
      const str2 = '[' + convertToTimeString(line.newDotLine.time) + ']。。。';
      strings.push(str2);
    }
    line = line.next;
  }
  return strings.toString().replace(/\,/g, '\r\n');
}

function 	createDefaultLrc() {
  state.lines = [];
  state.title = 'No title';
  state.artist = 'No artist';
  state.album = 'No album';
  state.lines.push({time: -1, text: 'No lyrics found'});
  state.lines.push({time: -1, text: 'You can switch to editor mode to create lyrics'});
  // setup links
  state.lines[0].next = state.lines[1];
  state.lines[1].last = state.lines[0];
}

function redrawLinesEditorDelta(canvas, ctx, pos, currentTime) {
  const dTime = currentTime - state.media.currentTime;
  const dPixel = Math.round(dTime * pos.xPerSec);
  if (dPixel < 1 || dPixel > pos.xMax) {
    return;
  }
  let imgData = null;
  try {
    imgData = ctx.getImageData(pos.x0, 0, dPixel, 100);
  } catch (err) {
    console.log('redrawLinesEditorDelta--exception catched:', state.media.currentTime, pos.x0, dPixel, err);
    return;
  }
  if (!imgData || !imgData.data || !imgData.data.length) {
    return;
  }
  for (let i = 0; i < imgData.data.length; i += 4) {
    if (imgData.data[i] || imgData.data[i + 1] || imgData.data[i + 2] || imgData.data[i + 3]) {
      imgData.data[i] = 0;
      imgData.data[i+1] = 0
      imgData.data[i+2] = 255;
      imgData.data[i+3] = 255;
    }
  }
  ctx.putImageData(imgData, pos.x0, 0);
  pos.x0 += dPixel;
  state.media.currentTime = currentTime;
}

function redrawLinesEditor(canvas, ctx, currentTime, forceRedraw) {
  const pos = state.pos[0];
  if (!forceRedraw && pos.xMax) {
    redrawLinesEditorDelta(canvas, ctx, pos, currentTime);
  } else {
    // clear the whole area
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // draw current line
    const currentLine = pos.line;
    let text = currentLine.text;
    if (!currentLine.timeMax) {
      text = text + '***';
    }
    ctx.font = '72px Arial';
    ctx.fillStyle = "black";
    ctx.strokeText(text, 0, 80);
    if (currentLine.timeMax) {
      pos.x0 = 0;
      pos.xMax = ctx.measureText(text).width;
      pos.xPerSec = pos.xMax / (currentLine.timeMax - currentLine.time);
    }

    // draw next line
    text = (currentLine && currentLine.next) ? currentLine.next.text : '';
    if (currentLine.next && currentLine.next.time && currentLine.next.time < 0) {
      text = '***' + text;
    }
    if (currentLine.next && !currentLine.next.timeMax) {
      text = text + '***';
    }
    ctx.font = "48px Arial";
    ctx.fillStyle = "black";
    ctx.fillText(text, 0, 160);
  }
  state.media.currentTime = currentTime;
}

function onGotoLastLine(audio) {
  let current = getCurrentLyricsLine();
  if (current && current.last && !state.pendingSeekTo && audio && audio.seekTo) {
    state.pendingSeekTo = true;
    current = setCurrentLyricsLine(current.last);
    if (!current || current.time === undefined || current.time === null) {
      console.log('onGotoLastLine() error:', current);
      return;
    }
    redrawLines(current.time, true);
    audio.seekTo(current.time);
  } 
}
function onGotoNextLine(audio) {
  let current = getCurrentLyricsLine();
  if (current && current.next && !state.pendingSeekTo && audio && audio.seekTo) {
    state.pendingSeekTo = true;
    current = setCurrentLyricsLine(current.next);
    if (!current || current.time === undefined || current.time === null) {
      console.log('onGotoNextLine() error:', current);
      return;
    }
    redrawLines(current.time, true);
    audio.seekTo(current.time);
  }
}
function onResetCurrentStartTime() {
  let current = getCurrentLyricsLine();
  const {currentTime} = state.media; 
  console.log('[KOKLyrics:onResetCurrentStartTime] 1--', current, currentTime, state.lines);
  if (current && current.next) {
    if (current.text == "。。。") {
      console.log('[KOKLyrics:onResetCurrentStartTime] 2-- dot dot line, move on to next line');
      current.time = 0;
      current.timeMax = currentTime;
      setCurrentLyricsLine(current.next);
      current = current.next;
    }
    current.time = currentTime;
    redrawLines(current, true, true);
    console.log('[KOKLyrics:onResetCurrentStartTime] 3--', current);
  }
}
function onResetCurrentEndTime() {
  let current = getCurrentLyricsLine();
  if (current) {
    const {currentTime} = state.media; 
    current.timeMax = currentTime;
    if (current.next) {
      setCurrentLyricsLine(current.next);
      current = current.next;
      current.time = currentTime;
    }
    redrawLines(current, true);
    console.log('[KOKLyrics:onResetCurrentEndTime]', current);
  }
}

function onInsertDotLine() {
  let current = getCurrentLyricsLine();
  console.log('[KOKLyrics:onInsertDotLine]', current.next);
  if (!current || current.time > current.timeMax || isDotLine(current.next)) {
    console.log('[KOKLyrics:onInsertDotLine: cannot insert at current line]', current);
    return;
  }
  const time = current.timeMax - 0.1;
  current.newDotLine =  {time, text: '。。。'};
  console.log('[KOKLyrics:onInsertDotLine]', current);
  alert("New dot line inserted! Please run export to check results.");
}

export { 
  loadLRCFile, 
  onReadyCallback, 
  onEndedCallback, 
  onPayPauseCallback, 
  onCurrentTimeChange, 
  exportLyrics, 
  onResetCurrentStartTime,
  onResetCurrentEndTime,
  onInsertDotLine
}
