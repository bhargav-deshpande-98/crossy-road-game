// Game configuration constants
export const TILE_SIZE = 50
export const PLAYER_SIZE = 40
export const HOP_DURATION = 100
export const IDLE_TIMEOUT = 5000
export const EAGLE_SPEED = 8

// Row type sequence
export const ROW_TYPES = ['grass', 'road', 'road', 'rail', 'water', 'grass', 'road', 'grass'] as const

// Color palettes for voxel-style graphics
export const COLORS = {
  grass: {
    light: ['#7EC850', '#6AB344', '#5A9E3A'],
    dark: ['#5A9E3A', '#4A8E2A', '#3A7E1A'],
  },
  road: {
    base: ['#505050', '#454545', '#3A3A3A'],
    line: '#FFEB3B',
    edge: '#616161',
  },
  water: {
    light: ['#4FC3F7', '#29B6F6', '#03A9F4'],
    dark: ['#0288D1', '#0277BD', '#01579B'],
  },
  rail: {
    bed: ['#795548', '#6D4C41', '#5D4037'],
    metal: '#9E9E9E',
    tie: '#4E342E',
  },
  wood: ['#8D6E63', '#795548', '#6D4C41'],
  lilyPad: ['#66BB6A', '#4CAF50', '#43A047'],
  tree: {
    trunk: ['#5D4037', '#4E342E'],
    foliage: ['#2E7D32', '#388E3C', '#43A047'],
  },
  chicken: {
    body: '#FFFFFF',
    bodyShade: '#E0E0E0',
    comb: '#E53935',
    beak: '#FF9800',
    eye: '#000000',
    eyeHighlight: '#FFFFFF',
    wing: '#F5F5F5',
  },
  coin: {
    outer: '#FFA000',
    inner: '#FFD600',
    letter: '#E53935',
  },
} as const

// Vehicle colors palette
export const VEHICLE_COLORS = [
  '#E53935', '#D32F2F', // Red
  '#1E88E5', '#1565C0', // Blue
  '#FDD835', '#FBC02D', // Yellow
  '#43A047', '#388E3C', // Green
  '#8E24AA', '#7B1FA2', // Purple
  '#FB8C00', '#F57C00', // Orange
  '#FFFFFF', '#F5F5F5', // White
  '#37474F', '#263238', // Dark gray
] as const

// Vehicle dimensions
export const VEHICLE_SIZES = {
  car: 45,
  truck: 70,
  bus: 90,
} as const

export type VehicleType = keyof typeof VEHICLE_SIZES
export type RowType = typeof ROW_TYPES[number]
