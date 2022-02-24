import React, { useState }from 'react'
import styles from "../styles/KOKPlayer.module.css";
import {data, loadAlbums, loadPlayList} from "./KOKPlayList";

const KOKPlayer = () => {

  // DOM object ids
  const sDivIDs = {
    audio: "idAudio",
    lyricsArea: "idLyricsArea",
    navigationArea: "idNavigationArea",
    playList: "idPlayList",
    albums: "idAlbums",
    loadAlbums: "idLoadAlbums",
    removeAlbums: "idRemoveAlbums"
  }

  const sAutoPlayText = [
    'No auto Play',
    'Auto play'
  ];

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
  
  // runtime states
  const [disableAlbums, setDisableAlbums] = useState(true);
  const [disablePlayList, setDisablePlayList] = useState(true);
  const [disableLoadAlbums, setDisableLoadAlbums] = useState(false);
  const [disableRemoveAlbums, setDisableRemoveAlbums] = useState(true);
  const [disableEraseList, setDisableEraseList] = useState(true);
  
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
    const removeAlbums = document.getElementById(sDivIDs.removeAlbums);
    removeAlbums.onclick = onRemoveAlbums.bind(this);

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

    setDisableRemoveAlbums(false);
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

const setSelectedMedia = (id) => {
  console.log("[setSelectedMedia] id=", id);
  const {playList} = data;
    if (id < 0 || id >= playList.length) {
      console.log("[setSelectedMedia] error: index out of range");
      return;
    }
    const mediaPath = '/audio/mp3/' + playList[id].id + '.mp3';
    const desc = playList[id].desc;
    setMediaSource(mediaPath);
    data.currentIndex = id;

//    const s = divObjs.lyricsArea.innerText;
    divObjs.lyricsArea.innerText ='\n[Now playing...]: ' + desc;

    console.log("[setSelectedMedia] TO DO ....");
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
    divObjs.lyricsArea.innerText = '[Current play list]: ' + playList.desc;

    // load play list 
    const playListPath = '/audio/' + playList.id + '.json';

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
    setDisableEraseList(false);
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
      loadAlbums("/audio/index.json",serverRequestCallback.bind(this) );
      return;
    }
   
    if (!getDivAlbums()) {
      console.log("[onLoadAlbums:] error no div albums!");
      return;
    }

    populateAlbums();
  }

  const onRemoveAlbums = () => {
    console.log("[onRemoveAlbums]:", data.autoPlayMode, divObjs);
    data.autoPlayMode = (data.autoPlayMode == 0) ? 1 : 0;
    setAutoPlayText(sAutoPlayText[data.autoPlayMode]);
    console.log("[onRemoveAlbums]:", data.autoPlayMode);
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
  }
  const onAudioPlaying = (event) => {
    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
    console.log("[onAudioPlaying:]", readyState, divObjs.audio.currentTime, divObjs.audio.duration);
  }
  const onAudioPause = (event) => {
    if(divObjs.audio.ended) {
      console.log("[onAudioPause ended:]", data);
      playNextSong();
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
        <div id={sDivIDs.lyricsArea} className={styles.lyricsArea}> </div>
        <div className={styles.audioPlayer}>
              <table> <tbody>
                  <tr>
                    <td><audio controls autoPlay src={mediaSource} id={sDivIDs.audio}></audio></td>
                    <td><button id={sDivIDs.loadAlbums} onClick={() => onLoadAlbums()}  disabled={disableLoadAlbums}>Load play lists</button></td>
                    <td><button id={sDivIDs.removeAlbums} disabled={disableRemoveAlbums}> {autoPlayText} </button></td>
                    <td><select name={sDivIDs.albums} id={sDivIDs.albums}  disabled={disableAlbums}></select></td>
                    <td><select name={sDivIDs.playList} id={sDivIDs.playList} disabled={disablePlayList}></select></td>
                  </tr>
              </tbody></table>
        </div>
      </div>
    );
}

export { KOKPlayer }
