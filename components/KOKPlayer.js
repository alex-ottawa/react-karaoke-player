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
  
  var playList = null;

  var currentIndex = -1;
  
  const selectItem = (event) => {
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
  var tr = document.getElementById("playList");
  if (!tr) {
     return;
  }

  populateList();
  console.log("[loadPlayList end:]", tr);
}

const eraseloadlayList = () => {
  var tr = document.getElementById("playList");
  if (tr) {
     tr.innerHTML = '';
  }
  console.log("[eraseloadlayList:]", tr);
}

const populateList = () => {
  var tr = document.getElementById("playList");
  if (!tr) {
    console.log("[populateList cannot find list object]");
    return;
  }
  console.log("[populateList:]", tr);
  let i = 0;
  tr.innerHTML = '';
  for (i=0; i < listItems.length; i++) {
    let td = document.createElement("td");
    if (!td) {
      console.log("[populateList failed to create td element:]");
      return;
    }
    td.className = "" + styles.listItem + "";
    td.id = 'td' + i;
    td.onclick = selectItem.bind(this);
    td.innerText = listItems[i].slice(11);
    tr.appendChild(td);
  }
  
/*    return (
          <table className={styles.table}> <tbody><tr id="playList">
                <td className={styles.listItem} onClick={() => selectItem(0)}>{listItems[0]}</td>
                <td className={styles.listItem} onClick={() => selectItem(1)} >{listItems[1]}</td>
                <td className={styles.listItem} onClick={() => selectItem(2)} >{listItems[2]}</td>
            </tr></tbody></table>
      )*/
  }

return (
    <div className={styles.mainArea}>
      <div id="lyricsArea" className={styles.lyricsArea}> </div>
      <div className={styles.audioPlayer}>
            <table> <tbody>
                <tr>
                    <td><audio controls autoPlay src={mediaSource} ></audio></td>
                    <td><button onClick={() => loadPlayList()}>Load list</button></td>
                    <td><button onClick={() => eraseloadlayList()}>Erase list</button></td>
                </tr>
            </tbody></table>
      </div>
        <div id="navigationArea" className={styles.navigationArea}>
            <table className={styles.table}> <tbody><tr id="playList">
            </tr></tbody></table>
        </div>
    </div>
  )
}

export { KOKPlayer }
