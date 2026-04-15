export interface Song {
  id: number;
  title: string;
  artist: string;
  language: string;
  genre: string;
  publishDate?: Date;
  songLength?: string;
  createdAt?: Date;
  updatedAt?: Date;
}
