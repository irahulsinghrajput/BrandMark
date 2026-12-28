// The three looks of the Live Social Wall, in BrandMark colours only.
// ink = text on the frame; notes = [background, text] of the two kinds of message card.
export const NAVY = '#0B2C4D';
export const ORANGE = '#F26A21';
export const WHITE = '#FFFFFF';
export const looks = {
  orange: { label: 'Orange', frame: ORANGE, ink: NAVY, bg: '#FFF3EC', notes: [[NAVY, WHITE], [ORANGE, NAVY]] },
  white: { label: 'Blue and white', frame: WHITE, ink: NAVY, bg: NAVY, notes: [[WHITE, NAVY], ['#D6E4F2', NAVY]] },
  navy: { label: 'Navy', frame: NAVY, ink: WHITE, bg: '#F4F6F8', notes: [[NAVY, WHITE], [ORANGE, NAVY]] }
};
export const lookOf = (id) => looks[id] || looks.orange;
