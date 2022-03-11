import React from 'react';
import KOKPlayer from "./KOKPlayer";
import {exportLyrics} from "./KOKLyrics";

export default class KOKPlayerEdit extends KOKPlayer {
  constructor(props) {
    super(props);
  
      // runtime states
      this.state = { 
        outLRCText: ''
      }

      this.onEditBeginLine = this.onEditBeginLine.bind(this);
  }



  // ****************************//
}
