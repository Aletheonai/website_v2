/*
 * Shared illustration atoms (docs/aletheon-design-guide.md, "Visual atoms"). Styles: visuals.css (vx- classes),
 * including the tinted tile grounds .vx-tile, .vx-tile--ivory / --gold (a neutral tint) / --ok / --dark and the
 * .vx-example label. No amber tile: the "needs a person" amber is a chip, not a ground.
 */
export { StatusMark, type MarkStatus } from './StatusMark';
export { MiniBars, EXAMPLE_WEEK, type DayBar } from './MiniBars';
export { ListRows, EXAMPLE_ROWS, type ListRow } from './ListRows';
export { DotMap, CITIES, type CityName, type Place, type LabelSide } from './DotMap';
export { CountTile } from './CountTile';
export { LanguageChips, PROVEN_LANGUAGES } from './LanguageChips';
export { CheckRows, EXAMPLE_CHECKS, type CheckRow } from './CheckRows';
export { RecordNote } from './RecordNote';
