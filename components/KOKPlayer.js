import React, { useState }from 'react'
import styles from "../styles/KOKPlayer.module.css";
import {data, loadAlbums, loadPlayList} from "./KOKPlayList";

const KOKPlayer = () => {

  // DOM object ids
  const divIDs = {
    audio: "idAudio",
    lyricsArea: "idLyricsArea",
    navigationArea: "idNavigationArea",
    playList: "idPlayList",
    albums: "idAlbums",
    loadAlbums: "idLoadAlbums",
    removeAlbums: "idRemoveAlbums"
  }

  // Runtime DOM objects
  const divObjs = {
    audio: null,
    lyricsArea: null,
    navigationArea: null,
    playList: null,
    albums: null,
    initialized: false
  }

  let serverCallback = {
    fn: null
  }

  const [mediaSource, setMediaSource] = useState("None"); // listItems[0]);
  const [currentIndex, setCurrentIndex] = useState(-1);
  const [currentAlbumIndex, setCurrentAlbumIndex] = useState(-1);
  const [disableAlbums, setDisableAlbums] = useState(true);
  const [disablePlayList, setDisablePlayList] = useState(true);
  const [disableLoadAlbums, setDisableLoadAlbums] = useState(false);
  const [disableEraseList, setDisableEraseList] = useState(true);
  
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
    const removeAlbums = document.getElementById(divIDs.removeAlbums);
    removeAlbums.onclick = onRemoveAlbums.bind(this);
    divObjs.albums = document.getElementById(divIDs.albums);
    divObjs.albums.onchange = onAlbumsSelectionChange.bind(this);
    divObjs.playList = document.getElementById(divIDs.playList);
    divObjs.playList.onchange = onMediaSelectionChange.bind(this);
    removeAlbums
    
    console.log("[iniDomObjects:", divObjs);
    divObjs.audio.ontimeupdate = onAudioTimeUpdate.bind(this);
    divObjs.audio.oncanplay = onCanPlay.bind(this);
    divObjs.audio.onplay = onAudioPlay.bind(this);
    divObjs.audio.onplaying = onAudioPlaying.bind(this);
    divObjs.audio.onpause = onAudioPause.bind(this);
    divObjs.initialized = true;
    return true;
  }
  const getDivAlbums = () => {
    if (iniDomObjects()) {
      return divObjs.albums;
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
    console.log("[onMediaSelectionChange:]", divObjs);
    const {playList} = divObjs;
    if (!playList || !playList.options || !playList.options.length) {
      console.log("[onMediaSelectionChange] error");
      return;
     }
     const id = playList.options.selectedIndex - 1;
     console.log("[onMediaSelectionChange:]", id);
     if (id == currentIndex || id < 0 || id >= playList.length) {
      console.log("[onMediaSelectionChange] no change", id, currentIndex, playList.length);
      return;
    }
    setSelectedMedia(id);
  }

const setSelectedMedia = (id) => {
    const {playList} = data;
    const mediaPath = '/audio/mp3/' + playList[id].id + '.mp3';
    const desc = playList[id].desc;
    setMediaSource(mediaPath);

    const s = divObjs.lyricsArea.innerText;
    divObjs.lyricsArea.innerText = s + '\n[Now playing...]: ' + desc;

    console.log("[onMediaSelectionChange] TO DO ....");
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
    const {albums} = data;
    const playList = albums[index];
    if (currentAlbumIndex == index || index < 0 || index > playList.length) {
      console.log("[setSectedPlayList: no change]", currentAlbumIndex, index, playList.length);
      return;
    }
    console.log("[setSectedPlayList lyricsArea:]", divObjs.lyricsArea);
    setCurrentAlbumIndex(index);
    divObjs.lyricsArea.innerText = '[Current play list]: ' + playList.desc;

    // load play list 
    const playListPath = '/audio/' + playList.id + '.json';

    serverCallback.fn = populatePlayListDropDown.bind(this);
    loadPlayList(playListPath, populatePlayListDropDown.bind(this));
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

  const populateMediaList = () => {
    console.log("[populateMediaList:]");
    populateDropdown(getMediaList(), listItems);
    if(divObjs.mediaSource.selectedIndex >= 0) {
      setSectedItem(divObjs.mediaSource.selectedIndex);
    }
  }

  const onLoadAlbums = () => {
    console.log("[onLoadAlbums:]");
    if(!data.albums) {
      if(serverCallback.fn) {
        console.log("[onLoadAlbums:] server callback in progress");
        return; //wait until the callback is finished
      }
      console.log("[onLoadAlbums:] calling loadAlbums, please wait...");
      serverCallback.fn = onLoadAlbums.bind(this);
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
    console.log("[onRemoveAlbums] albums=", divObjs);
    const {albums} = divObjs;
    if (albums) {
      albums.innerHTML = '';
    }
    const {playList} = divObjs;
    if (playList) {
      playList.innerHTML = '';
    }
    setDisableLoadAlbums(false);
    setDisableEraseList(true);
    setDisableAlbums(true);
    setDisablePlayList(true);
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
                      <td><audio controls autoPlay src={mediaSource} id={divIDs.audio}></audio></td>
                      <td><button id={divIDs.loadAlbums} onClick={() => onLoadAlbums()}  disabled={disableLoadAlbums}>Load play lists</button></td>
                      <td><button id={divIDs.removeAlbums} disabled={disableEraseList} >Remove play lists</button></td>
                  </tr>
              </tbody></table>
        </div>
          <div id={divIDs.navigationArea} className={styles.navigationArea}>
              <table className={styles.table}> <tbody><tr>
                <td>
                  <select name={divIDs.albums} id={divIDs.albums}  disabled={disableAlbums}></select> 
                </td>
                <td>
                  <select name={divIDs.playList} id={divIDs.playList} disabled={disablePlayList}></select> 
                </td>
              </tr></tbody></table>
          </div>
      </div>
    );
}

export { KOKPlayer }
