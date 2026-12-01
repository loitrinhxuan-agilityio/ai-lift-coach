import css from '../styles.css?raw'

const token = (name: string) => css.match(new RegExp(`--color-${name}: (#[0-9a-f]{6});`))![1]
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const channel = parseInt(hex.slice(i, i + 2), 16) / 255
    return channel <= 0.03928 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(token(a)), luminance(token(b))].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}

// WCAG 2.2 asks 3:1 for graphics needed to understand the content.
it.each([
  ['muscle', 'figure'], // a main muscle, or a helping muscle's outline, against a resting one
  ['muscle', 'figure-base'], // the same against the body
  ['muscle', 'muscle-dim'], // a helping muscle's outline against its own centre
  ['muscle', 'surface'], // the legend swatches on a card
  ['muscle', 'bg'], // and on the page
])('keeps %s readable against %s', (colour, background) => {
  expect(contrast(colour, background)).toBeGreaterThanOrEqual(3)
})
