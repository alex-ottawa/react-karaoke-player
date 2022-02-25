import React from 'react';
import axios from 'axios';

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
function loadLRCFile (lrcFile, callback, divLyricsArea) {
  try {
    const self = this;
    state.lrcSource = lrcFile;
    if(!state.canvas && divLyricsArea) {
      state.canvas = divLyricsArea;
      state.ctx = state.canvas.getContext('2d');
    }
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
        console.log('[loadLRCFile]--errror', error);
        callback();
    });
  } finally {
    console.log('[loadLRCFile]--finally');
  };
  console.log('[loadLRCFile]--return 3');
}
  
function isStartLine (line) {
  if (line && line.text) {
    return line.text.startsWith('。。。');
  }
  return false;
}

function initLyrics() {
  console.log('###initLyrics begin', state);
  if (!state.lines || state.lines.length === 0) {
    console.log('###initLyrics no lines');
    return;
  }
  state.media = {lyrics: {}};
  const current = setCurrentLyricsLine(state.lines[0]);
  state.media.minTime = current.time;
  const lastLine = state.lines[state.lines.length - 1];
  if (lastLine && !lastLine.timeMax && state.media.duration && state.media.playing) {
    lastLine.timeMax = lastLine.time + 5;
  }
  console.log('###initLyrics end', state);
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
  if (isStartLine(line)) {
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

}
function redrawTime(currentTime) {
  const curTime = document.getElementById('curTime');
  if (curTime) {
    curTime.innerText = 'Time: [' + convertToTimeString(currentTime) + ']';
  }
  const curTime2 = document.getElementById('playtime');
  if (curTime2) {
    if(props.playMode) {
      const duration = state.duration;
      const tm = duration - currentTime;
//				console.log('###KKContainer::redrawTime: ', currentTime, duration, tm);
//				curTime2.innerText = '-' + convertToTimeString(tm);
      const t1 = '-' + convertToTimeString(currentTime);
      curTime2.innerText = t1 + '/' + convertToTimeString(tm);
    } else {
      curTime2.innerText = '[' + convertToTimeString(currentTime) + ']';
    }
  }
}

// only to be invoked by timer
function drawCountDownNumber() {
  if (!state.canvas || 
    !state.ctx || 
    !state.countDown || 
    !state.countDown.timeOut) {
      return;
    }
  const canvas = state.canvas;
  const ctx = state.ctx;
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
  ctx.fillStyle = "red";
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
    drawPlayModeLine(canvas, ctx, 0);
    drawPlayModeLine(canvas, ctx, 1);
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
    ctx.font = '60px Arial';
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
    ctx.font = '40px Arial';
    ctx.fillStyle = "black";
    ctx.fillText(text, 0, 160);
  }
  state.media.currentTime = currentTime;
}

function drawPlayModeLine(canvas, ctx, position) {
  const pos = state.pos[position];
  const line = pos.line;
  const text = line ? line.text : '';
  ctx.clearRect(0, position * 100, canvas.width, canvas.height/2);
  ctx.font = '60px Arial';
  ctx.fillStyle = "blue";
  ctx.strokeText(text, 0, 80 * (position + 1));
  if (line && line.timeMax) {
    pos.x0 = 0;
    pos.xMax = ctx.measureText(text).width;
    pos.xPerSec = pos.xMax / (line.timeMax - line.time);
  }
}

function drawPlayModeLineDelta(canvas, ctx, currentTime, position) {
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
  let imgData = null;
  try {
    imgData = ctx.getImageData(pos.x0, 100 * position, dPixel, 100);
  } catch (err) {
    console.log('drawPlayModeLineDelta--exception catched:', pos.x0, 100 * position, dPixel, err);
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
  ctx.putImageData(imgData, pos.x0, 100 * position);
  pos.x0 += dPixel;
}

function redrawLines(currentTime, forceRedraw) {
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
        drawPlayModeLine(canvas, ctx, position);
      } else if (p.line === currentLine) {
        drawPlayModeLineDelta(canvas, ctx, currentTime, position);
      }
    }
  });
  state.media.currentTime = currentTime;
}

function onReadyCallback(media) {
  console.log('###onReadyCallback', media);
  state.duration = media.duration,
  state.mediaControl = media;
  state.media.playing = true;
  state.media.currentTime = media.currentTime;
  state.media.duration = media.duration;
  if (state.pendingSeekTo) {
    state.pendingSeekTo = undefined;
    onCurrentTimeChange(media);
    return;
  }
  initLyrics();
}

function onEndedCallback(media) {
	console.log('###onEndedCallback', media);
  state.media.playing = false;
  state.media.currentTime = media.currentTime;
  state.media.duration = media.duration;
}

function onPayPauseCallback(media) {
	console.log('###onPayPauseCallback', media, state);
  state.media.playing = !state.media.playing;
  state.media.currentTime = media.currentTime;
  state.media.duration = media.duration;
}

function onCurrentTimeChange (currentTime) {
  const {media} = state;
//  console.log('###onCurrentTimeChange', currentTime, media);
  if (media.currentTime === currentTime ||
    media.minTime > currentTime) {
    return;
  }
  redrawTime(currentTime);
  loadLyrics(currentTime);
  redrawLines(currentTime);
}

export { loadLRCFile, onReadyCallback, onEndedCallback, onPayPauseCallback, onCurrentTimeChange }
