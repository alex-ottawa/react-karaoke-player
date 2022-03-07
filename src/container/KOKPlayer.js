import React, { Component } from 'react';
// import styles from "../styles/KOKPlayer.css";
import { loadLRCFile, onReadyCallback, onEndedCallback, onPayPauseCallback, onCurrentTimeChange } from "./KOKLyrics";
import {booleanToInt, intToBoolean, makeResourcePath} from "./KOKUtils";

const cText = {
  autoPlayNextImg: '/img/auto-play-next.gif',
  noAutoPlayNextImg: '/img/no-auto-play-next.gif',
  autoRepeatImg: '/img/loop.gif',
  noAutoRepeatImg: '/img/no-loop.gif'
}

// DOM object ids
const sDivIDs = {
  audio: "idAudio",
  lyricsArea: "idLyricsArea",
  playList: "idPlayList",
  albums: "idAlbums",
  autoPlayNext: "idAutoPlayNext",
  autoRepeat: "idAutoRepeat",
}

const sAlbumsFile = 'index';
const sJsonFileRoot = '/audio';
const sMediaFileRoot = '/audio/mp3';
export default class KOKPlayer extends Component {
  constructor(props) {
    super(props);
  
      // runtime states
      this.state = { 
          audio: null
      }

      this.onAlbumSelectionChange = this.onAlbumSelectionChange.bind(this);
      this.onSongSelectionChange = this.onSongSelectionChange.bind(this);
      this.postLoadLRCFile = this.postLoadLRCFile.bind(this);
      this.onAudioTimeUpdate = this.onAudioTimeUpdate.bind(this);
      this.onCanPlay = this.onCanPlay.bind(this);
      this.onAudioPlay = this.onAudioPlay.bind(this);
      this.onAudioPlaying = this.onAudioPlaying.bind(this);
      this.onAudioPause = this.onAudioPause.bind(this);
      this.onToogleAutoPlayNext = this.onToogleAutoPlayNext.bind(this);
      this.onToogleAutoRepeat = this.onToogleAutoRepeat.bind(this);
    }

  postLoadLRCFile(result) {
//    console.log("[KOKPlayer::postLoadLRCFile-result]", result);
  }

	shouldComponentUpdate(nextProps) {
    console.log("[KOKPlayer::shouldComponentUpdate(nextProps)]", nextProps, this.state);
    if (nextProps == this.props) {
        console.log("[KOKPlayer::shouldComponentUpdate] no change");
        return false;
		}
    console.log("[KOKPlayer::shouldComponentUpdate] changed");
    if(nextProps.lrcSource !== this.props.lrcSource) {
      // load lyrics
      var divLyricsArea = document.getElementById(sDivIDs.lyricsArea);
      loadLRCFile(nextProps.lrcSource, divLyricsArea, this.postLoadLRCFile);
    }
		return true;
	}

	componentDidMount() {
    const {audio} = this.state;
    if(!audio) {
      this.state.audio = document.getElementById(sDivIDs.audio);
    }
	  console.log("[KOKPlayer::componentDidMount]", audio);
  }

  doPlaySong(nIndex) {
    const {playList, onSongSelectionCallback} = this.props;
    if(playList) {
      const song = playList[nIndex];
      if(onSongSelectionCallback) {
        onSongSelectionCallback(song.id);
      }
    }
  }

  onSongSelectionChange () {
    const elPlayList = document.getElementById(sDivIDs.playList);
    console.log("[onSongSelectionChange:]", elPlayList);
    if (elPlayList && elPlayList.options && elPlayList.options.length) {
      const index = elPlayList.options.selectedIndex - 1;
      console.log("[onSongSelectionChange] index=", index);
      if (index < 0) {
        return;
      }
      this.doPlaySong(index);
    }
  }

  onAlbumSelectionChange () {
    const elAlbums = document.getElementById(sDivIDs.albums);
    console.log("[onAlbumSelectionChange:]", elAlbums);
    if (elAlbums && elAlbums.options && elAlbums.options.length) {
      const index = elAlbums.options.selectedIndex - 1;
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

  onToogleAutoPlayNext () {
    console.log("[KOKPlayer::onToogleAutoPlayNext] ");
    const {onToogleAutoPlayNextCallback} = this.props;

    if(onToogleAutoPlayNextCallback) {
      onToogleAutoPlayNextCallback();
    }
  }

  onToogleAutoRepeat () {
    console.log("[KOKPlayer::onToogleAutoRepeat] ");
    const {onToogleAutoRepeatCallback} = this.props;

    if(onToogleAutoRepeatCallback) {
      onToogleAutoRepeatCallback();
    }
  }

  playNextSong () {
    const {autoPlayNext} = this.props;
    console.log("[playNextSong]-1:", autoPlayNext);
    if(!autoPlayNext) {
      return;
    }

    try {
      const el = document.getElementById(sDivIDs.playList);
      console.log("[playNextSong]-2:", el);
      if(el && el.options) {
        let nIndex = el.selectedIndex + 1;
        if(nIndex >= el.options.length) {
          nIndex = 1;
        }
        console.log("[playNextSong]-3:", nIndex, el.options[nIndex]);
        el.selectedIndex = nIndex;
        el.value = el.options[nIndex].value;
        this.doPlaySong(nIndex - 1);
      } else {
        console.log("[playNextSong]-4 no el.options");
      }
    } catch (e) {
      console.log("[playNextSong]-5 exception", e);
    };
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
  
  onCanPlay (event) {
    console.log("[KOKPlayer::onCanPlay:]", event);
    const {audio} = this.state;
    const readyState = audio ? audio.readyState : -1;
    console.log("[onCanPlay:]", readyState, audio.currentTime, audio.duration);
  } 
  onAudioPlay (event) {
    console.log("[KOKPlayer::onAudioPlay:]", event);
    const {audio} = this.state;
    const readyState = audio ? audio.readyState : -1;
    console.log("[onAudioPlay:]", readyState, audio.currentTime, audio.duration);
    onReadyCallback(audio);
  }
  onAudioPlaying (event) {
    console.log("[KOKPlayer::onAudioPlaying:]", event);
    const {audio} = this.state;
    const readyState = audio ? audio.readyState : -1;
    console.log("[onAudioPlaying:]", readyState, audio.currentTime, audio.duration);
  }
  onAudioPause (event) {
    const {audio} = this.state;
    if(audio.ended) {
      console.log("[onAudioPause ended:]");
      onEndedCallback(audio); // notify lyrics
      this.playNextSong();
      return;
    }
    const readyState = audio ? audio.readyState : -1;
    console.log("[onAudioPause:]", readyState, audio.currentTime, audio.duration);
    onPayPauseCallback(audio);
  }

  onAudioTimeUpdate (event) {
    const {audio} = this.state;
    onCurrentTimeChange(audio.currentTime);
  }

  renderAlbums () {
    const {albums} = this.props;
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

  renderAutoPlayNextButton () {
    const {autoPlayNext, autoRepeat} = this.props;
    const imgSource =  autoPlayNext ? cText.autoPlayNextImg : cText.noAutoPlayNextImg;
    return (
      <img
        id={sDivIDs.autoPlayNext}
        onClick={this.onToogleAutoPlayNext}
        src={imgSource}
      />
    );
  }

  renderAutoRepeatButton () {
    const {autoRepeat} = this.props;
    const imgSource =  autoRepeat ? cText.autoRepeatImg : cText.noAutoRepeatImg;
    return (
      <img
      id={sDivIDs.autoRepeat} 
      onClick={this.onToogleAutoRepeat}
      src={imgSource} />
    );
  }

  renderPlayList () {
    const {playList} = this.props;
 //   console.log("[KOKPlayer::renderPlayList:]", this.props);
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

  /*
  Note: the width and height set for canvas do not have unit, i.e. px.
  It's porpose is to define font aspect! Fonts will be screwed if these values are set as
  400px or 100%.
  */
  render() {
    const {autoRepeat, audioSource} = this.props;

    return (
          <div id="id-main-area" className="main-area">
            <div className="lyrics-area-wraper">
              <canvas id={sDivIDs.lyricsArea}  width="1400" height="600"> </canvas>
            </div>
            <div id="id-kok-player-wrapper" className="kok-player-wrapper">
              <div id="id-kok-audio" className="kok-audio">
                <audio
                  controls
                  autoPlay
                  loop={autoRepeat}
                  onTimeUpdate={this.onAudioTimeUpdate}
                  onCanPlay={this.onCanPlay}
                  onPlay={this.onAudioPlay}
                  onPlaying={this.onAudioPlaying}
                  onPause={this.onAudioPause}
                  src={audioSource} 
                  id={sDivIDs.audio} />
              </div>
              <div id='id-kok-buttun-next' className='kok-buttun'>
                {this.renderAutoPlayNextButton()}
              </div>
              <div id='id-kok-buttun-loop' className='kok-buttun'>
              {this.renderAutoRepeatButton()}
              </div>
              <div id='id-kok-drop-down-list-albums' className='kok-drop-down-list'>
                {this.renderAlbums()}
              </div>
              <div id='id-kok-drop-down-list-playlist' className='kok-drop-down-list'>
                {this.renderPlayList()}
              </div>
            </div>
          </div>
        );
  }
}
