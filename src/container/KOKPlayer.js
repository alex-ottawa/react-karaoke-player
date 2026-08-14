import React, { Component } from 'react';
// import styles from "../styles/KOKPlayer.css";
import { 
  initCanvas,
  onReadyCallback, 
  onEndedCallback, 
  onPayPauseCallback, 
  onCurrentTimeChange, 
  exportLyrics, 
  onResetCurrentStartTime,
  onResetCurrentEndTime,
  onInsertDotLine
} from "./KOKLyrics";
import {
  booleanToInt, 
  intToBoolean, 
  makeResourcePath} from "./KOKUtils";

const cText = {
  autoPlayNextImg: '/img/auto-play-next.gif',
  noAutoPlayNextImg: '/img/no-auto-play-next.gif',
  autoRepeatImg: '/img/loop.gif',
  noAutoRepeatImg: '/img/no-loop.gif',
  editModeImg: '/img/edit-mode.gif',
  noEditModeImg: '/img/no-edit-mode.gif',
  /* editing support */
  editExportImg: '/img/edit-export.gif',
  editBeginLineImg: '/img/edit-begin-line.gif',
  editEndLineImg: '/img/edit-end-line.gif',
  editInsertDotLineImg: '/img/edit-insert-dot-line.gif',
  /* additional controls */
  prevSongImg: '/img/prev-song.gif',
  nextSongImg: '/img/next-song.gif',
  rateUpImg: '/img/rate-up.gif',
  rateDownImg: '/img/rate-down.gif'
}

// DOM object ids
const sDivIDs = {
  audio: "idAudio",
  lyricsArea: "idLyricsArea",
  playList: "idPlayList",
  albums: "idAlbums",
  autoPlayNext: "idAutoPlayNext",
  autoRepeat: "idAutoRepeat",
  editMode: "idEditMode",
  /* editing support */
  editExport: "idEditExport",
  editBeginLine: "idEditBeginLine",
  editEndLine: "idEditEndLine",
  editInsertDotLine: "idEditInsertDotLine",
  editExportLRC: "idEditExportLRC"
}

export default class KOKPlayer extends Component {
  constructor(props) {
    super(props);
  
      // runtime states
      this.state = { 
          audio: undefined,
          playbackRate: 1,
          isPlaying: false
      }

      this.onAlbumSelectionChange = this.onAlbumSelectionChange.bind(this);
      this.onSongSelectionChange = this.onSongSelectionChange.bind(this);
      this.onLoadStart = this.onLoadStart.bind(this);
      this.onAudioTimeUpdate = this.onAudioTimeUpdate.bind(this);
      this.onCanPlay = this.onCanPlay.bind(this);
      this.onAudioPlay = this.onAudioPlay.bind(this);
      this.onAudioPlaying = this.onAudioPlaying.bind(this);
      this.onAudioPause = this.onAudioPause.bind(this);
      this.onToogleAutoPlayNext = this.onToogleAutoPlayNext.bind(this);
      this.onToogleAutoRepeat = this.onToogleAutoRepeat.bind(this);
      this.onToogleEditMode = this.onToogleEditMode.bind(this);

        /* editing support */
      this.onEditBeginLine = this.onEditBeginLine.bind(this);
      this.onEditEndLine = this.onEditEndLine.bind(this);
      this.onEditInsertDotLine = this.onEditInsertDotLine.bind(this);
      this.onExport = this.onExport.bind(this);

      /* additional controls */
      this.onPrevSong = this.onPrevSong.bind(this);
      this.onNextSong = this.onNextSong.bind(this);
      this.onRateUp = this.onRateUp.bind(this);
      this.onRateDown = this.onRateDown.bind(this);

      // play/pause via mouse click
      this.onCanvasClick = this.onCanvasClick.bind(this);
    }

	/*shouldComponentUpdate(nextProps) {
//    console.log("[KOKPlayer::shouldComponentUpdate(nextProps)]", nextProps, this.state);
    if (nextProps == this.props) {
        console.log("[KOKPlayer::shouldComponentUpdate] no change");
        return false;
		}
    console.log("[KOKPlayer::shouldComponentUpdate] changed");
    if(nextProps.lrcSource !== this.props.lrcSource) {
      // load lyrics
//      var divLyricsArea = document.getElementById(sDivIDs.lyricsArea);
//      loadLRCFile(nextProps.lrcSource, divLyricsArea, this.postLoadLRCFile);
    }
		return true;
	}*/

	componentDidMount() {
    const {audio} = this.state;
    if(!audio) {
      this.state.audio = document.getElementById(sDivIDs.audio);
      console.log("[KOKPlayer::componentDidMount]", this.state.audio);
    }
    var divLyricsArea = document.getElementById(sDivIDs.lyricsArea);
    initCanvas(divLyricsArea);
  }

  doApplyPlaybackRate(rate) {
    const {audio} = this.state;
    if(!audio) {
      this.state.audio = document.getElementById(sDivIDs.audio);
    }
    audio.playbackRate = rate;
}

  doPlaySong(nIndex) {
    const {playList, onSongSelectionCallback} = this.props;
    if(playList) {
      if(onSongSelectionCallback) {
        onSongSelectionCallback(nIndex);
      }
    }
  }
  doPlayNextSong () {
    const {autoPlayNext, currentSongIndex} = this.props;
    console.log("[KOKPlayer::doPlayNextSong]-1:", autoPlayNext, currentSongIndex);
    if(!autoPlayNext) {
      return;
    }

    try {
      const el = document.getElementById(sDivIDs.playList);
      if(el && el.options) {
        let nIndex = currentSongIndex + 2; // next song id + list box first non song entry
        if(nIndex >= el.options.length) {
          nIndex = 1;
        }
        el.selectedIndex = nIndex;
        el.value = el.options[nIndex].value;
        console.log("[KOKPlayer::doPlayNextSong]-2: new index", nIndex, el);
        this.doPlaySong(nIndex - 1);
      } else {
        console.log("[KOKPlayer::doPlayNextSong]-3 no el.options");
      }
    } catch (e) {
      console.log("[KOKPlayer::doPlayNextSong]-4 exception", e);
    };
  }

  /*****************************
  event handling section 
  *****************************/
  onCanvasClick () {
    const {audio, isPlaying} = this.state;
//    console.log("[KOKPlayer::onCanvasClick", audio);
    if(!isPlaying) {
      return;
    }
    if(audio.paused) {
      audio.play();
    } else {
      audio.pause();  
    }
  }

  onRateUp () {
    const {audio, playbackRate} = this.state;
    const newRate = playbackRate + 0.125;
    this.doApplyPlaybackRate(newRate);
    this.setState({playbackRate: newRate});
  }

  onRateDown () {
    const {audio, playbackRate} = this.state;
    if(playbackRate > 0.5) {
      const newRate = playbackRate - 0.125;
      this.doApplyPlaybackRate(newRate);
      this.setState({playbackRate: newRate});
      }
  }
  onPrevSong () {
    console.log("[KOKPlayer::onPrevSong]");
    const {currentSongIndex, playList} = this.props;
    if(playList) {
      if(currentSongIndex > 0) {
        this.doPlaySong(currentSongIndex - 1);
      } else {
        this.doPlaySong(playList.length - 1);
      }
    } 
  }
  onNextSong () {
    console.log("[KOKPlayer::onNextSong]");
    const {currentSongIndex, playList} = this.props;
    if(playList) {
      if(currentSongIndex < playList.length - 1) {
        this.doPlaySong(currentSongIndex + 1);
      } else {
        this.doPlaySong(0);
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
      const {onAlbumSelectionCallback} = this.props;
      if(onAlbumSelectionCallback) {
        onAlbumSelectionCallback(index);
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

  onToogleEditMode () {
    console.log("[KOKPlayer::onToogleEditMode] ");
    const {onToogleEditModeCallback, editMode} = this.props;

    if(onToogleEditModeCallback) {
      onToogleEditModeCallback();
    }
  }

  /* editing support */
  onEditBeginLine () {
    console.log("[KOKPlayer::onEditBeginLine]");
    onResetCurrentStartTime();
  }
  onEditEndLine () {
    console.log("[KOKPlayer::onEditEndLine]");
    onResetCurrentEndTime();
  }
  onEditInsertDotLine () {
    console.log("[KOKPlayer::onEditInsertDotLine]");
    if(onInsertDotLine()) {
      this.onExport ();
      console.log('[KOKPlayer::onEditInsertDotLine] -- inserted! See lyrics text field for details.');
    }
  }

  onExport () {
    const str = exportLyrics();
    const textArea = document.getElementById(sDivIDs.editExportLRC);
    if (textArea) {
      textArea.value = str;
    } else {
      alert(str);
    }
  }


  /*****************************
  audio event handling section 
  *****************************/
 
  /* Audio play sequences (normal):
      loading => loadstart => onAudioTimeUpdate => onCanPlay => onPlay => onPlaying => onTimeUpdate(n) => onPause => onPlay => onPlaying => onTimeUpdate(n)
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

  onLoadStart (event) {
  //  const audio = event.target;
  //  console.log("[KOKPlayer::onLoadStart]", audio.readyState, audio.currentTime, audio.duration);
  } 
      
  onCanPlay (event) {
//    const audio = event.target;
//    console.log("[KOKPlayer::onCanPlay]", audio.readyState, audio.currentTime, audio.duration);
  }

  onAudioPlay (event) {
    const audio = event.target;
    const {playbackRate} = this.state;
    console.log("[KOKPlayer::onAudioPlay]", audio.readyState, audio.currentTime, audio.duration);
    this.doApplyPlaybackRate(playbackRate);
    onReadyCallback(audio);
    this.state.isPlaying = true;
  }
  onAudioPlaying (event) {
//    const audio = event.target;
//    console.log("[KOKPlayer::onAudioPlaying]", audio.readyState, audio.currentTime, audio.duration);
  }
  onAudioPause (event) {
    const audio = event.target;
    if(audio.ended) {
      console.log("[onAudioPause ended:]");
      onEndedCallback(audio); // notify lyrics
      this.state.isPlaying = false;
      this.doPlayNextSong();
      return;
    }
    console.log("[onAudioPause:]", audio.readyState, audio.currentTime, audio.duration);
    onPayPauseCallback(audio);
  }

  onAudioTimeUpdate (event) {
    const audio = event.target;
//    console.log("[onAudioTimeUpdate:]", audio);
    if(audio) {
      onCurrentTimeChange(audio.currentTime);
    }
  }

  /*****************************
  rendering section 
  *****************************/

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
            onChange={this.onAlbumSelectionChange}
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

  renderEditModeButton () {
    const {editMode} = this.props;
    const imgSource =  editMode ? cText.editModeImg : cText.noEditModeImg;
    return (
      <img
      id={sDivIDs.editMode} 
      onClick={this.onToogleEditMode}
      src={imgSource} />
    );
  }

  renderPlayList () {
    const {playList, currentSongIndex} = this.props;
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

    const value = playList[currentSongIndex].desc;
    return (
          <select 
            name={sDivIDs.playList} 
            id={sDivIDs.playList} 
            selectedindex={currentSongIndex + 1}
            value={value}
            onChange={this.onSongSelectionChange}
          >{playListLines}</select>
    );
  }

  /* editing support */
  renderEditControlsArea () {
    const {editMode} = this.props;

    if (editMode) {
      return (
        <div id="id-kok-edit-control-area" className="kok-horiz-control-group">
          <div id='id-kok-buttun-edit-begin-line' className='kok-buttun'>
            <img id={sDivIDs.editBeginLine} onClick={this.onEditBeginLine} src={cText.editBeginLineImg} />
          </div>
          <div id='id-kok-buttun-edit-end-line' className='kok-buttun'>
            <img id={sDivIDs.editEndLine} onClick={this.onEditEndLine} src={cText.editEndLineImg} />
          </div>
          <div id='id-kok-buttun-edit-insert-dot-line' className='kok-buttun'>
            <img id={sDivIDs.editInsertDotLine} onClick={this.onEditInsertDotLine} src={cText.editInsertDotLineImg} />
          </div>
          <div id='id-kok-buttun-edit-next-line' className='kok-buttun'>
            <img id={sDivIDs.editExport} onClick={this.onExport} src={cText.editExportImg} />
          </div>
        </div>
      ); 
    } else {
      return (<div />);      
    }
  }
  renderExportLRCTextArea () {
    const {editMode} = this.props;
    if(editMode) {
      return (
        <div>
          <textarea id={sDivIDs.editExportLRC} />
        </div>
      )
    } else {
      return (<div />);     
    }
  } 

  renderAudioControl () {
    const {autoRepeat, audioSource} = this.props;
    if (!audioSource) {
      return ( 
        <audio
          controls
          autoPlay
          loop={autoRepeat}
          onLoadStart={this.onLoadStart}
          onTimeUpdate={this.onAudioTimeUpdate}
          onCanPlay={this.onCanPlay}
          onPlay={this.onAudioPlay}
          onPlaying={this.onAudioPlaying}
          onPause={this.onAudioPause}
          id={sDivIDs.audio} />
      );
    }
    return ( 
      <audio
        controls
        autoPlay
        loop={autoRepeat}
        onLoadStart={this.onLoadStart}
        onTimeUpdate={this.onAudioTimeUpdate}
        onCanPlay={this.onCanPlay}
        onPlay={this.onAudioPlay}
        onPlaying={this.onAudioPlaying}
        onPause={this.onAudioPause}
        src={audioSource} 
        id={sDivIDs.audio} />
    );
  }

  renderPlayBackRateArea () {
    const { playbackRate} = this.state;
    return (
      <div className='kok-combi-control-area'>
        <div>
          <img onClick={this.onRateUp} src={cText.rateUpImg} />
        </div>
        <div>
          <p className='kok-p-text'>{playbackRate.toString()}</p>
        </div>
        <div>
          <img onClick={this.onRateDown} src={cText.rateDownImg} />
        </div>
      </div>
    );
  }

  renderAudioControlArea () {
    return (
      <div className='kok-horiz-control-group'>
        <div id='id-kok-buttun-prev-song' className='kok-small-buttun'>
        <img onClick={this.onPrevSong} src={cText.prevSongImg} />
      </div>
      <div id="id-kok-audio" className="kok-audio">
        {this.renderAudioControl()}
      </div>
      <div id='id-kok-buttun-next-song' className='kok-small-buttun'>
        <img onClick={this.onNextSong} src={cText.nextSongImg} />
      </div>
    </div>
    );
  }

  renderDropListArea () {
    return (
      <div className='kok-horiz-control-group'>
        <div id='id-kok-drop-down-list-albums' className='kok-drop-down-list'>
          {this.renderAlbums()}
        </div>
        <div id='id-kok-drop-down-list-playlist' className='kok-drop-down-list'>
          {this.renderPlayList()}
        </div>
      </div>
    );
  }
  renderControlButtonArea()  {
    return (
      <div className='kok-horiz-control-group'>
        <div id='id-kok-buttun-next' className='kok-buttun'>
        {this.renderAutoPlayNextButton()}
        </div>
        <div id='id-kok-buttun-loop' className='kok-buttun'>
          {this.renderAutoRepeatButton()}
        </div>
        <div id='id-kok-buttun-edit-mode' className='kok-buttun'>
          {this.renderEditModeButton()}
        </div>
      </div>
    );
  }

  /*
  Note: the width and height set for canvas do not have unit, i.e. px.
  It's porpose is to define font aspect! Fonts will be screwed if these values are set as
  400px or 100%.
  */
  render() {
//    console.log("[KOKPlayer::render:]", this.props);
    const {lyricsError} = this.props;

    return (
          <div id="id-main-area" className="main-area">
            <div className="lyrics-area-wraper">
              <canvas id={sDivIDs.lyricsArea}  width="1400" height="600" onClick={this.onCanvasClick} > </canvas>
            </div>
            <div id="id-kok-player-wrapper" className="kok-player-wrapper">
              {this.renderAudioControlArea()}
              {this.renderPlayBackRateArea()}
              {this.renderDropListArea()}
              {this.renderControlButtonArea()}
              {this.renderEditControlsArea()}
            </div>
            <div><pre>{lyricsError}</pre></div>
            {this.renderExportLRCTextArea()}
          </div>
        );
  }
}

/*
############################################################
####  example code to add keyboard event handler ###########
############################################################

import React, { useEffect, useState } from "react";
import "./styles.css";

export default function App() {
  const [show, setShow] = useState(false);
  return (
    <div className="App">
      <button onClick={() => setShow(!show)}>Open</button>
      <Component show={show} />
    </div>
  );
}

const Component = ({ show }) => {
  useEffect(() => {
    const handler = (e) => {
      if (e.isComposing || e.keyCode === 27) {
        console.log("do something");
      }
    };

    window.addEventListener("keydown", handler, false);
    return () => window.removeEventListener("keydown", handler, false);
  }, []);

  return (
    <>
      {show ? (
        <div>
          <h1>Hello CodeSandbox</h1>
          <h2>Start editing to see some magic happen!</h2>
        </div>
      ) : null}
    </>
  );
};


############################################################
####  example code to add keyboard event handler ###########
############################################################
var Title = React.createClass({
    handleTest: function(e) {
      if (e.charCode == 13) {
        alert('Enter... (KeyPress, use charCode)');
      }
      if (e.keyCode == 13) {
        alert('Enter... (KeyDown, use keyCode)');
      }
    },
    render: function() {
      return(
        <div>
          <textarea onKeyPress={this.handleTest} />
        </div>
      );
    }
  });
*/