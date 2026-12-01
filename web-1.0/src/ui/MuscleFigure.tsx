import type { ReactNode } from 'react'
import type { Muscle } from '../domain/types'

type Highlight = Partial<Record<Muscle, 'main' | 'also'>>

interface Props {
  view: 'front' | 'back' | 'both'
  highlight?: Highlight
  title: string
}

/*
 * Original artwork on a 200 × 460 canvas. Shapes describe the left half;
 * `mirror` repeats a shape on the right.
 */
type Shape = { muscle: Muscle; d: string[]; mirror?: boolean }

const BODY =
  'M100 53H90C89 63 87 69 79 72C65 76 52 80 47 93C42 105 43 119 41 133C39 147 33 158 31 172C29 188 25 204 22 218L18 232C14 241 12 252 16 256L20 249L21 260C23 264 25 263 26 258L29 262C31 264 33 262 34 257L36 248C37 240 36 234 35 230C40 214 46 198 49 184C53 174 56 163 58 151L62 128C65 143 68 158 70 172C72 188 70 198 66 212C60 232 58 253 61 276C63 298 68 312 70 326C71 334 68 340 68 350C64 366 64 382 68 398C71 412 74 424 74 434L66 448C64 454 70 457 78 456L89 453C91 448 89 440 88 432C88 416 92 398 92 380C93 366 90 354 90 342C91 332 93 324 93 312C95 292 98 262 99 238L100 232Z'

const HEAD = 'M100 8C90 8 83 17 83 31C83 40 87 50 92 54L100 57Z'

const FOREARM = [
  'M40 164C34 176 31 193 26 214L29 218C37 204 43 190 45 176C45 170 43 166 40 164Z',
  'M47 168C52 168 53 173 50 180C45 194 39 208 33 222L31 219C36 205 42 188 47 168Z',
]

const FRONT: Shape[] = [
  { muscle: 'shoulders', mirror: true, d: ['M75 77C62 79 52 86 48 97C45 106 46 114 50 120C54 108 60 99 70 93C76 89 79 81 75 77Z'] },
  { muscle: 'chest', mirror: true, d: ['M98.5 87C89 83 79 84 73 90C68 98 63 107 62 117C68 128 80 133 91 130C96 128 98.5 125 98.5 121Z'] },
  { muscle: 'biceps', mirror: true, d: ['M51 122C46 132 43 145 43 157C46 163 51 162 54 156C58 144 61 131 60 120C57 115 53 117 51 122Z'] },
  { muscle: 'forearms', mirror: true, d: FOREARM },
  {
    muscle: 'abs',
    mirror: true,
    d: [
      'M85 136C89 133.5 94 133 98.5 134.5V149C94 150.5 89 151 85 149Z',
      'M84.5 153C89 151 94 151 98.5 153V168C94 170 89 170 84.5 168Z',
      'M85 172C89 170 94 170 98.5 172V189C94 191 89 191 85.5 188.5Z',
      'M86 193C90 191.5 95 191.5 98.5 193.5V224C93 219 88 207 86 193Z',
      'M65 129C70 135 76 138 81 139C82 158 82 177 83 197C77 195 73 190 71.5 183C70 165 68 147 65 129Z',
    ],
  },
  {
    muscle: 'quads',
    mirror: true,
    d: [
      'M66 215C60 236 59 261 63 283C65 297 68 306 71 312C73 289 71 262 74 240C73 229 70 221 66 215Z',
      'M76 223C81 232 85 245 85 263C85 282 81 301 76 313C73 292 73 261 76 223Z',
      'M87 269C91 281 92 298 89 313C86 320 79 321 79 314C83 301 85 285 87 269Z',
    ],
  },
  { muscle: 'adductors', mirror: true, d: ['M81 218C89 226 96 233 98.5 238C97 256 94 275 91 286C88 268 85 244 81 218Z'] },
  {
    muscle: 'calves',
    mirror: true,
    d: [
      'M69 345C65 361 66 379 71 396C73 383 73 360 69 345Z',
      'M85 343C91 355 92 368 89 383C85 372 83 357 85 343Z',
    ],
  },
]

const BACK: Shape[] = [
  { muscle: 'shoulders', mirror: true, d: ['M74 78C61 80 52 86 48 97C45 106 46 113 50 119C57 108 68 100 82 93C81 85 78 80 74 78Z'] },
  {
    muscle: 'upperBack',
    mirror: true,
    d: [
      'M98.5 60C93 70 86 74 78 77C84 82 88 89 90 99C92 118 95 135 98.5 148Z',
      'M82 96C74 101 66 107 63 115C70 124 80 125 89 119C88 109 86 101 82 96Z',
    ],
  },
  { muscle: 'lats', mirror: true, d: ['M62 121C70 129 80 129 90 123C93 137 96 150 97 160C93 175 88 187 82 195C74 181 69 161 66 144C65 135 63 128 62 121Z'] },
  { muscle: 'lowerBack', mirror: true, d: ['M98.5 163C95 175 89 188 85 198C87 207 93 212 98.5 214Z'] },
  {
    muscle: 'triceps',
    mirror: true,
    d: [
      'M51 121C46 132 43 146 43 158C45 163 48 163 50 159C51 146 54 133 56 118C54 117 52 118 51 121Z',
      'M59 121C61 133 58 146 54 156C52 150 53 136 57 121Z',
    ],
  },
  { muscle: 'forearms', mirror: true, d: FOREARM },
  { muscle: 'glutes', mirror: true, d: ['M98.5 217C90 207 77 205 71 213C65 224 63 240 68 250C78 259 92 255 98.5 245Z'] },
  {
    muscle: 'hamstrings',
    mirror: true,
    d: [
      'M67 257C61 277 64 298 71 318C75 300 79 277 78 259C75 256 71 256 67 257Z',
      'M82 259C81 280 82 299 85 319C91 303 95 277 96 253C92 258 87 260 82 259Z',
    ],
  },
  {
    muscle: 'calves',
    mirror: true,
    d: [
      'M73 338C65 350 63 368 69 386C76 382 80 372 79 358C79 348 77 340 73 338Z',
      'M83 339C90 348 93 362 90 376C88 384 83 386 80.5 379C80 362 80.5 348 83 339Z',
    ],
  },
]

/** Parts that are never highlighted, so the figure reads as a body. */
const FRONT_DETAIL = [
  'M91 57C91 66 88 71 81 74C87 77 93 79 98.5 83V59Z',
  'M69 189C76 196 83 202 87 210L96 231C88 227 76 214 68 205Z',
  'M79 320C85 320 88 325 87 332C85 340 74 340 72 332C72 325 74 320 79 320Z',
  'M75 344C80 362 82 392 80 424H76C75 394 72 366 75 344Z',
]
const BACK_DETAIL = [
  'M73 322C77 328 85 328 88 321L89 335C84 338 76 338 72 334Z',
  'M76 390C79 400 82 400 84 390L83 428H78Z',
]

const FACE = ['M90 29C92 27.5 95 27.5 97 29', 'M94 47C96 48 98 48 100 48']
const HANDS = ['M22 232C21 240 20 245 20 249', 'M27 235C27 243 26 251 26 258', 'M32 234C33 244 31 254 29 262', 'M35 230C39 235 38 243 36 248']

/** Solid for a main muscle, outlined for a helping one: told apart by shape, not only by shade. */
const STYLE = {
  resting: { className: 'fill-figure stroke-figure-base', width: 1 },
  main: { className: 'fill-muscle stroke-figure-base', width: 1 },
  also: { className: 'fill-muscle-dim stroke-muscle', width: 2.2 },
}
const MIRROR = 'matrix(-1 0 0 1 200 0)'

function Both({ d, mirror = true }: { d: string; mirror?: boolean }) {
  return (
    <>
      <path d={d} />
      {mirror && <path d={d} transform={MIRROR} />}
    </>
  )
}

function Side({ shapes, detail, highlight, face = false }: { shapes: Shape[]; detail: string[]; highlight: Highlight; face?: boolean }): ReactNode {
  return (
    <svg viewBox="0 0 200 460" aria-hidden className="h-full min-h-0 w-full">
      {/* The edge keeps the figure visible against the glow. The fill above hides its inner half and the middle join. */}
      <g className="fill-none stroke-figure-edge" strokeWidth="2.4" strokeLinejoin="round">
        <Both d={BODY} />
        <Both d={HEAD} />
      </g>
      <g className="fill-figure-base stroke-figure-base" strokeWidth="0.8">
        <Both d={BODY} />
        <Both d={HEAD} />
      </g>
      <g className="fill-none stroke-figure-edge" strokeWidth="0.9" strokeLinecap="round">
        {[...(face ? FACE : []), ...HANDS].map((d) => <Both key={d} d={d} />)}
      </g>
      <g className="fill-figure stroke-figure-base opacity-55" strokeWidth="1">
        {detail.map((d) => <Both key={d} d={d} />)}
      </g>
      {shapes.map(({ muscle, d, mirror }) => {
        const level = highlight[muscle]
        const { className, width } = STYLE[level ?? 'resting']
        return (
          <g key={muscle} data-muscle={muscle} data-level={level} strokeWidth={width} className={className}>
            {d.map((path) => <Both key={path} d={path} mirror={mirror} />)}
          </g>
        )
      })}
    </svg>
  )
}

/** A front and back figure with highlighted muscles. The caller sets its height. */
export function MuscleFigure({ view, highlight = {}, title }: Props) {
  return (
    <div role="img" aria-label={title} className="flex h-full justify-center gap-2">
      {view !== 'back' && <Side shapes={FRONT} detail={FRONT_DETAIL} highlight={highlight} face />}
      {view !== 'front' && <Side shapes={BACK} detail={BACK_DETAIL} highlight={highlight} />}
    </div>
  )
}
