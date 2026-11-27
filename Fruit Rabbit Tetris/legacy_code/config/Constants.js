/**
 * Fruit Rabbit Tetris - Constants & Configuration
 */

export const COLS = 10;
export const ROWS = 20;

export const PIECES = {
    'I': {
        shape: [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
        color: '#00f0f0',
        image: 'apple.png'
    },
    'J': {
        shape: [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
        color: '#0000f0',
        image: 'banana.png'
    },
    'L': {
        shape: [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
        color: '#f0a000',
        image: 'Mangosteen.png'
    },
    'O': {
        shape: [[1, 1], [1, 1]],
        color: '#f0f000',
        image: 'Passion_fruit.png'
    },
    'S': {
        shape: [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
        color: '#00f0f0',
        image: 'grape.png'
    },
    'T': {
        shape: [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
        color: '#a000f0',
        image: 'Hallabong.png'
    },
    'Z': {
        shape: [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
        color: '#f00000',
        image: 'watermelon.png'
    }
};

export const PIECE_TYPES = ['I', 'J', 'L', 'O', 'S', 'T', 'Z'];

export const INITIAL_DROP_INTERVAL = 1000;
export const MIN_DROP_INTERVAL = 100;
export const LEVEL_STEP = 100; // Speed up every level

/** Utility to darken/lighten color */
export function adjustColor(hex, amt) {
    let usePound = false;
    if (hex[0] == "#") { hex = hex.slice(1); usePound = true; }
    let num = parseInt(hex, 16);
    let r = (num >> 16) + amt;
    if (r > 255) r = 255; else if (r < 0) r = 0;
    let b = ((num >> 8) & 0x00FF) + amt;
    if (b > 255) b = 255; else if (b < 0) b = 0;
    let g = (num & 0x0000FF) + amt;
    if (g > 255) g = 255; else if (g < 0) g = 0;
    return (usePound ? "#" : "") + (g | (b << 8) | (r << 16)).toString(16).padStart(6, '0');
}
