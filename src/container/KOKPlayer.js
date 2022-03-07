import React, { Component } from 'react';
import styles from "../styles/KOKPlayer.css";
import { loadLRCFile, onReadyCallback, onEndedCallback, onPayPauseCallback, onCurrentTimeChange } from "./KOKLyrics";
import {booleanToInt, intToBoolean, makeResourcePath} from "./KOKUtils";

// DOM object ids
const sDivIDs = {
  audio: "idAudio",
  lyricsArea: "idLyricsArea",
  navigationArea: "idNavigationArea",
  playList: "idPlayList",
  albums: "idAlbums",
  autoPlayNext: "idAutoPlayNext",
  autoRepeat: "idAutoRepeat",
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
export default class KOKPlayer extends Component {
  constructor(props) {
    super(props);
  
      // runtime states
      this.state = { 
        // Runtime DOM objects
        divObjs: {
          audio: null,
          navigationArea: null,
          playList: null,
          albums: null,
          initialized: false
        },
        // used by dom objects
        autoPlayNextImg: '/img/no-auto-play-next.gif',
        autoRepeatImg: '/img/no-loop.gif'
      }

      this.onAlbumSelectionChange = this.onAlbumSelectionChange.bind(this);
      this.onSongSelectionChange = this.onSongSelectionChange.bind(this);
      this.postLoadLRCFile = this.postLoadLRCFile.bind(this);
      this.onAudioTimeUpdate = this.onAudioTimeUpdate.bind(this);
      this.onCanPlay = this.onCanPlay.bind(this);
      this.onAudioPlay = this.onAudioPlay.bind(this);
      this.onAudioPlaying = this.onAudioPlaying.bind(this);
      this.onAudioPause = this.onAudioPause.bind(this);
    }

  postLoadLRCFile(result) {
    console.log("[KOKPlayer::postLoadLRCFile-result]", result);
  }

	shouldComponentUpdate(nextProps) {
    console.log("[KOKPlayer::shouldComponentUpdate(nextProps)]", nextProps);
    if (nextProps == this.props) {
	//		this.loadLRC(nextProps.lrcSource, nextProps.audioSource);
        console.log("[KOKPlayer::shouldComponentUpdate] no data change");
        return false;
		}
    console.log("[KOKPlayer::shouldComponentUpdate] data changed");
    if(nextProps.lrcSource !== this.props.lrcSource) {
      // load lyrics
      var divLyricsArea = document.getElementById(sDivIDs.lyricsArea);
      loadLRCFile(nextProps.lrcSource, divLyricsArea, this.postLoadLRCFile);
    }
		return true;
	}

	componentWillMount() {
    const {albums, playList} = this.props;
	  console.log("[KOKPlayer::componentWillMount]", albums, playList);
    const {divObjs} = this.state;
    if(!divObjs.initialized) {
      this.iniDomObjects();
    }
  }

	componentDidMount() {
    const {albums, playList} = this.props;
	  console.log("[KOKPlayer::componentDidMount]", albums, playList);
    const {divObjs} = this.state;
    if(!divObjs.initialized) {
      this.iniDomObjects();
    }
  }

  componentWillUnmount() {
	  console.log("[KOKPlayer::componentWillUnmount]");
  }

  iniDomObjects  () {
    console.log("[iniDomObjects] state=", this.state);
    const {divObjs} = this.state;

    divObjs.initialized = false;
    divObjs.audio = document.getElementById(sDivIDs.audio);
    if(!divObjs.audio) {
      return false;
    }
/*
    console.log("[iniDomObjects:", divObjs);
    divObjs.audio.ontimeupdate = this.onAudioTimeUpdate.bind(this);
    divObjs.audio.oncanplay = this.onCanPlay.bind(this);
    divObjs.audio.onplay = this.onAudioPlay.bind(this);
    divObjs.audio.onplaying = this.onAudioPlaying.bind(this);
    divObjs.audio.onpause = this.onAudioPause.bind(this);*/
    divObjs.initialized = true;
    return true;
  }

  onSongSelectionChange () {
    const {divObjs} = this.state;
    divObjs.playList = document.getElementById(sDivIDs.playList);
    console.log("[onSongSelectionChange:]", divObjs.playList);
    if (divObjs.playList && divObjs.playList.options && divObjs.playList.options.length) {
      const index = divObjs.playList.options.selectedIndex - 1;
      console.log("[onSongSelectionChange] index=", index);
      if (index < 0) {
        return;
      }
      const {playList, onSongSelectionCallback} = this.props;
      if(playList) {
        const song = playList[index];
        if(onSongSelectionCallback) {
          onSongSelectionCallback(song.id);
        }
      }
    }
  }

  onAlbumSelectionChange = () => {
    const {divObjs} = this.state;
    divObjs.albums = document.getElementById(sDivIDs.albums);
    console.log("[onAlbumSelectionChange:]", divObjs.albums);
    if (divObjs.albums && divObjs.albums.options && divObjs.albums.options.length) {
      const index = divObjs.albums.options.selectedIndex - 1;
      console.log("[onAlbumSelectionChange] index=", index);
      if (index < 0) {
        return;
      }
      const {albums, onAlbumSelectionCallback} = this.props;
      if(albums) {
        const playList = albums[index];
        if(onAlbumSelectionCallback) {
          onAlbumSelectionCallback(playList.id);
        }
      }
    }
  }

  onToogleAutoPlayNext = () => {
    console.log("[KOKPlayer::onToogleAutoPlayNext] ", event);
/*    const {divObjs, autoPlayNextImg} = this.state;
    if(!divObjs.initialized) {
      return;
    }

    if(divObjs.audio.loop) {
      console.log("[onToogleAutoPlayNext] cannot change mode while auto loop is enabled");
      return;
    }

    console.log("[onToogleAutoPlayNext] --1:", data.autoPlayNext, divObjs);
    data.autoPlayNext = !data.autoPlayNext;
    console.log("[onToogleAutoPlayNext] --2:", data.autoPlayNext);

    if(data.autoPlayNext) {
      const {audio} = divObjs;
      audio.loop = false;
      this.setState(autoPlayNextImg, 'auto-play-next.gif');
    } else {
      this.setState(autoPlayNextImg, 'no-auto-play-next.gif');
    }*/
  }

  onToogleAutoRepeat = (event) => {
    console.log("[KOKPlayer::onToogleAutoRepeat] ", event);
/*    const {divObjs, autoRepeatImg} = this.state;
    if(!divObjs.initialized) {
      return;
    }
    if(data.autoPlayNext) {
      console.log("[onToogleAutoPlayNext] cannot change mode while auto play next is enabled");
      return;
    }
    const {audio} = divObjs;
    console.log("[onToogleAutoRepeat] --1:", audio.loop, divObjs);
    audio.loop = !audio.loop;
    console.log("[onToogleAutoRepeat] --2:", audio.loop);

    if(audio.loop) {
      data.autoPlayNext = false;
      this.setState(autoRepeatImg, 'loop.gif');
    } else {
      this.setState(autoRepeatImg, 'no-loop.gif');
    } */
  }

  playNextSong = () => {
    const {currentIndex, autoPlayNext} = data;
    console.log("[playNextSong]:", autoPlayNext, currentIndex);
    if(autoPlayNext == 0) {
      return;
    }
    const {playList} = divObjs;
    const id = playList.options.selectedIndex + 1;
    if (id >= playList.options.length) {
      playList.options.selectedIndex = 1;
    } else {
      playList.options.selectedIndex = id;
    }
    this.setSelectedMedia(playList.options.selectedIndex - 1);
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
  
  onCanPlay = (event) => {
    console.log("[KOKPlayer::onCanPlay:]", event);
    const {divObjs} = this.state;
    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
    console.log("[onCanPlay:]", readyState, divObjs.audio.currentTime, divObjs.audio.duration);
  } 
  onAudioPlay = (event) => {
    console.log("[KOKPlayer::onAudioPlay:]", event);
    const {divObjs} = this.state;
    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
    console.log("[onAudioPlay:]", readyState, divObjs.audio.currentTime, divObjs.audio.duration);
    onReadyCallback(divObjs.audio);
  }
  onAudioPlaying = (event) => {
    console.log("[KOKPlayer::onAudioPlaying:]", event);
    const {divObjs} = this.state;
    const readyState = divObjs.audio ? divObjs.audio.readyState : -1;
    console.log("[onAudioPlaying:]", readyState, divObjs.audio.currentTime, divObjs.audio.duration);
  }
  onAudioPause = (event) => {
    const {divObjs} = this.state;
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

  onAudioTimeUpdate = (event) => {
    const {divObjs} = this.state;
    onCurrentTimeChange(divObjs.audio.currentTime);
  }

  renderAlbums (albums) {
    console.log("[KOKPlayer::renderAlbums:]", this.props, this.state);
    if (!albums || albums.length < 1) {
      console.log("[KOKPlayer::renderPlayList:] no albums");
      return (
        <select />
      );
    } 

    //  build dropdown lists
    const albumLines = [];
    albumLines.push(
      <option key={0} >{'-- Select a play list --'}</option>
    );
    albums.forEach((album, index) => {
        albumLines.push(
          <option key={album.id + 1}>{album.desc}</option>
        );
    });

    return (
          <select 
            name={sDivIDs.albums} 
            id={sDivIDs.albums} 
            onClick={this.onAlbumSelectionChange}
          >{albumLines}</select>
    );
  }

  renderPlayList (playList) {
    console.log("[KOKPlayer::renderPlayList:]", this.props);
    if (!playList || playList.length < 1) {
      console.log("[KOKPlayer::renderPlayList:] no playList");
      return (
        <select />
      );
    } 

    //  build dropdown lists
    const playListLines = [];
    playListLines.push(
      <option key={0} >{'-- Select a song --'}</option>
    );
    playList.forEach((song, index) => {
      playListLines.push(
          <option key={song.id + 1}>{song.desc}</option>
        );
    });

    return (
          <select 
            name={sDivIDs.playList} 
            id={sDivIDs.playList} 
            onClick={this.onSongSelectionChange}
          >{playListLines}</select>
    );
  }

  render() {
    const {autoPlayNextImg, autoRepeatImg} = this.state;
    const {albums, currentAlbum, playList, currentSong, autoPlay, audioSource} = this.props;
    console.log("[KOKPlayer::render()-albums, playList]", albums, playList);

    return (
          <div className={styles.mainArea}>
            <div className={styles.lyricsArea}>
              <canvas id={sDivIDs.lyricsArea}> </canvas>
            </div>
            <div className={styles.audioPlayer}>
                  <table><tbody>
                      <tr>
                        <td>
                          <audio
                            controls
                            autoPlay 
                            onTimeUpdate={this.onAudioTimeUpdate}
                            onCanPlay={this.onCanPlay}
                            onPlay={this.onAudioPlay}
                            onPlaying={this.onAudioPlaying}
                            onPause={this.onAudioPause}
                            src={audioSource} 
                            id={sDivIDs.audio}>
                          </audio>
                        </td>
                        <td>{this.renderAlbums(albums)}</td>
                        <td>{this.renderPlayList(playList)}</td>
                        <td><div className={styles.imgSpacerL} /></td>
                        <td><img 
                              id={sDivIDs.autoPlayNext} 
                              onClick={() => this.onToogleAutoPlayNext.bind(this)}
                              src={autoPlayNextImg}
                              ></img></td>
                        <td><div className={styles.imgSpacer} /></td>
                        <td><img 
                              id={sDivIDs.autoRepeat} 
                              onClick={() => this.onToogleAutoRepeat.bind(this)}
                              src={autoRepeatImg}></img></td>
                      </tr>
                  </tbody></table>
            </div>
          </div>
        );
  }
}
