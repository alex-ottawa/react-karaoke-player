import React, { Component } from 'react';
import axios from 'axios';
import KOKPlayer from './KOKPlayer';

export default class KOKApp extends Component {
  constructor(props) {
    super(props);
    this.state = {
      albums: null,
      currentAlbumIndex: null,
      playList: null,
      currentSongIndex: 0,
      lrcSource: null, 
      audioSource: 'None',
      autoPlayNext: true,
      autoRepeat: false,
      editMode: false
    };
    this.onAlbumSelectionCallback = this.onAlbumSelectionCallback.bind(this);
    this.onSongSelectionCallback = this.onSongSelectionCallback.bind(this);
    this.onPlayNextSongCallback = this.onPlayNextSongCallback.bind(this);
    this.onToogleAutoPlayNextCallback = this.onToogleAutoPlayNextCallback.bind(this);
    this.onToogleAutoRepeatCallback = this.onToogleAutoRepeatCallback.bind(this);
    this.onToogleEditModeCallback = this.onToogleEditModeCallback.bind(this);
  }

  loadAlbums() {
    console.log('####App::loadAlbums');
    const self = this;
    try {
      this.serverRequest = axios.get("/audio/index.json")
          .then(function(result) {
            const albums = result.data.albums;
            self.setState({albums});
//            console.log('####App::loadAlbums-state=', self.state);
          }, function(error) {
              console.log('[loadAlbums]--errror', error);
          });
    } finally {
//      console.log('[loadAlbums]--finally');
    };
  }

	componentDidMount() {
    console.log("[KOKApp::componentDidMount]");
    this.loadAlbums();
  }

  componentWillUnmount() {
    if(this.serverRequest) {
      this.serverRequest.abort();
      this.serverRequest = null;
    }
  }

  onAlbumSelectionCallback(nIndex) {
    console.log('####App::onAlbumSelectionCallback:', nIndex);
    const {albums} = this.state;
    const album = albums[nIndex].id;
    const self = this;
    const url = '/audio/' + album + '.json';
    console.log('[####App::onAlbumSelectionCallback]--req url', url);
     try {
      this.serverRequest = axios.get(url)
          .then(function(result) {
            console.log('[####App::onAlbumSelectionCallback]--got result.data', result.data);
            const playList = result.data.list;
            console.log('[####App::onAlbumSelectionCallback]--got playList', playList);
            self.setState({currentAlbumIndex: nIndex});
            self.setState({playList});
            self.onSongSelectionCallback(0);
            }, function(error) {
              console.log('[####App::onAlbumSelectionCallback]--errror', error);
          });
    } finally {
//      console.log('[loadAlbums]--finally');
    };
    console.log('####App::onAlbumSelectionCallback end:', this.state);
  }

  onSongSelectionCallback(nIndex) {
    console.log('####App::onSongSelectionCallback:', nIndex);
    const {playList} = this.state;
    const songId = playList[nIndex].id;
    const lrcSource = '/audio/mp3/' + songId + '.lrc';
    const audioSource = '/audio/mp3/' + songId + '.mp3';
    this.setState({currentSongIndex: nIndex});
    this.setState({lrcSource});
    this.setState({audioSource });
  }

  onPlayNextSongCallback() {
    console.log('####App::onPlayNextSongCallback');
    const {currentSongIndex, playList} = this.state;
    var id = currentSongIndex;
    if (id == playList.length) {
      id = 0;
    } else {
      id++;
    }
    this.onSongSelectionCallback(id);
  }

  onToogleAutoPlayNextCallback () {
    const autoPlayNext = this.state.autoPlayNext ? false : true;
    this.setState({autoPlayNext});
    if(autoPlayNext) {
      this.setState({autoRepeat: false});
    }
  } 
  onToogleAutoRepeatCallback () {
    const autoRepeat = this.state.autoRepeat ? false : true;
    this.setState({autoRepeat});
    if(autoRepeat) {
      this.setState({autoPlayNext: false});
    }
  }
  onToogleEditModeCallback () {
    const editMode = this.state.editMode ? false : true;
    this.setState({editMode});
    if (editMode) {
      // disable auto next and auto repeat
      this.setState({autoPlayNext: false});
      this.setState({autoRepeat: false});
    }
  }

  render() {
		console.log('####App::render');
    const {albums, currentAlbumIndex, playList, currentSongIndex, lrcSource, audioSource, autoPlayNext, autoRepeat, editMode} = this.state;
    return (
      <div>
        <KOKPlayer 
          albums={albums}
          currentAlbumIndex={currentAlbumIndex}
          playList={playList}
          currentSongIndex={currentSongIndex}
          lrcSource={lrcSource}
          audioSource={audioSource}
          autoPlayNext={autoPlayNext}
          autoRepeat={autoRepeat}
          editMode={editMode}
          onSongSelectionCallback={this.onSongSelectionCallback}
          onAlbumSelectionCallback={this.onAlbumSelectionCallback}
          onPlayNextSongCallback={this.onPlayNextSongCallback}
          onToogleAutoPlayNextCallback={this.onToogleAutoPlayNextCallback}
          onToogleAutoRepeatCallback={this.onToogleAutoRepeatCallback}
          onToogleEditModeCallback={this.onToogleEditModeCallback}
        />
      </div>
    );
  }
}
