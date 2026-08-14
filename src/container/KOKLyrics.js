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
const dotRadio = 40;

let state = {
  inputLRCText: undefined,
  lyricsError: undefined,
  outLRCText: undefined,
  canvas: undefined,
  ctx: undefined,
  title: undefined,
  artist: undefined,
  album: undefined,
  offset: undefined,
  custFont: undefined,
  exportType: undefined,
  version: undefined,
  lines: [],
  countDown: undefined,
  duration: 0,
  media: {
    playing: false,
    currentTime: 0,
    duration: 0,
    minTime: 0,
    maxTime: 0,
    lyrics: {
      current: undefined
    }
  },
  line: {
    time: undefined,
    timeMax: undefined,
    text: undefined,
    title: undefined,
    artist: undefined,
    album: undefined,
    offset: undefined
  }
};

// exported method
export function initCanvas (divLyricsArea) {
  state.canvas = divLyricsArea;
  state.ctx = state.canvas.getContext('2d');
}

export function initLyrics(inputLRCText, error) {
//  console.log('###initLyrics begin', state);
  state.inputLRCText = inputLRCText;
  state.lyricsError = error;
  state.custFont = undefined; // be default use predefined font "96px SimSun"
  state.line = [];
  if(error) {
    createDefaultLrc();
    clearCanvas();
    return;
  }
  if(!parseLines()) {
    console.log('###initLyrics no lines, create defaults');
    createDefaultLrc();
    clearCanvas();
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
  clearCanvas();
}

// local methods
function isDotLine (line) {
  if (line && line.text) {
    return line.text.startsWith('。。。');
  }
  return false;
}

function clearCanvas() {
  console.log('###clearCanvas');
  // clear canvas
  const {canvas, ctx} = state;
  if (state && state.custFont) {
    ctx.font = state.custFont;
  } else {
    ctx.font = cValue.font;
  }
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
    return undefined;
  }
  // this line is incomplete and waiting for editing
  if (state.media.lyrics.current && !state.media.lyrics.current.timeMax) {
    console.log('currentLine cannot be changed!');
    return undefined;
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
    state.countDown = undefined;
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

// input text format
// 1:01:111 hour, 1 minute, 11 or
// 1:01:111 hour, 1 or
// 1:01:111 
function parseTimeStringV2(str) {
  const ss = str.split(':');
  if(ss.length > 2) {
    return Number(ss[0]) * 3660 + Number(ss[1]) * 60 + Number(ss[2].substr(0,2));
  } 
  if(ss.length > 1) {
    return Number(ss[0]) * 60 + Number(ss[1].substr(0,2));
  }
  return Number(ss[0]);
}

function parseTimeTextLineV2(str) {
  let ss = str.split('seconds');
  if(ss.length > 1) {
    return {time: parseTimeStringV2(ss[0]), text: ss[1]};
  }
  ss = str.split('second');
  if(ss.length > 1) {
    return {time: parseTimeStringV2(ss[0]), text: ss[1]};
  }
  ss = str.split('minutes');
  if(ss.length > 1) {
    return {time: parseTimeStringV2(ss[0]), text: ss[1]};
  }
  ss = str.split('minute');
  if(ss.length > 1) {
    return {time: parseTimeStringV2(ss[0]), text: ss[1]};
  }
  ss = str.split('hour');
  if(ss.length > 1) {
    return {time: parseTimeStringV2(ss[0]), text: ss[1]};
  }
  return {time: 0, text: ss[0]};
}

function parseLines() {
  console.log('entering parseLines()');
  const {inputLRCText} = state;
  if (!inputLRCText || !inputLRCText.startsWith("[version:2.0]")) {
    console.log('not version 2.0');
    return parseLines_v1();
  }
  // version 2 text file format:
  // line 1: [version:2.0]
  // line 2: [ti:title text]
  // line 3: [offset: 0]
  // line 4: [custFont:46px SimSun]
  // line 5: [exportType: 0|1|2]      0: default, v0 style, 1: v1 style, 2: reserved for future 
  // line 6: hh:mm:ss**hour **minute(s)**second(s)text
  // repeat of line 6 pattern
  state.lines = [];
  const sa = inputLRCText ? inputLRCText.split('\n') : undefined;
  console.log('parsing version 2.0...', sa);
  if (!sa || sa.length < 6) {
    console.log('input array is empty');
    return false;
  }

  let lastLine = {time: 0, text: '。。。'};
  state.lines.push(lastLine);
  let timeLine = undefined;
  sa.forEach(s => {
    const str = s.trim();
    if (str.length > 0) {
      if (str.startsWith("[version:")) {
        state.version = str.replace('[version:', '').replace(']', '');
      } else if (str.startsWith("[ti:")) {
        state.title = str.replace('[ti:', '').replace(']', '');
      } else if (str.startsWith("[offset:")) {
        state.offset = str.replace('[offset:', '').replace(']', '');
      } else if (str.startsWith("[custFont:")) {
        state.custFont = str.replace('[custFont:', '').replace(']', '');
      } else if (str.startsWith("[exportType:")) {
        state.exportType = str.replace('[exportType:', '').replace(']', '');
      } else { //time/text line
        // line 6: hh:mm:ss**hour **minute(s)**second(s)text
        const newLine = parseTimeTextLineV2(str);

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
  });
  return true;
}


function parseLines_v1() {
  console.log('entering parseLines_v1()');
  const {inputLRCText} = state;
  if (!inputLRCText || !inputLRCText.startsWith("[version:1.0]")) {
    console.log('not version 1.0');
    return parseLines_v0();
  }
  // version 1 text file format:
  // line 1: [version:1.0]
  // line 2: [ti:title text]
  // line 3: [offset: 0]
  // line 4: [custFont:46px SimSun]
  // line 5: time
  // line 6: text (bug: could be more than one line!)
  // repeat of line 5/6 pattern
  state.lines = [];
  const sa = inputLRCText ? inputLRCText.split('\n') : undefined;
  console.log('parsing version 1.0...', sa);
  if (!sa || sa.length < 6) {
    console.log('input array is empty');
    return false;
  }
  state.version = sa[0].replace('[version:', '').replace(']', '');
  state.title = sa[1].replace('[ti:', '').replace(']', '');
  console.log('state.title', state.title);
  state.offset = Number(sa[2].replace('[offset:', '').replace(']', ''));
  console.log('state.offset', state.offset);
  state.custFont = sa[3].replace('[custFont:', '').replace(']', '');
  console.log('custFont', state.custFont);

   // now the array should only contain time/text line pairs
  let id = 4;
  let lastLine = {time: 0, text: '。。。'};
  state.lines.push(lastLine);
  let timeLine = undefined;
  while (id < sa.length) {
    const str = sa[id].trim();
    id++;
    if (str.length > 0) {
      if(!timeLine) {
        timeLine = str;
      } else { // text line
        // parse time
        const newLine = {time: parseTimeString(timeLine), text: str};
        state.lines.push(newLine);

// bug fix: more than one text lines
        if(id < sa.length - 2) {
          const strT = sa[id].trim();
          const regex = /^\d+:\d+[:\d+]*/g;     // 1:24 or 1:24:35
          if(!strT.match(regex)) {
            newLine.text = newLine.text + strT;
            id++; 
          }
        }
        
        // clear time line for the next iteration
        timeLine = undefined;
  
        // set line links
        if (!lastLine.timeMax && newLine.time > 0) {
          lastLine.timeMax = newLine.time;
        }
          lastLine.next = newLine;
          newLine.last = lastLine;
          lastLine = newLine;
       }	
    } else {
     console.log('empty string at', id);
    }
  }
   console.log('total lines processed', id);
   console.log('state:', state);
   return true;
}

function parseLines_v0() {
  const {inputLRCText} = state;
  state.lines = [];
  const strings = inputLRCText ? inputLRCText.split('\n') : undefined;
  if (!strings || !strings.length) {
    //createDefaultLrc();
    return false;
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
        const n5 = str.search('custFont:');
        if (n === 1 || n2 === 1 || n3 === 1 || n4 === 1 || n5 == 1) {
          if ( n === 1) state.title = str.replace('[ti:', '').replace(']', '');
          if ( n2 === 1) state.artist = str.replace('[ar:', '').replace(']', '');
          if ( n3 === 1) state.album = str.replace('[al:', '').replace(']', '');
          if ( n4 === 1) state.offset = Number(str.replace('[offset:', '').replace(']', ''));
          if ( n5 === 1) state.custFont = str.replace('[custFont:', '').replace(']', '');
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
  return true;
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
  const r = dotRadio;
  const y = canvas.height/2 - r * 3;
  const a2 = 2 * Math.PI;
  let x = dotRadio;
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
  let imgData = undefined;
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

export function onReadyCallback(audio) {
  console.log('[KOKLyrics::onReadyCallback]', audio);
  if(state.lyricsError) {
    return;
  }
  state.duration = audio.duration,
  state.media.playing = true;
  state.media.currentTime = audio.currentTime;
  state.media.duration = audio.duration;
  if (state.pendingSeekTo) {
    state.pendingSeekTo = undefined;
    onCurrentTimeChange(audio);
    return;
  }
}

export function onEndedCallback(audio) {
	console.log('[KOKLyrics::onEndedCallback]', audio);
  if(state.lyricsError) {
    return;
  }
  state.media.playing = false;
  state.media.currentTime = audio.currentTime;
  state.media.duration = audio.duration;
}

export function onPayPauseCallback(audio) {
	console.log('[KOKLyrics::onPayPauseCallback]', audio);
  if(state.lyricsError) {
    return;
  }
  state.media.playing = !state.media.playing;
  state.media.currentTime = audio.currentTime;
  state.media.duration = audio.duration;
}

export function onCurrentTimeChange (currentTime) {
  if(state.lyricsError) {
    return;
  }
  const {media} = state;
//  console.log('[KOKLyrics::onCurrentTimeChange]', currentTime, media);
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

export function exportLyrics() {
  if(!state.version || !state.version.startsWith('1')) {
    return exportLyrics_v0();
  }
  const strings = [];
  let line = state.lines[0];
  while (line) {
    if (!isDotLine(line)) {
      strings.push(line.text);
    } 
    line = line.next;
  }
  return strings.toString().replace(/\,/g, ' ');
}

export function exportLyrics_v0() {
  const strings = [];
  strings.push('[ti:' + state.title + ']');
  strings.push('[ar:' + state.artist + ']');
  strings.push('[al:' + state.album + ']');
  strings.push('[offset: 0]');
  if (state.custFont) {
    strings.push('[custFont:' + state.custFont + ']');
  }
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
  state.lines.push({time: -1, text: '<<Save the text lines above to a text file with the same name of'});
  state.lines.push({time: -1, text: 'the song and extension of .lrc in the mp3 folder.'});
  state.lines.push({time: -1, text: 'Then open the lrc file in a text editor, append raw text lines and save it.'});
  state.lines.push({time: -1, text: 'Reload the song again and run in editing mode to set timing.>>'});
  // setup links
  const len = state.lines.length;
  state.lines.forEach((line, index) => { 
    if(index > 0) {
      line.last = state.lines[index - 1];
    }
    if (index < len) {
      line.next = state.lines[index + 1];
    }
  });
}

export function onResetCurrentStartTime() {
  if(state.lyricsError) {
    return;
  }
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

export function onResetCurrentEndTime() {
  if(state.lyricsError) {
    return;
  }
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

export function onInsertDotLine() {
  if(state.lyricsError) {
    return;
  }
  let current = getCurrentLyricsLine();
//  console.log('[KOKLyrics:onInsertDotLine]', current.next);
  if (!current || current.time > current.timeMax || isDotLine(current.next)) {
    console.log('[KOKLyrics:onInsertDotLine: cannot insert at current line]', current);
    return false;
  }
  const time = current.timeMax - 0.05;
  current.timeMax = current.timeMax - 0.1;
  current.newDotLine =  {time, text: '。。。'};
  return true;
}
