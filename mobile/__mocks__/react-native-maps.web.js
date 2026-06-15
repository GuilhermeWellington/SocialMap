import React, { forwardRef, useImperativeHandle, useRef } from 'react'
import { View, Text } from 'react-native'

function deltaToZoom(delta) {
  const levels = [
    { delta: 0.5, zoom: 10 },
    { delta: 0.2, zoom: 11 },
    { delta: 0.1, zoom: 12 },
    { delta: 0.05, zoom: 13 },
    { delta: 0.025, zoom: 14 },
    { delta: 0.012, zoom: 15 },
    { delta: 0.006, zoom: 16 },
  ]
  for (const level of levels) {
    if (delta >= level.delta) return level.zoom
  }
  return 16
}

function buildMapUrl(lat, lng, zoom) {
  const ZOOM_DELTA = { 10: 0.5, 11: 0.2, 12: 0.1, 13: 0.05, 14: 0.025, 15: 0.012, 16: 0.006 }
  const d = ZOOM_DELTA[zoom] || 0.05
  return `https://www.openstreetmap.org/export/embed.html?bbox=${lng - d},${lat - d * 0.6},${lng + d},${lat + d * 0.6}&layer=mapnik&marker=${lat},${lng}`
}

const MapView = forwardRef(function MapView(props, ref) {
  const state = useRef({
    lat: (props.initialRegion || props.region || { latitude: -8.0476 }).latitude,
    lng: (props.initialRegion || props.region || { longitude: -34.8770 }).longitude,
    zoom: deltaToZoom((props.initialRegion || props.region || { latitudeDelta: 0.05 }).latitudeDelta || 0.05),
  })

  useImperativeHandle(ref, () => ({
    animateCamera: (camera, opts) => {
      const zoom = camera.zoom || state.current.zoom
      state.current.zoom = Math.max(10, Math.min(18, zoom))
      if (camera.center) {
        state.current.lat = camera.center.latitude
        state.current.lng = camera.center.longitude
      }
      const iframe = document.querySelector('iframe[title="Mapa SocialMap"]')
      if (iframe) {
        iframe.src = buildMapUrl(state.current.lat, state.current.lng, state.current.zoom)
      }
    },
    animateToRegion: (region, duration) => {
      state.current.lat = region.latitude
      state.current.lng = region.longitude
      const zoom = deltaToZoom(region.latitudeDelta || 0.05)
      state.current.zoom = Math.max(10, Math.min(18, zoom))
      const iframe = document.querySelector('iframe[title="Mapa SocialMap"]')
      if (iframe) {
        iframe.src = buildMapUrl(region.latitude, region.longitude, state.current.zoom)
      }
    },
    animateToCoordinate: (coord, opts) => {
      state.current.lat = coord.latitude
      state.current.lng = coord.longitude
      const iframe = document.querySelector('iframe[title="Mapa SocialMap"]')
      if (iframe) {
        iframe.src = buildMapUrl(coord.latitude, coord.longitude, state.current.zoom)
      }
    },
    fitToCoordinates: (coords, opts) => {
      if (!coords || coords.length === 0) return
      const lats = coords.map(c => c.latitude)
      const lngs = coords.map(c => c.longitude)
      const minLat = Math.min(...lats)
      const maxLat = Math.max(...lats)
      const minLng = Math.min(...lngs)
      const maxLng = Math.max(...lngs)
      const centerLat = (minLat + maxLat) / 2
      const centerLng = (minLng + maxLng) / 2
      const delta = Math.max(maxLat - minLat, maxLng - minLng) * 1.5 || 0.05
      state.current.lat = centerLat
      state.current.lng = centerLng
      state.current.zoom = deltaToZoom(delta)
      const iframe = document.querySelector('iframe[title="Mapa SocialMap"]')
      if (iframe) {
        iframe.src = buildMapUrl(centerLat, centerLng, state.current.zoom)
      }
    },
  }))

  const mapUrl = buildMapUrl(state.current.lat, state.current.lng, state.current.zoom)

  return React.createElement(
    View,
    { ...props, style: [{ flex: 1, backgroundColor: '#1a1a2e' }, props.style] },
    React.createElement('iframe', {
      src: mapUrl,
      style: { width: '100%', height: '100%', border: 'none' },
      title: 'Mapa SocialMap',
    })
  )
})

function Marker(props) {
  const { coordinate, children, onPress } = props
  if (!coordinate) return null

  return React.createElement(
    View,
    {
      onPress,
      style: {
        position: 'absolute',
        left: '50%',
        top: '50%',
        marginLeft: -14,
        marginTop: -28,
        zIndex: 10,
        cursor: 'pointer',
      },
    },
    React.createElement(Text, { style: { fontSize: 28 } }, '📍')
  )
}

export { MapView, Marker }
export default MapView
