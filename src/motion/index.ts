// The motion module (kit/08-BUILD-ORDER.md, Phase 2, "The clocks and the
// moves"). Every export is a pure function of the time and state it is
// handed. The app's one clock hands time in; nothing here reads a clock,
// sets a timer or asks for a frame.
//
// clock.ts    the two clocks, the bar and the beat, loops, events (MOTION 2.1)
// ease.ts     the words of MOTION 9.1
// moves.ts    the moves of MOTION 9.3 and 9.4, and `moveState`
// touch.ts    the hours (9.5), hover and pressed (9.6), scroll (9.7)
// view.ts     turning the view (12.9), breathing and answering (12.10), the change of layout (12.12)
// readout.ts  `readout(name, motionBars)`
// stageMove.ts a move in the staging: two stagings and a move's state give one (M11)
// travellers.ts which objects of the stage each traveller of 9.4 is
// glyph.ts      the reading's glyph carried from Now to its instrument (9.4; D256 i 3)
// listHours.ts  the hours of the Desktop's hours list as seats of the move from Now to Tonight (9.4)
// mover.ts    what the live app holds between frames: the state shown, the moves running
// hand.ts     the hours' hand between frames (9.5), the Map's time bar playing (8.2), the portfolio loop as a ring
// mapHand.ts  the Map's hand: its view under a drag, a pinch, a let go and a nudge (8.2; SCREENS, Moving the map)
// settings.ts every number the kit gives no config key, with its place in the kit

export * from './clock';
export * from './ease';
export * from './moves';
export * from './touch';
export * from './view';
export * from './readout';
export * from './stageMove';
export * from './travellers';
export * from './glyph';
export * from './listHours';
export * from './mover';
export * from './hand';
export * from './events';
export * from './opening';
export * as motionSettings from './settings';
export * from './mapHand';
export * from './late';
