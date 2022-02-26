import React, { useState }from 'react'
import styles from "../styles/KOKPlayer.module.css";
import {data, loadAlbums, loadPlayList} from "./KOKPlayList";
import { loadLRCFile, onReadyCallback, onEndedCallback, onPayPauseCallback, onCurrentTimeChange } from "./KOKLyrics";
import {booleanToInt, intToBoolean, makeResourcePath} from "./KOKUtils";

const KOKPlayer = () => {

  // DOM object ids
  const sDivIDs = {
    audio: "idAudio",
    lyricsArea: "idLyricsArea",
    navigationArea: "idNavigationArea",
    playList: "idPlayList",
    albums: "idAlbums",
    loadAlbums: "idLoadAlbums",
    autoPlayNext: "idAutoPlayNext",
    autoRepeat: "idAutoRepeat",
    autoPlayNextImg: "idAutoPlayNextImg",
    autoRepeatImg: "idAutoRepeatImg"
  }

  const sAutoPlayText = [
    'No auto play next song',
    'Auto play next song'
  ];
  const sAutoRepeatText = [
    'No auto repeat',
    'Auto repeat'
  ];

  const sAlbumsFile = 'index';
  const sJsonFileRoot = '/audio';
  const sMediaFileRoot = '/audio/mp3';
  

  // Runtime DOM objects
  const divObjs = {
    audio: null,
    lyricsArea: null,
    navigationArea: null,
    playList: null,
    albums: null,
    initialized: false
  };

  // used by dom objects
  const [mediaSource, setMediaSource] = useState("None"); // listItems[0]);
  const [autoPlayText, setAutoPlayText] = useState(sAutoPlayText[0]); 
  const [autoRepeatText, setAutoRepeatText] = useState(sAutoRepeatText[0]); 
  const [autoPlayNextImg, setAutoPlayNextImg] = useState('no-auto-play-next.gif');
  const [autoRepeatImg, setAutoRepeatImg] = useState('no-loop.gif');
  
  // runtime states
  const [disableAlbums, setDisableAlbums] = useState(true);
  const [disablePlayList, setDisablePlayList] = useState(true);
  const [disableLoadAlbums, setDisableLoadAlbums] = useState(false);
  const [disableAutoPlayNext, setDisableAutoPlayNext] = useState(true);
  const [disableAutoRepeat, setDisableAutoRepeat] = useState(true);
  
  const serverRequestCallback = (dt) => {
    const fn = data.serverCallback;
    data.serverCallback = null;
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
    divObjs.audio = document.getElementById(sDivIDs.audio);
    divObjs.lyricsArea = document.getElementById(sDivIDs.lyricsArea);
    divObjs.navigationArea = document.getElementById(sDivIDs.navigationArea);
 //   const autoPlayNext = document.getElementById(sDivIDs.autoPlayNext);
 //   autoPlayNext.onclick = onToogleAutoPlayNext.bind(this);
    const autoPlayNextImg = document.getElementById(sDivIDs.autoPlayNextImg);
    autoPlayNextImg.onclick = onToogleAutoPlayNext.bind(this);
//    const autoRepeat = document.getElementById(sDivIDs.autoRepeat);
//    autoRepeat.onclick = onToogleAutoRepeat.bind(this);
    const autoRepeatImg = document.getElementById(sDivIDs.autoRepeatImg);
    autoRepeatImg.onclick = onToogleAutoRepeat.bind(this);

    divObjs.albums = document.getElementById(sDivIDs.albums);
    divObjs.albums.onchange = onAlbumsSelectionChange.bind(this);
    divObjs.playList = document.getElementById(sDivIDs.playList);
    divObjs.playList.onchange = onMediaSelectionChange.bind(this);
    
    console.log("[iniDomObjects:", divObjs);
    divObjs.audio.ontimeupdate = onAudioTimeUpdate.bind(this);
    divObjs.audio.oncanplay = onCanPlay.bind(this);
    divObjs.audio.onplay = onAudioPlay.bind(this);
    divObjs.audio.onplaying = onAudioPlaying.bind(this);
    divObjs.audio.onpause = onAudioPause.bind(this);
    divObjs.initialized = true;

    setDisableAutoPlayNext(false);
    return true;
  }
  const getDivAlbums = () => {
    if (iniDomObjects()) {
      return divObjs.albums;
    }
    console.log("[getPlayList: no object found!]");
    return null;
  }

  const onMediaSelectionChange = () => {
    console.log("[onMediaSelectionChange:]", divObjs);
    const {playList} = divObjs;
    if (!playList || !playList.options || !playList.options.length) {
      console.log("[onMediaSelectionChange] error");
      return;
     }
     const id = playList.options.selectedIndex - 1;
     const {currentIndex} = data;
     console.log("[onMediaSelectionChange:]", id);
     if (id == currentIndex || id < 0 || id >= playList.length) {
      console.log("[onMediaSelectionChange] no change", id, currentIndex, playList.length);
      return;
    }
    setSelectedMedia(id);
  }

  const doInitLyrics = () => {
    const {currentIndex, playList} = data;
    console.log("[doInitLyrics] ", currentIndex, playList);

    const lrcPath = makeResourcePath(sMediaFileRoot, playList[currentIndex].id, 'lrc');
    data.serverCallback = initAudio.bind(this);
    loadLRCFile (lrcPath, serverRequestCallback.bind(this), divObjs.lyricsArea);
  }

  const initAudio = () => {
    const {currentIndex, playList} = data;
    console.log("[doInitLyrics] ", currentIndex, playList);

    const mediaPath = makeResourcePath(sMediaFileRoot, playList[currentIndex].id, 'mp3');
    setMediaSource(mediaPath);
  }
  
  const setSelectedMedia = (id) => {
    const {playList} = data;
    console.log("[setSelectedMedia] id=", id, playList);
    if (id < 0 || id >= playList.length) {
      console.log("[setSelectedMedia] error: index out of range");
      return;
    }

    // change runtime currentIndex
    data.currentIndex = id;
    doInitLyrics(); // which will in turn invoke audio player
  }

  const onAlbumsSelectionChange = () => {
    console.log("[onAlbumsSelectionChange:]", divObjs);
    const {albums} = divObjs;
    if (albums && albums.options && albums.options.length) {
        console.log("[onAlbumsSelectionChange] index=", albums.options.selectedIndex - 1);
        setSectedPlayList(albums.options.selectedIndex - 1);
      }
  }

  const setSectedPlayList = (index) => {
    const {albums, currentAlbumIndex} = data;
    const playList = albums[index];
    if (currentAlbumIndex == index || index < 0 || index > playList.length) {
      console.log("[setSectedPlayList: no change]", currentAlbumIndex, index, playList.length);
      return;
    }
    data.currentAlbumIndex = index;
  
    // load play list 
    const playListPath = makeResourcePath(sJsonFileRoot, playList.id, 'json');

    data.serverCallback = populatePlayListDropDown.bind(this);
    loadPlayList(playListPath, serverRequestCallback.bind(this));
  }

  const populatePlayListDropDown = () => {
    const domList = divObjs.playList;
    const srcList = data.playList;
    console.log("[populatePlayListDropDown]:", domList, srcList);
    
    populateDropdown(domList, srcList);
    setDisablePlayList(false);
  }

  const populateDropdown = (domList, srcList, isAlbum) => {
    if (!domList || !srcList) {
      return;
    }
    console.log("[populateDropdownList:]", domList, srcList);
    let i = 0;
    domList.innerHTML = '';
    for (i=0; i <= srcList.length; i++) {
      let option = document.createElement("option");
      if (!option) {
        console.log("[populateDropdownList failed to create option element:]");
        return;
      }
      const id = i - 1;
      option.value = id;
      if (id < 0) {
        if(isAlbum) {
          option.innerText = '-- Select a play list --';
        } else {
          option.innerText = '-- Select a song --';
        }
      } else {
        option.innerText = srcList[id].desc;
      }
      domList.appendChild(option);
    }
  }

  const populateAlbums = () => {
    console.log("[populateAlbums:]");
    populateDropdown(getDivAlbums(), data.albums, true);
    setDisableAlbums(false);
    setDisableLoadAlbums(true);
    setDisableAutoPlayNext(false);
    setDisableAutoRepeat(false);
  }

  const onLoadAlbums = () => {
    console.log("[onLoadAlbums:]");
    if(!data.albums) {
      if(data.serverCallback) {
        console.log("[onLoadAlbums:] server callback in progress");
        return; //wait until the callback is finished
      }
      console.log("[onLoadAlbums:] calling loadAlbums, please wait...");
      data.serverCallback = onLoadAlbums.bind(this);
      loadAlbums(makeResourcePath(sJsonFileRoot, sAlbumsFile, 'json'),serverRequestCallback.bind(this) );
      return;
    }
   
    if (!getDivAlbums()) {
      console.log("[onLoadAlbums:] error no div albums!");
      return;
    }

    populateAlbums();
  }

  const onToogleAutoPlayNext = () => {
    console.log("[onToogleAutoPlayNext] --1:", data.autoPlayMode, divObjs);
    data.autoPlayMode = !data.autoPlayMode;
//    setAutoPlayText(sAutoPlayText[booleanToInt(data.autoPlayMode)]);
    console.log("[onToogleAutoPlayNext] --2:", data.autoPlayMode);

    // automatically disable loop
    setDisableAutoPlayNext(data.autoPlayMode);
    if(data.autoPlayMode) {
      const {audio} = divObjs;
      audio.loop = false;
//      setAutoRepeatText(sAutoRepeatText[booleanToInt(audio.loop)]);
      setAutoPlayNextImg('auto-play-next.gif');
    } else {
      setAutoPlayNextImg('no-auto-play-next.gif');
    }
  }

  const onToogleAutoRepeat = () => {
    const {audio} = divObjs;
    console.log("[onToogleAutoRepeat] --1:", audio.loop, divObjs);
    audio.loop = !audio.loop;
    console.log("[onToogleAutoRepeat] --2:", audio.loop);
//    setAutoRepeatText(sAutoRepeatText[booleanToInt(audio.loop)]);

    // automatically disable auto play next
    setDisableAutoRepeat(audio.loop);  
    if(audio.loop) {
      data.autoPlayMode = false;
      setAutoRepeatImg('loop.gif');
    } else {
      setAutoRepeatImg('no-loop.gif');
    }
  }

  const playNextSong = () => {
    const {currentIndex, autoPlayMode} = data;
    console.log("[playNextSong]:", autoPlayMode, currentIndex);
    if(autoPlayMode == 0) {
      return;
    }
    const {playList} = divObjs;
    const id = playList.options.selectedIndex + 1;
    if (id >= playList.options.length) {
      playList.options.selectedIndex = 1;
    } else {
      playList.options.selectedIndex = id;
    }
    setSelectedMedia(playList.options.selectedIndex - 1);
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
    onReadyCallback(divObjs.audio);
  }
  const onAudioPlaying = (event) => {
    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
    console.log("[onAudioPlaying:]", readyState, divObjs.audio.currentTime, divObjs.audio.duration);
  }
  const onAudioPause = (event) => {
    if(divObjs.audio.ended) {
      console.log("[onAudioPause ended:]", data);
      onEndedCallback(divObjs.audio);
      playNextSong();
      return;
    }
    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
    console.log("[onAudioPause:]", readyState, divObjs.audio.currentTime, divObjs.audio.duration);
    onPayPauseCallback(divObjs.audio);
  }

  const onAudioTimeUpdate = (event) => {
    onCurrentTimeChange(divObjs.audio.currentTime);
  }

  return (
      <div className={styles.mainArea}>
        <canvas id={sDivIDs.lyricsArea} className={styles.lyricsArea}> </canvas>
        <div className={styles.audioPlayer}>
              <table> <tbody>
                  <tr>
                    <td><audio controls autoPlay src={mediaSource} id={sDivIDs.audio}></audio></td>
                    <td><button id={sDivIDs.loadAlbums} onClick={() => onLoadAlbums()}  disabled={disableLoadAlbums}>Load play lists</button></td>
                    <td><select name={sDivIDs.albums} id={sDivIDs.albums}  disabled={disableAlbums}></select></td>
                    <td><select name={sDivIDs.playList} id={sDivIDs.playList} disabled={disablePlayList}></select></td>
                    <td><div className={styles.imgSpacerL} /></td>
                    <td><img id={sDivIDs.autoPlayNextImg} src={autoPlayNextImg} disabled={disableAutoPlayNext}></img></td>
                    <td><div className={styles.imgSpacer} /></td>
                    <td><img id={sDivIDs.autoRepeatImg} src={autoRepeatImg} disabled={disableAutoRepeat}></img></td>
                  </tr>
              </tbody></table>
        </div>
        <div className={styles.navigationArea}>
          <table className={styles.table}> <tbody><tr>
            <td><button id={sDivIDs.autoPlayNext} disabled={disableAutoPlayNext}> {autoPlayText} </button></td>
            <td><button id={sDivIDs.autoRepeat} disabled={disableAutoRepeat}> {autoRepeatText} </button></td>
          </tr></tbody></table>
        </div>
      </div>
    );
}

export { KOKPlayer }
