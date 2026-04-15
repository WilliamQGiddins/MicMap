interface GeoPoint {
  latitue: number;
  longitude: number;
}

export interface KaraokeLocation {
  id: string;
  name: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  geoLocation?: GeoPoint;
  phoneNumber?: string;
  website?: string;
  karaokeSystem?: string;
  createdAt?: Date;
  updatedAt?: Date;
  // latitude: number;
  // longitude: number;
  // machineName: string;
  // machineModel: string;
  // hoursOfOperation?: string;
}
