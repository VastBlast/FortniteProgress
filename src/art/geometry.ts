/** The post image in image pixels. The site draws its live card from the same spec. */
export const CARD = {
  width: 2000,
  height: 400,
  /** Frame distance from the edge. */
  frame: 50,
  /** Frame thickness; also the pixel grid unit. */
  line: 10,
  /** Bar distance from the edge. */
  bar: 100,
  bevel: 20,
  title: 60,
  footer: 36,
  track: 'rgb(255 255 255 / 7%)',
  highlight: 'rgb(255 255 255 / 22%)',
  shadow: 'rgb(0 0 0 / 22%)',
} as const;
