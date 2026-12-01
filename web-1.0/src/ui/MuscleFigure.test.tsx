import { render, screen } from '@testing-library/react'
import { MuscleFigure } from './MuscleFigure'
import type { Muscle } from '../domain/types'

const shape = (muscle: Muscle) => document.querySelector(`[data-muscle="${muscle}"]`)

it('marks main and helping muscles', () => {
  render(<MuscleFigure view="both" title="Squat" highlight={{ quads: 'main', lowerBack: 'also' }} />)
  expect(screen.getByRole('img', { name: 'Squat' })).toBeInTheDocument()
  expect(shape('quads')).toHaveAttribute('data-level', 'main')
  expect(shape('lowerBack')).toHaveAttribute('data-level', 'also')
  expect(shape('chest')).not.toHaveAttribute('data-level')
})

it('can draw every muscle', () => {
  render(<MuscleFigure view="both" title="All" />)
  const all: Muscle[] = ['chest', 'shoulders', 'biceps', 'triceps', 'forearms', 'abs', 'upperBack', 'lats', 'lowerBack', 'glutes', 'quads', 'hamstrings', 'calves', 'adductors']
  for (const muscle of all) expect(shape(muscle)).not.toBeNull()
})

it('draws only the side asked for', () => {
  render(<MuscleFigure view="front" title="Front" />)
  expect(shape('chest')).not.toBeNull()
  expect(shape('glutes')).toBeNull()
})

it('draws the outline under the fill, so no line runs down the middle', () => {
  render(<MuscleFigure view="front" title="Front" />)
  const [outline, fill] = screen.getByRole('img', { name: 'Front' }).querySelectorAll('svg > g')
  expect(outline).toHaveClass('stroke-figure-edge', 'fill-none')
  expect(fill).toHaveClass('fill-figure-base')
  expect(fill).not.toHaveClass('stroke-figure-edge')
})

it('draws helping muscles as outlines, so shape tells them from main ones', () => {
  render(<MuscleFigure view="both" title="Squat" highlight={{ quads: 'main', lowerBack: 'also' }} />)
  expect(shape('lowerBack')).toHaveClass('fill-muscle-dim', 'stroke-muscle')
  expect(shape('quads')).toHaveClass('fill-muscle')
  expect(shape('quads')).not.toHaveClass('stroke-muscle')
})
