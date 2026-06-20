import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useIncidentStore } from '../context/store.js';
import { incidentService } from '../services/api.js';
import { Button } from '../components/common.jsx';
import { toast } from 'react-toastify';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const ReportIncidentPage = () => {
  const navigate = useNavigate();
  const mapContainer = useRef(null);
  const mapInstance = useRef(null);
  const markerRef = useRef(null);
  const [isLoading, setIsLoading] = useState(false);
  const [location, setLocation] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearching, setIsSearching] = useState(false);
  const [isFetchingAddress, setIsFetchingAddress] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'other',
    customType: '',
    severity: 'medium',
    location: {
      coordinates: [0, 0],
      address: '',
    },
    media: [],
  });

  // Create modern location marker
  const createLocationMarker = () => {
    return L.divIcon({
      className: 'custom-marker',
      html: `
        <div class="marker-container">
          <div class="marker-pin" style="background: linear-gradient(135deg, #3b82f6 0%, #1d4ed8 100%); box-shadow: 0 4px 15px rgba(59, 130, 246, 0.5);">
            <span class="marker-icon">📍</span>
          </div>
          <div class="marker-pulse" style="background: #3b82f6;"></div>
        </div>
      `,
      iconSize: [40, 50],
      iconAnchor: [20, 50],
      popupAnchor: [0, -50],
    });
  };

  useEffect(() => {
    // Get user location and initialize map
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((position) => {
        const { longitude, latitude } = {
          longitude: position.coords.longitude,
          latitude: position.coords.latitude,
        };
        setLocation({ longitude, latitude });
        setFormData((prev) => ({
          ...prev,
          location: {
            ...prev.location,
            coordinates: [longitude, latitude],
          },
        }));

        // Initialize map after getting location
        if (mapContainer.current && !mapInstance.current) {
          const map = L.map(mapContainer.current).setView([latitude, longitude], 13);
          L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors',
          }).addTo(map);

          mapInstance.current = map;

          // Add initial marker
          markerRef.current = L.marker([latitude, longitude], {
            draggable: false,
            icon: createLocationMarker(),
          }).addTo(map).bindPopup('<div class="p-2 text-center"><span class="text-xl">📍</span><div class="font-bold">Your Incident Location</div><div class="text-xs text-gray-500">Click map to adjust</div></div>');

          // Handle map clicks
          map.on('click', async (e) => {
            const { lat, lng } = e.latlng;
            setFormData((prev) => ({
              ...prev,
              location: {
                ...prev.location,
                coordinates: [lng, lat],
              },
            }));
            setLocation({ latitude: lat, longitude: lng });

            // Update marker position
            if (markerRef.current) {
              map.removeLayer(markerRef.current);
            }
            markerRef.current = L.marker([lat, lng], {
              draggable: false,
              icon: createLocationMarker(),
            }).addTo(map).bindPopup('<div class="p-2 text-center"><span class="text-xl animate-pulse">🔍</span><div class="text-sm text-gray-600">Fetching address...</div></div>').openPopup();

            // Fetch address using reverse geocoding
            await fetchAddressFromCoordinates(lat, lng);
          });
        }
      });
    }

    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  // Reverse geocoding - Get address from coordinates
  const fetchAddressFromCoordinates = async (lat, lng) => {
    setIsFetchingAddress(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=18&addressdetails=1`
      );
      const data = await response.json();

      if (data && data.display_name) {
        setFormData((prev) => ({
          ...prev,
          location: {
            coordinates: [lng, lat],
            address: data.display_name,
          },
        }));

        // Update marker popup with address
        if (markerRef.current) {
          markerRef.current.bindPopup(`📍 ${data.display_name}`).openPopup();
        }

        toast.success('Address fetched successfully!');
      } else {
        toast.warning('Could not fetch address for this location');
      }
    } catch (error) {
      console.error('Reverse geocoding error:', error);
      toast.error('Failed to fetch address. You can enter it manually.');
    } finally {
      setIsFetchingAddress(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.startsWith('location.')) {
      const key = name.replace('location.', '');
      setFormData((prev) => ({
        ...prev,
        location: { ...prev.location, [key]: value },
      }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  // Search location using Nominatim (OpenStreetMap geocoding)
  const handleLocationSearch = async (e) => {
    e.preventDefault();
    if (!searchQuery.trim()) {
      toast.warning('Please enter a location to search');
      return;
    }

    setIsSearching(true);
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&limit=1`
      );
      const data = await response.json();

      if (data && data.length > 0) {
        const result = data[0];
        const lat = parseFloat(result.lat);
        const lng = parseFloat(result.lon);

        // Update form data
        setFormData((prev) => ({
          ...prev,
          location: {
            coordinates: [lng, lat],
            address: result.display_name,
          },
        }));
        setLocation({ latitude: lat, longitude: lng });

        // Update map view and marker
        if (mapInstance.current) {
          mapInstance.current.setView([lat, lng], 15);

          if (markerRef.current) {
            mapInstance.current.removeLayer(markerRef.current);
          }
          markerRef.current = L.marker([lat, lng], { draggable: false, icon: createLocationMarker() })
            .addTo(mapInstance.current)
            .bindPopup(`<div class="p-2 text-center"><span class="text-xl">📍</span><div class="font-bold text-sm">Selected Location</div><div class="text-xs text-gray-500 mt-1 max-w-48 truncate">${result.display_name}</div></div>`)
            .openPopup();
        }

        toast.success('Location found!');
      } else {
        toast.error('Location not found. Try a different search term.');
      }
    } catch (error) {
      console.error('Geocoding error:', error);
      toast.error('Failed to search location. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  const handleMediaUpload = (e) => {
    const files = Array.from(e.target.files);
    setSelectedFiles(files);

    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = () => {
        setFormData((prev) => ({
          ...prev,
          media: [
            ...prev.media,
            {
              url: reader.result,
              type: file.type.startsWith('image') ? 'image' : 'video',
            },
          ],
        }));
      };
      reader.readAsDataURL(file);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Validate custom type if "other" is selected
    if (formData.type === 'other' && !formData.customType.trim()) {
      toast.error('Please enter a custom incident type');
      return;
    }

    setIsLoading(true);

    try {
      const response = await incidentService.createIncident(formData);
      toast.success('Incident reported successfully!');
      navigate('/dashboard');
    } catch (error) {
      toast.error(error.message || 'Failed to report incident');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-8">Report an Incident</h1>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-8 space-y-6">
        <div>
          <label className="label">Incident Title *</label>
          <input
            type="text"
            name="title"
            className="input"
            placeholder="Brief description of the incident"
            value={formData.title}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label className="label">Description *</label>
          <textarea
            name="description"
            className="input min-h-[100px]"
            placeholder="Detailed description of what happened"
            value={formData.description}
            onChange={handleChange}
            required
          ></textarea>
        </div>

        <div>
          <label className="label">Select Incident Location on Map *</label>
          
          {/* Location Search */}
          <div className="mb-4 flex gap-2">
            <input
              type="text"
              placeholder="Search for a location (e.g., Times Square, New York)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input flex-1"
            />
            <Button
              type="button"
              onClick={handleLocationSearch}
              loading={isSearching}
              variant="primary"
            >
              {isSearching ? 'Searching...' : 'Search'}
            </Button>
          </div>

          <div
            ref={mapContainer}
            className="w-full h-64 rounded-lg border border-gray-300 overflow-hidden"
          ></div>
          {location && (
            <p className="text-sm text-gray-600 mt-2">
              📍 Selected location: {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
              {isFetchingAddress && <span className="ml-2 text-blue-600 animate-pulse">Fetching address...</span>}
            </p>
          )}
          <p className="text-xs text-gray-500 mt-1">
            💡 Click anywhere on the map to select incident location. Address will be auto-fetched.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="label">Incident Type *</label>
            <select
              name="type"
              className="input"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="flood">Flood</option>
              <option value="fire">Fire</option>
              <option value="accident">Accident</option>
              <option value="earthquake">Earthquake</option>
              <option value="hazard">Hazard</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className="label">Severity *</label>
            <select
              name="severity"
              className="input"
              value={formData.severity}
              onChange={handleChange}
              required
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>

        {/* Custom Incident Type (shown when type is "other") */}
        {formData.type === 'other' && (
          <div>
            <label className="label">Enter Custom Incident Type *</label>
            <input
              type="text"
              name="customType"
              className="input"
              placeholder="e.g., Power Outage, Water Leak, etc."
              value={formData.customType}
              onChange={handleChange}
              required
            />
            <p className="text-xs text-gray-500 mt-1">
              Please specify the type of incident since you selected "Other"
            </p>
          </div>
        )}

        <div>
          <label className="label">
            Location Address {isFetchingAddress && <span className="text-blue-600 text-sm">⏳ Fetching...</span>}
          </label>
          <input
            type="text"
            name="location.address"
            className="input"
            placeholder="Click on map to auto-fetch address, or enter manually"
            value={formData.location.address}
            onChange={handleChange}
            disabled={isFetchingAddress}
          />
          <p className="text-xs text-gray-500 mt-1">
            {isFetchingAddress 
              ? '⏳ Fetching address from map location...'
              : '✅ Address auto-fills when you click on the map, or you can enter it manually'}
          </p>
        </div>

        <div>
          <label className="label">Upload Media (Images/Videos) - Optional</label>
          <input
            type="file"
            multiple
            accept="image/*,video/*"
            onChange={handleMediaUpload}
            className="input"
          />
          <p className="text-xs text-gray-500 mt-1">
            You can upload photos or videos of the incident (optional)
          </p>

          {/* Show selected file names */}
          {selectedFiles.length > 0 && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg">
              <p className="text-sm font-semibold text-gray-700 mb-2">
                Selected Files ({selectedFiles.length}):
              </p>
              <ul className="space-y-1">
                {selectedFiles.map((file, index) => (
                  <li key={index} className="text-sm text-gray-600 flex items-center gap-2">
                    <span className="text-blue-600">
                      {file.type.startsWith('image') ? '🖼️' : '🎥'}
                    </span>
                    <span className="truncate">{file.name}</span>
                    <span className="text-xs text-gray-500">
                      ({(file.size / 1024).toFixed(1)} KB)
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Media Preview */}
          {formData.media.length > 0 && (
            <div className="mt-4 grid grid-cols-3 gap-4">
              {formData.media.map((item, index) => (
                <div key={index} className="relative">
                  {item.type === 'image' ? (
                    <img
                      src={item.url}
                      alt={`Media ${index}`}
                      className="w-full h-24 object-cover rounded-lg"
                    />
                  ) : (
                    <video src={item.url} className="w-full h-24 object-cover rounded-lg" />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex gap-4">
          <Button type="submit" variant="primary" size="lg" loading={isLoading} className="flex-1">
            Report Incident
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="lg"
            onClick={() => navigate('/dashboard')}
            className="flex-1"
          >
            Cancel
          </Button>
        </div>
      </form>
    </div>
  );
};

export default ReportIncidentPage;
