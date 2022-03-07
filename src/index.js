import React, { Component, PropTypes, createElement } from 'react';
import ReactDOM from 'react-dom';
import axios from 'axios';
import KOKPlayer from './container/KOKPlayer';

class App extends Component {
  constructor(props) {
    super(props);
    this.state = {
      albums: null,
      currentAlbum: null,
      playList: null,
      currentSong: 0,
      lrcSource: null, 
      audioSource: 'None'
    };
    this.onAlbumSelectionCallback = this.onAlbumSelectionCallback.bind(this);
    this.onSongSelectionCallback = this.onSongSelectionCallback.bind(this);
    this.onChangePlayMode = this.onChangePlayMode.bind(this);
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

  componentWillMount() {
    console.log('####App::componentWillMount');
    this.loadAlbums();
//    this.onAlbumSelectionCallback('alexFavorite');
  }

  componentWillUnmount() {
    if(this.serverRequest) {
      this.serverRequest.abort();
      this.serverRequest = null;
    }
  }

  onAlbumSelectionCallback(album) {
    console.log('####App::onAlbumSelectionCallback:', album);
    const self = this;
    const url = '/audio/' + album + '.json';
    console.log('[####App::onAlbumSelectionCallback]--req url', url);
     try {
      this.serverRequest = axios.get(url)
          .then(function(result) {
            console.log('[####App::onAlbumSelectionCallback]--got result.data', result.data);
            self.setState({currentAlbum: album});
            const playList = result.data.list;
            console.log('[####App::onAlbumSelectionCallback]--got playList', playList);
            self.setState({playList});
          }, function(error) {
              console.log('[####App::onAlbumSelectionCallback]--errror', error);
          });
    } finally {
//      console.log('[loadAlbums]--finally');
    };
    console.log('####App::onAlbumSelectionCallback end:', this.state);
  }

  onSongSelectionCallback(songId) {
    console.log('####App::onSongSelectionCallback:', songId);
    const lrcSource = '/audio/mp3/' + songId + '.lrc';
    const audioSource = '/audio/mp3/' + songId + '.mp3';
    this.setState({lrcSource, audioSource });
  }

  onChangePlayMode(autoPlay) {
    console.log('####App::onChangePlayMode', autoPlay);
    this.setState({autoPlay});
  }
  render() {
		console.log('####App::render', this.state);
    const {albums, currentAlbum, playList, currentSong, lrcSource, audioSource, autoPlay} = this.state;
    return (
      <div>
        <KOKPlayer 
          albums={albums}
          currentAlbum={currentAlbum}
          playList={playList}
          currentSong={currentSong}
          lrcSource={lrcSource}
          audioSource={audioSource}
          onSongSelectionCallback={this.onSongSelectionCallback}
          onAlbumSelectionCallback={this.onAlbumSelectionCallback}
          onChangePlayMode={this.onChangePlayMode}
        />
      </div>
    )
  }
}

ReactDOM.render(<App />, document.getElementById('app'))