// ============================================
// WANDERLUST – Enhanced Mapbox Map
// ============================================

// Default fallback coordinates (India center)
const defaultCenter = [78.9629, 20.5937];

// Validate coordinates
function isValidCoordinates(coords) {
  return (
    Array.isArray(coords) &&
    coords.length === 2 &&
    typeof coords[0] === "number" &&
    typeof coords[1] === "number" &&
    !isNaN(coords[0]) &&
    !isNaN(coords[1]) &&
    coords[0] !== 0 &&
    coords[1] !== 0
  );
}

const mapDataEl = document.getElementById('listing-data');
const mapToken = mapDataEl ? mapDataEl.dataset.mapToken : "";
let coordinates = [];
try {
  coordinates = JSON.parse(mapDataEl ? mapDataEl.dataset.coordinates : "[]");
} catch(e) {}
const listingTitle = mapDataEl ? mapDataEl.dataset.title : "Location";
const listingLocation = mapDataEl ? mapDataEl.dataset.location : "";

mapboxgl.accessToken = mapToken;

if (isValidCoordinates(coordinates)) {
  initializeMap(coordinates, true);
} else if (listingLocation) {
  // Fetch coordinates dynamically via Mapbox Geocoding API if missing
  fetch(`https://api.mapbox.com/geocoding/v5/mapbox.places/${encodeURIComponent(listingLocation)}.json?access_token=${mapToken}&limit=1`)
    .then(res => res.json())
    .then(data => {
      if (data.features && data.features.length > 0) {
        coordinates = data.features[0].geometry.coordinates;
        initializeMap(coordinates, true);
      } else {
        initializeMap(defaultCenter, false);
      }
    })
    .catch(err => {
      console.error("Geocoding error:", err);
      initializeMap(defaultCenter, false);
    });
} else {
  initializeMap(defaultCenter, false);
}

function initializeMap(center, addMarker = true) {
  const map = new mapboxgl.Map({
    container: "map",
    style: "mapbox://styles/mapbox/streets-v12",
    center: center,
    zoom: addMarker ? 12 : 4,
  });

  // Navigation controls
  map.addControl(new mapboxgl.NavigationControl(), "top-right");

  if (addMarker) {
    // Custom marker element
    const markerEl = document.createElement("div");
    markerEl.style.cssText = [
      "width: 40px",
      "height: 40px",
      "border-radius: 50% 50% 50% 0",
      "background: linear-gradient(135deg, #FF385C, #E31C5F)",
      "transform: rotate(-45deg)",
      "display: flex",
      "align-items: center",
      "justify-content: center",
      "box-shadow: 0 4px 15px rgba(255, 56, 92, 0.4)",
      "cursor: pointer",
      "transition: transform 0.3s ease",
    ].join(";");

    const iconInner = document.createElement("i");
    iconInner.className = "fa-solid fa-location-dot";
    iconInner.style.cssText = "color: white; font-size: 18px; transform: rotate(45deg);";
    markerEl.appendChild(iconInner);

    // Popup
    const popupTitle = typeof listingTitle !== "undefined" ? listingTitle : "Location";
    const popup = new mapboxgl.Popup({
      offset: 30,
      closeButton: false,
      maxWidth: "250px",
    }).setHTML(
      '<div style="font-family:Outfit,sans-serif;padding:4px 0;">' +
        '<strong style="font-size:0.95rem;">' + popupTitle + "</strong>" +
        '<p style="margin:4px 0 0;font-size:0.8rem;color:#737373;">Exact location provided after booking</p>' +
        "</div>"
    );

    // Add marker
    new mapboxgl.Marker({ element: markerEl })
      .setLngLat(center)
      .setPopup(popup)
      .addTo(map);

    // Hover effect
    markerEl.addEventListener("mouseenter", function () {
      markerEl.style.transform = "rotate(-45deg) scale(1.2)";
    });
    markerEl.addEventListener("mouseleave", function () {
      markerEl.style.transform = "rotate(-45deg) scale(1)";
    });
  }
}