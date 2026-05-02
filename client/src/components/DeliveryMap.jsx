import { useState, useEffect } from 'react';
import { GoogleMap, LoadScript, Marker, Polyline } from '@react-google-maps/api';

const DeliveryMap = ({ tracking }) => {
  const [map, setMap] = useState(null);

  // If no tracking data, return null
  if (!tracking || !tracking.shopLocation || !tracking.customerLocation) {
    return <div className="map-fallback glass">Map data not available</div>;
  }

  const shopCoords = { 
    lat: tracking.shopLocation.coordinates[1], 
    lng: tracking.shopLocation.coordinates[0] 
  };
  const custCoords = { 
    lat: tracking.customerLocation.coordinates[1], 
    lng: tracking.customerLocation.coordinates[0] 
  };
  const currentCoords = tracking.currentLocation ? {
    lat: tracking.currentLocation.coordinates[1],
    lng: tracking.currentLocation.coordinates[0]
  } : shopCoords;

  const center = currentCoords;

  const containerStyle = {
    width: '100%',
    height: '300px',
    borderRadius: '16px'
  };

  const polylineOptions = {
    strokeColor: '#6c5ce7',
    strokeOpacity: 0.8,
    strokeWeight: 4,
  };

  const path = [shopCoords, custCoords];

  return (
    <div className="delivery-map-container">
      <LoadScript googleMapsApiKey={import.meta.env.VITE_GOOGLE_MAPS_API_KEY || ''}>
        <GoogleMap
          mapContainerStyle={containerStyle}
          center={center}
          zoom={14}
          onLoad={map => setMap(map)}
          options={{
            disableDefaultUI: true,
            zoomControl: true,
            styles: [
              { elementType: "geometry", stylers: [{ color: "#242f3e" }] },
              { elementType: "labels.text.stroke", stylers: [{ color: "#242f3e" }] },
              { elementType: "labels.text.fill", stylers: [{ color: "#746855" }] },
              {
                featureType: "road",
                elementType: "geometry",
                stylers: [{ color: "#38414e" }]
              },
              {
                featureType: "road",
                elementType: "geometry.stroke",
                stylers: [{ color: "#212a37" }]
              },
              {
                featureType: "water",
                elementType: "geometry",
                stylers: [{ color: "#17263c" }]
              }
            ]
          }}
        >
          {/* Shop Marker */}
          <Marker 
            position={shopCoords} 
            label={{ text: '🏪', fontSize: '20px' }}
          />
          
          {/* Customer Marker */}
          <Marker 
            position={custCoords} 
            label={{ text: '🏠', fontSize: '20px' }}
          />

          {/* Rider Marker (Current Location) */}
          <Marker 
            position={currentCoords} 
            label={{ text: '🛵', fontSize: '24px' }}
            zIndex={100}
          />

          {/* Route Line */}
          <Polyline path={path} options={polylineOptions} />
        </GoogleMap>
      </LoadScript>
    </div>
  );
};

export default DeliveryMap;
