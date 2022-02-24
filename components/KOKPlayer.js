import React, { useState }from 'react'
import styles from "../styles/KOKPlayer.module.css";
import {data, loadAlbums} from "./KOKPlayList";

const KOKPlayer = () => {

  // const strings
  // DOM object ids
  const divIDs = {
    audio: "idAudio",
    lyricsArea: "idLyricsArea",
    navigationArea: "idNavigationArea",
    mediaSource: "idMediaSource",
    playList: "idPlayList"
  }

  // const strings
  // play list
  const listItems = [ 
    "/audio/mp3/mx-01-01.mp3",
    "/audio/mp3/1MiXian0-TaBuiAiWo.mp3", 
    "/audio/mp3/1MiXian1-TangGuLa.mp3"
  ];

  // Runtime DOM objects
  const divObjs = {
    audio: null,
    lyricsArea: null,
    navigationArea: null,
    mediaSource: null,
    playList: null,
    initialized: false
  }

  let serverCallback = {
    fn: null
  }

  const [mediaSource, setMediaSource] = useState("None"); // listItems[0]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  const serverRequestCallback = (dt) => {
    const fn = serverCallback.fn;
    serverCallback.fn = null;
    console.log("[serverRequestCallback] data=", dt);
    if(fn) {
      fn();
    }
  }

  const iniDomObjects = () => {
    if(divObjs.initialized) {
      return true;
    }
    console.log("[iniDomObjects] data=", data);
    divObjs.audio = document.getElementById(divIDs.audio);
    divObjs.lyricsArea = document.getElementById(divIDs.lyricsArea);
    divObjs.navigationArea = document.getElementById(divIDs.navigationArea);
    divObjs.mediaSource = document.getElementById(divIDs.mediaSource);
    divObjs.playList = document.getElementById(divIDs.playList);
    console.log("[iniDomObjects:", divObjs);
    divObjs.audio.ontimeupdate = onAudioTimeUpdate.bind(this);
    divObjs.audio.oncanplay = onCanPlay.bind(this);
    divObjs.audio.onplay = onAudioPlay.bind(this);
    divObjs.audio.onplaying = onAudioPlaying.bind(this);
    divObjs.audio.onpause = onAudioPause.bind(this);
    divObjs.initialized = true;
    return true;
  }
  const getPlayList = () => {
    if (iniDomObjects()) {
      return divObjs.playList;
    }
    console.log("[getPlayList: no object found!]");
    return null;
  }

  const getMediaList = () => {
    if (iniDomObjects()) {
      return divObjs.mediaSource;
    }
    console.log("[getMediaList: no object found!]");
    return null;
  }

  const onMediaSelectionChange = () => {
    const list = getMediaList();
    if (!list) {
        return;
     }
    if (list.options && 
      list.options.length) {
        setSectedItem(list.options.selectedIndex);
        console.log("[onMediaSelectionChange:]", list.options.selectedIndex);
      }
  }

  const onPlayListSelectionChange = () => {
    const list = getPlayList();
    if (!list) {
        return;
     }
    if (list.options && 
      list.options.length) {
        setSectedItem(list.options.selectedIndex);
        console.log("[onPlayListSelectionChange:]", list.options.selectedIndex);
      }
  }

  const setSectedItem = (index) => {
    if (currentIndex == index || index < 0 || index > listItems.length) {
      console.log("[selectItem: no change]");
      return;
    }
    console.log("[selectItem lyricsArea:]", divObjs.lyricsArea);
    setCurrentIndex(index);
    setMediaSource(listItems[index]);
    divObjs.lyricsArea.innerText = listItems[index];
  }

  const populateList = (domList, srcList) => {
    if (!domList || !srcList) {
      return;
    }
    console.log("[populateList:]", domList, srcList);
    let i = 0;
    domList.innerHTML = '';
    for (i=0; i < srcList.length; i++) {
      let option = document.createElement("option");
      if (!option) {
        console.log("[populateList failed to create option element:]");
        return;
      }
      option.value = i;
      option.innerText = srcList[i].slice(11);
      domList.appendChild(option);
    }
  }

  const populatePlayList = () => {
    console.log("[populatePlayList:]");
    populateList(getPlayList(), listItems);
  }

  const populateMediaList = () => {
    console.log("[populateMediaList:]");
    populateList(getMediaList(), listItems);
    if(divObjs.mediaSource.selectedIndex >= 0) {
      setSectedItem(divObjs.mediaSource.selectedIndex);
    }
  }

  const onLoadList = () => {
    console.log("[onLoadList:]");
    if(!data.albums) {
      if(serverCallback.fn) {
        console.log("[onLoadList:] server callback in progress");
        return; //wait until the callback is finished
      }
      console.log("[onLoadList:] calling loadAlbums, please wait...");
      serverCallback.fn = onLoadList.bind(this);
      loadAlbums("/audio/index.json",serverRequestCallback.bind(this) );
      return;
    }
   
    if (!getPlayList() || !getMediaList()) {
      return;
    }

    populatePlayList();
    populateMediaList();
  }

  const onEraseList = () => {
    var list = getPlayList();
    console.log("[onEraseList playList:]", list);
    if (list) {
      list.innerHTML = '';
    }
    list = getMediaList();
    if (list) {
      list.innerHTML = '';
    }
  }


  /* Audio play sequences (normal):
      loading => onAudioTimeUpdate => onCanPlay => onPlay => onPlaying => onTimeUpdate(n) => onPause => onPlay => onPlaying => onTimeUpdate(n)
  */
  /* Audio play sequences (during seeking):
      onTimeUpdate(n) => onPause => onAudioTimeUpdate => onCanPlay => onPlay => onPlaying => onTimeUpdate(n)
  */
  /* Audio object prpperties:
      controls: true
      currentSrc: "http://localhost:3000/audio/mp3..."
      currentTime: 3522.07181
      duration: 3908.264813
      ended: false
      id: "idAudio"
      localName: "audio"
      isConnected: true
      isContentEditable: false
      loop: false
      muted: false
      paused: true
      playbackRate: 1
      readyState: 4
      seeking: false
      src: "http://localhost:3000/audio/mp3/1..."

  */
  
  const onCanPlay = (event) => {
    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
    console.log("[onCanPlay:]", readyState, divObjs.audio.currentTime, divObjs.audio.duration);
  } 
  const onAudioPlay = (event) => {
    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
    console.log("[onAudioPlay:]", readyState, divObjs.audio.currentTime, divObjs.audio.duration);
  }
  const onAudioPlaying = (event) => {
    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
    console.log("[onAudioPlaying:]", readyState, divObjs.audio.currentTime, divObjs.audio.duration);
  }
  const onAudioPause = (event) => {
    if(divObjs.audio.ended) {
      console.log("[onAudioPause ended:]");
    }
    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
    console.log("[onAudioPause:]", readyState, divObjs.audio.currentTime, divObjs.audio.duration);
  }
  const onAudioTimeUpdate = (event) => {
//    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
//    console.log("[onAudioTimeUpdate:]", event.timeStamp, readyState);
  }

  return (
      <div className={styles.mainArea}>
        <div id={divIDs.lyricsArea} className={styles.lyricsArea}> </div>
        <div className={styles.audioPlayer}>
              <table> <tbody>
                  <tr>
                      <td><audio controls autoPlay src={mediaSource} 
                        id={divIDs.audio}>
                        </audio></td>
                      <td><button onClick={() => onLoadList()}>Load list</button></td>
                      <td><button onClick={() => onEraseList()}>Erase list</button></td>
                  </tr>
              </tbody></table>
        </div>
          <div id={divIDs.navigationArea} className={styles.navigationArea}>
              <table className={styles.table}> <tbody><tr>
                <td>
                  <label>Select a play list:</label>
                  <select name="playList" id={divIDs.playList} onChange={() => onPlayListSelectionChange()}></select> 
                </td>
                <td>
                  <label>Select a song:</label>
                  <select name="mediaSource" id={divIDs.mediaSource} onChange={() => onMediaSelectionChange()}></select> 
                </td>
              </tr></tbody></table>
          </div>
      </div>
    );
}

export { KOKPlayer }
