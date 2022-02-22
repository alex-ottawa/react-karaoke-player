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
  const domObjs = {
    audio: null,
    lyricsArea: null,
    navigationArea: null,
    mediaSource: null,
    playList: null
  }

  const [mediaSource, setMediaSource] = useState(listItems[0]);
  const [currentIndex, setCurrentIndex] = useState(-1);

  const iniDomObjects = () => {
    if(domObjs.audio) {
      return true;
    }
    domObjs.audio = document.getElementById(divIDs.audio);
    domObjs.lyricsArea = document.getElementById(divIDs.lyricsArea);
    domObjs.navigationArea = document.getElementById(divIDs.navigationArea);
    domObjs.mediaSource = document.getElementById(divIDs.mediaSource);
    domObjs.playList = document.getElementById(divIDs.playList);
    if(!domObjs.audio || !domObjs.lyricsArea || !domObjs.navigationArea || !domObjs.mediaSource || !domObjs.playList) {
      return false;
    }
    return true;
  }
  const getPlayList = () => {
    if (iniDomObjects()) {
      return domObjs.playList;
    }
    console.log("[getPlayList: no object found!]");
    return null;
  }

  const getMediaList = () => {
    if (iniDomObjects()) {
      return domObjs.mediaSource;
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
    console.log("[selectItem lyricsArea:]", domObjs.lyricsArea);
    setCurrentIndex(index);
    setMediaSource(listItems[index]);
    domObjs.lyricsArea.innerText = listItems[index];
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

  return (
      <div className={styles.mainArea}>
        <div id={divIDs.lyricsArea} className={styles.lyricsArea}> </div>
        <div className={styles.audioPlayer}>
              <table> <tbody>
                  <tr>
                      <td><audio controls autoPlay src={mediaSource} id={divIDs.audio}></audio></td>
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
