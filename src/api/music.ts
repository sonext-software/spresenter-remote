// Lyrics/section types (presentation building and theme resolution now happen
// on the server — endpoints /outputs/:o/layers/:l/music and
// /outputs/:o/music-thumbnail).

export interface ChordPosition {
  position: number;
  chord: string;
}
export interface CommentPosition {
  position: number;
  comment: string;
}
export interface LyricSection {
  type?: string;
  text: string;
  chords?: ChordPosition[];
  comments?: CommentPosition[];
  group?: string;
}
export interface MusicGroup {
  id: string;
  name: string;
  color?: string;
}
export interface Lyrics {
  name?: string;
  artist?: string[];
  lyrics: string[];
  sections: LyricSection[];
  groups: MusicGroup[];
}
