import React from 'react';
import { ExternalLink, MapPin } from 'lucide-react';
import { CAMPUS } from '../data/campusLocations';

const CampusMap = () => (
  <div className="eco-campus-map-card">
    <iframe
      title={`${CAMPUS.name} campus map`}
      src={CAMPUS.mapEmbedUrl}
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
    />
    <a href={CAMPUS.mapUrl} target="_blank" rel="noreferrer" className="eco-campus-map-link">
      <MapPin size={14} /> Open campus map <ExternalLink size={13} />
    </a>
  </div>
);

export default CampusMap;
