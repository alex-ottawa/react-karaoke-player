import React, { useState }from 'react'
import styles from "../styles/KOKPlayer.module.css";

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

  const [mediaSource, setMediaSource] = useState("None"); // listItems[0]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  const iniDomObjects = () => {
    if(divObjs.initialized) {
      return true;
    }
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
//    if(divObjs.audio || !divObjs.lyricsArea || !divObjs.navigationArea || !divObjs.mediaSource || !divObjs.playList) {
//      return false;
//    }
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

  const loadPlayList = () => {
    console.log("[loadPlayList start:]");
    var list = getMediaList();
    if (!list) {
      return;
    }

    populatePlayList();
  }

  const loadMediaList = () => {
    console.log("[loadMediaList start:]");
    var list = getMediaList();
    if (!list) {
      return;
    }

//    populateList();
    populateMediaList();
    console.log("[loadMediaList end:]", tr);
  }

  const eraseMediaList = () => {
    var list = getMediaList();
    console.log("[eraseMediaList:]", list);
    if (list) {
      list.innerHTML = '';
    }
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
  }

  const onSelectItem = (event) => {
    console.log("[selectItem:]", event);
    if (!event || !event.srcElement || !event.srcElement.id) {
      return;
    }
    var id =  event.srcElement.id.slice(2);
    if(!id) {
      console.log("[selectItem: no td element]");
      return;
    }
    let index = parseInt(id);
    console.log("[selectItem new index:]", index, currentIndex);
    setSectedItem(index);
  }

  const onLoadList = () => {
    console.log("[loadPlayList:]");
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
