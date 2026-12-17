import React from 'react';
import { CAMPUS_LOCATION_LIST_ID, CAMPUS_LOCATION_OPTIONS } from '../data/campusLocations';

const CampusLocationOptions = () => (
  <datalist id={CAMPUS_LOCATION_LIST_ID}>
    {CAMPUS_LOCATION_OPTIONS.map((location) => <option key={location} value={location} />)}
  </datalist>
);

export default CampusLocationOptions;
