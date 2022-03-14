import React from 'react'
import axios from 'axios';

var data = {
    albums: undefined,
    playList: undefined,
    currentIndex: -1,
    currenAlbums: -1,
    autoPlayNext: false,
    serverCallback: undefined
};

function resetData() {
  data.albums = undefined;
  data.playList = undefined;
  data.currentIndex = -1;
  data.currenAlbums = -1;
  data.autoPlayNext = false;
  data.serverCallback = undefined;
};

function resetPlayList() {
  data.playList = undefined;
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
              data.playList = undefined;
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

export { data, resetData, getData, loadAlbums, loadPlayList}
