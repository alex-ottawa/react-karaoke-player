import React, { useState }from 'react'
import styles from "../styles/KOKPlayer.module.css";

const KOKPlayer = () => {

  // play list
  const listItems = [ 
    "/audio/mp3/mx-01-01.mp3",
    "/audio/mp3/1MiXian0-TaBuiAiWo.mp3", 
    "/audio/mp3/1MiXian1-TangGuLa.mp3"
  ];
  const [mediaSource, setMediaSource] = useState(listItems[0]);
  var currentIndex = -1;
  var domPlayList = null;
  var domMediaList = null;
  
  const getPlayList = () => {
    if (!domPlayList) {
      domPlayList = document.getElementById("playList");
      console.log("[getPlayList:]", domPlayList);
    }
    if (!domPlayList) {
        console.log("[getPlayList: no object found!]");
        return null;
    }
    return domPlayList;
  }

  const getMediaList = () => {
    if (!domMediaList) {
      domMediaList = document.getElementById("mediaSource");
      console.log("[getMediaList:]", domMediaList);
    }
    if (!domMediaList) {
        console.log("[getMediaList: no object found!]");
        return null;
    }
    return domMediaList;
  }

  const onMediaSelectionChange = () => {
    const list = getMediaList();
    if (!list) {
        return;
     }
    if (list.selectedOptions && 
      list.selectedOptions.length) {
        setectItem(list.selectedOptions[0].index);
    }
  }

  const onPlayListSelectionChange = () => {
    const list = getPlayList();
    if (!list) {
        return;
     }
    if (list.selectedOptions && 
      list.selectedOptions.length) {
        setectItem(list.selectedOptions[0].index);
    }
  }

  const setectItem = (index) => {
    if (currentIndex == index || index < 0 || index > listItems.length) {
      console.log("[selectItem: no change]");
      return;
    }
    currentIndex = index;
    setMediaSource(listItems[index]);

    var div = document.getElementById("lyricsArea");
    if(div) {
      div.innerText = mediaSource;
    }
    console.log("[selectItem lyricsArea:]", div);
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
    setectItem(index);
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
        <div id="lyricsArea" className={styles.lyricsArea}> </div>
        <div className={styles.audioPlayer}>
              <table> <tbody>
                  <tr>
                      <td><audio controls autoPlay src={mediaSource} ></audio></td>
                      <td><button onClick={() => onLoadList()}>Load list</button></td>
                      <td><button onClick={() => onEraseList()}>Erase list</button></td>
                  </tr>
              </tbody></table>
        </div>
          <div id="navigationArea" className={styles.navigationArea}>
              <table className={styles.table}> <tbody><tr>
                <td>
                  <label>Select a play list:</label>
                  <select name="playList" id="playList" onChange={() => onPlayListSelectionChange()}></select> 
                </td>
                <td>
                  <label>Select a song:</label>
                  <select name="mediaSource" id="mediaSource" onChange={() => onMediaSelectionChange()}></select> 
                </td>
              </tr></tbody></table>
          </div>
      </div>
    );
}

export { KOKPlayer }
