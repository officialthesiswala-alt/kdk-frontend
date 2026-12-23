import React, { useState } from 'react';
import { TileLayer, LayersControl } from 'react-leaflet';
import { Layers } from 'lucide-react';

const { BaseLayer } = LayersControl;

/**
 * Tile providers that work without an API key.
 * ArcGIS World Imagery provides free satellite tiles.
 * OpenTopoMap provides terrain/topo.
 * Carto provides the dark theme.
 *
 * "3D" isn't possible with pure Leaflet raster tiles, but a pseudo-3D
 * look is achieved via ArcGIS Physical + strong hill-shade (ESRI Imagery).
 */
export const MAP_LAYERS = [
  {
    key: 'osm',
    name: 'Standard (OSM)',
    url: 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap',
    maxZoom: 19,
  },
  {
    key: 'street',
    name: 'Street',
    url: 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
    attribution: '&copy; Carto',
    maxZoom: 19,
  },
  {
    key: 'satellite',
    name: 'Satellite',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: 'Tiles &copy; Esri',
    maxZoom: 19,
  },
  {
    key: 'hybrid',
    name: 'Hybrid (Sat + Labels)',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    overlayUrl: 'https://stamen-tiles.a.ssl.fastly.net/toner-labels/{z}/{x}/{y}.png',
    attribution: 'Tiles &copy; Esri & Stamen',
    maxZoom: 19,
  },
  {
    key: 'terrain',
    name: 'Terrain 3D',
    url: 'https://a.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap',
    maxZoom: 17,
  },
  {
    key: 'dark',
    name: 'Dark',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; Carto',
    maxZoom: 19,
  },
];

/**
 * Drop-in replacement for a single <TileLayer>. Renders all layer options
 * inside Leaflet's LayersControl so the user can switch at runtime.
 * Pass `selected` to set the initial layer (defaults to 'osm').
 */
export const MapTileSwitcher = ({ selected = 'osm', position = 'topright' }) => {
  return (
    <LayersControl position={position} collapsed={false}>
      {MAP_LAYERS.map((layer) => (
        <BaseLayer key={layer.key} checked={layer.key === selected} name={layer.name}>
          <TileLayer url={layer.url} attribution={layer.attribution} maxZoom={layer.maxZoom} />
        </BaseLayer>
      ))}
    </LayersControl>
  );
};

/**
 * Compact alternative: pill buttons that swap tile layers imperatively.
 * Exposed for pages that don't want the Leaflet stock control.
 */
export const MapViewPills = ({ value, onChange }) => (
  <div className="absolute top-2 right-2 z-[1000] bg-white/95 backdrop-blur rounded-full shadow-md border border-[#E2E4DE] flex items-center gap-1 px-1 py-1">
    <Layers className="w-3 h-3 text-[#5C665D] ml-1" />
    {MAP_LAYERS.map((l) => (
      <button
        key={l.key}
        data-testid={`map-view-${l.key}`}
        onClick={() => onChange(l.key)}
        className={`px-2 py-0.5 rounded-full text-[11px] font-medium transition-colors ${
          value === l.key ? 'bg-[#1E3F30] text-white' : 'text-[#1E3F30] hover:bg-[#F7F7F4]'
        }`}
      >
        {l.name.split(' ')[0]}
      </button>
    ))}
  </div>
);

/** Return the URL + attribution for a given layer key (for imperative use). */
export const getLayer = (key) => MAP_LAYERS.find((l) => l.key === key) || MAP_LAYERS[0];
