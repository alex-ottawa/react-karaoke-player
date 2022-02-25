import React from 'react'
import axios from 'axios';

let data = {
    albums: null,
    playList: null,
    currentIndex: -1,
    currenAlbums: -1,
    autoPlayMode: false,
    serverCallback: null
};

function resetData() {
  data.albums = null;
  data.playList = null;
  data.currentIndex = -1;
  data.currenAlbums = -1;
  data.autoPlayMode = false;
  data.serverCallback = null;
};

function resetPlayList() {
  data.playList = null;
  data.currentIndex = -1;
};

function getData() {
  return data;
}

function loadAlbums (filePath, callback) {
  try {
        const self = this;
        resetData();
        axios.get(filePath /*"/audio/index.json"*/)
            .then(function(result) {
              data.albums = result.data.albums;
              data.playList = null;
              console.log('[loadAlbums]--data', data);
              if (callback) {
                console.log('[loadAlbums]--calling back...');
                callback(data);
              }
              console.log('[loadAlbums]--return 1');
              return;
            }, function(error) {
              console.log('[loadAlbums]--errror', error);
              console.log('[loadAlbums]--return 2');
              return;
            });
  } finally {
    console.log('[loadAlbums]--finally');
  };
  console.log('[loadAlbums]--return 3');
} 

function loadPlayList (albumPath, callback) {
  try {
    const self = this;
    resetPlayList();
    axios.get(albumPath)
      .then(function(result) {
        data.playList = result.data.list;
        if (callback) {
          console.log('[loadPlayList]--calling back...');
          callback(data);
        }
        console.log('[loadPlayList]--return 1');
        return;
      }, function(error) {
        console.log('[loadPlayList]--errror', error);
        callback(false);
    });
  } finally {
    console.log('[loadPlayList]--finally');
  };
  console.log('[loadPlayList]--return 3');
}

function getLRCFilePath() {
  const {playList, currentIndex} = data;
  if (currentIndex < 0 || !playList || !playList.length) {
    alert('[getLRCFilePath: no media files selected]');
    return null;
  }
  const mediaFile = playList[currentIndex];
  let sLRCFilePath = mediaFile.path; 
  sLRCFilePath.replace(".lrc", ".mp3");
  console.log('[getLRCFilePath] returns', sLRCFilePath);
  return sLRCFilePath;
} 

export { data, resetData, getData, loadAlbums, loadPlayList, getLRCFilePath}
