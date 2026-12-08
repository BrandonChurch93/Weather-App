// The names of the three layouts and the three levels, alone, with no checker beside them.
// The world reads these two lists in the product; the config's checker (validate.ts) is not shipped in it
// (index.ts says why and where the config is checked), so they stand in a file of their own. validate.ts hands
// both on by re-export: a file that reads them from there reads the same lists.
export const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
export const LEVELS = ['high', 'medium', 'low'] as const;
