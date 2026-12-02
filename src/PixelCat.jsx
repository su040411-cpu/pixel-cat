// Each character is one pixel.
const CAT = [
  '.O.......O.',
  'OPO.....OPO',
  'OFFOOOOOFFO',
  'OFFFFFFFFFO',
  'OFEWFFFEWFO',
  'OFEEFFFEEFO',
  'OPFFFPFFFPO',
  '.OFFFFFFFO.',
  '..OOOOOOO..',
]

const PALETTES = {
  orange: {
    O: '#4A3426', // outline
    F: '#F6A85C', // orange fur
    P: '#FF9EB5', // pink ears, nose, blush
    E: '#2B2B2B', // eyes
    W: '#FFFFFF', // eye sparkle
  },
  black: {
    O: '#0E0E14', // outline
    F: '#34343F', // black fur
    P: '#FF9EB5', // pink ears, nose, blush
    E: '#E8D44D', // yellow eyes
    W: '#FFFFFF', // eye sparkle
  },
}

// Closed eyes: draw the eye pixels as fur, with a line on the lower row.
const BLINK = { E: 'F', W: 'F' }
const BLINK_LINE_ROW = 5

export default function PixelCat({ blinking = false, color = 'orange' }) {
  const palette = PALETTES[color]
  const width = CAT[0].length
  const height = CAT.length

  return (
    <svg
      className="pixel-cat"
      viewBox={`0 0 ${width} ${height}`}
      shapeRendering="crispEdges"
      role="img"
      aria-label={color === 'black' ? '검은 픽셀 고양이' : '픽셀 고양이'}
    >
      {CAT.flatMap((row, y) =>
        [...row].map((ch, x) => {
          let c = ch
          if (blinking && (c === 'E' || c === 'W')) {
            c = y === BLINK_LINE_ROW ? 'O' : BLINK[c]
          }
          const fill = palette[c]
          return fill ? (
            <rect key={`${x}-${y}`} x={x} y={y} width="1" height="1" fill={fill} />
          ) : null
        }),
      )}
    </svg>
  )
}
