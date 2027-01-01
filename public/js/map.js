mapboxgl.accessToken = mapToken;

const map = new mapboxgl.Map({
    container: 'map',
    style: 'mapbox://styles/mapbox/standard',
    center: listing.geometry.coordinates,
    zoom: 10,
});

console.log("Coordinates:", listing.geometry.coordinates);

const marker1 = new mapboxgl.Marker({ color: "red" })
    .setLngLat(listing.geometry.coordinates)
    .setPopup(new mapboxgl.Popup({offset: 25})
    .setHTML(`<h5>${listing.title}</h5> <p>Exact location will beprovided after booking</p>`))
    .addTo(map);
