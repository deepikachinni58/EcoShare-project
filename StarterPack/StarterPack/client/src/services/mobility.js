const coordinatesOrLocation = (coordinates, location) => (
  Array.isArray(coordinates) && coordinates.length === 2
    ? `${coordinates[0]},${coordinates[1]}`
    : location
);

export const getRideMapUrl = (ride) => {
  const origin = coordinatesOrLocation(ride.fromCoordinates, ride.from);
  const destination = coordinatesOrLocation(ride.toCoordinates, ride.to);
  return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}`;
};

export const getPlaceMapUrl = (location) => (
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(location)}`
);

export const toRideView = (ride) => {
  const name = ride.driver || 'Campus driver';

  return {
    ...ride,
    name,
    initials: name.split(/\s+/).map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
    color: 'blue',
    rating: 'New',
    reviews: 0,
    time: ride.time || ride.date || 'Time not provided',
    price: `₹${ride.price ?? 0}`,
    car: ride.vehicle || 'Vehicle details not provided',
    tag: ride.demo ? 'Sample route' : ride.status || 'Available',
    mapUrl: getRideMapUrl(ride),
  };
};

export const toBikeView = (bike) => ({
  ...bike,
  type: /electric/i.test(bike.type || '') ? 'Electric bike' : 'Standard bike',
  station: bike.location || 'Campus station',
  distance: 'Campus location',
  range: bike.type || 'Range not provided',
  price: `₹${bike.price ?? 0} / hr`,
  returnLocations: bike.returnLocations || CAMPUS_BIKE_STATIONS,
  mapUrl: getPlaceMapUrl(coordinatesOrLocation(bike.coordinates, bike.location || bike.name)),
  color: ['mint', 'cream', 'lavender'][Math.abs(Number(bike.id) || 0) % 3],
});
import { CAMPUS_BIKE_STATIONS } from '../data/campusLocations';

