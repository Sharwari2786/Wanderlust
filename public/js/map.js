mapboxgl.accessToken = mapToken;

const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/standard',
    center: coordinates,
    zoom: 10,
});

console.log("Coordinates:", coordinates);

const marker1 = new mapboxgl.Marker({ color: "red" })
    .setLngLat(coordinates)
    .addTo(map);
