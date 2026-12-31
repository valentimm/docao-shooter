// ============================================================
//  Feitiço Pururuca (id: crossroads-strike · escala 1:1 · Área 1)
//  Escala: 0,0570 m/px | Eixos: +X Leste, -X Oeste, +Z Sul, -Z Norte, +Y Cima
//  Terreno: heightfield real reconstruído por fotogrametria SfM (COLMAP, v1)
//  Subida SW: muro de arrimo c/ faixa zebrada + subida nos barris com pulo (sem escadas inventadas!)
// ============================================================
import { terrain } from './shared/structures.js';

const OUTLINE = [
  [-55.69, -5.73], [-55.92, 7.44], [-58.54, 17.87], [-42.58, 21.75],
  [-37.51, 19.69], [-34.2, 19.47], [-33.52, 21.06], [-33.63, 22.49],
  [-35.45, 25.28], [-35.11, 34.4], [-34.71, 34.74], [-20.29, 33.77],
  [27.87, 40.33], [28.9, 39.76], [29.75, 38.28], [31.24, 37.88],
  [33.52, 38.73], [35.68, 38.62], [37.34, 40.78], [58.54, 23.85],
  [58.54, -12.11], [53.3, -12.11], [50.27, -13.14], [43.21, -19.86],
  [43.38, -22.14], [41.44, -23.8], [40.98, -25.45], [39.05, -28.36],
  [36.08, -29.21], [33.34, -30.87], [0.91, -36.57], [-2.51, -38.5],
  [-6.33, -39.02], [-9.8, -38.56], [-30.95, -40.78], [-49.13, -12.8],
  [-48.68, -10.57], [-50.22, -10.52],
];

const C = {
  snow: '#dce5ef',
  snowShade: '#c6d4e3',
  snowBright: '#edf3f8',
  ice: '#b5cadf',
  concrete: '#a0a6ab',
  concreteDark: '#777e84',
  metalDark: '#343a40',
  metalMid: '#5c646b',
  metalPanel: '#7c858c',
  tealFence: '#405650',
  blueDoor: '#5a767e',
  olive: '#4f5b46',
  oliveDark: '#3d4736',
  woodCrate: '#7a6147',
  woodDark: '#594430',
  cardboard: '#9b8365',
  munWall: '#b8bbb4',
  munTrim: '#5a6452',
  munRoof: '#4d545a',
  barrelYellow: '#d4a636',
  barrelGreen: '#445e46',
  barrelBlue: '#3c5a74',
  flagRed: '#b83a34',
  flagWhite: '#eae8e1',
};

const ASSET = './assets/maps/crossroads-strike/';

const HF_X0 = -63, HF_Z0 = -45, HF_STEP = 1.5, HF_NX = 85, HF_NZ = 61;
const HF_B64 = '+AD2APMA8QDvAO4A7gDvAPAA8QD0APYA+QD9AAABAgEFAQYBBwEHAQcBBgEEAQEB/gD7APkA+AD4APkA+wD/AAQBCgETASABNQFPAWgBfwGSAaMBsAG3AbgBsgGmAZYBgwFvAVwBSgE7ATABKAEiAR8BHQEcARwBHQEfASEBIwEmASkBLAEuASYBGAEYARgBGAEYAewAqQAEAWkBtAHHAccBxwHHAccBxwH5APYA8wDxAPAA7wDvAO8A8QDzAPYA+QD8AAABAwEHAQkBCwEMAQsBCgEJAQYBAwEBAf4A/QD9AP4AAAEDAQgBDgEWASABLwFFAWABdwGLAZ0BrgG8AcQBxAG9Aa4BnAGGAXEBXAFJATkBLgEmASEBHwEdAR0BHgEfASEBJAEmASkBLAEvATEBIwEYARgBGAEYARgByAC7ABsBfgG/AccBxwHHAccBxwHHAfoA9wD0APIA8ADvAO8A8ADyAPUA+AD7AP8ABAEIAQwBDwERARIBEQEPAQwBCQEGAQQBAwEDAQQBBgEJAQ0BEwEbASUBMgFEAVsBdAGHAZUBpAG2AccB0QHQAcYBtQGgAYgBcQFaAUcBNwEsASUBIQEfAR4BHwEgASIBJAEnASoBLQEwATIBMgEgARgBGAEYARgBGAGsAM8AMwGRAcUBxwHHAccBxwHHAccB+wD4APUA8gDxAPAA8ADyAPMA9gD6AP4AAwEIAQ0BEgEWARgBGQEXARQBEAEMAQkBCAEIAQkBCwEOARIBFwEeASgBNAFDAVYBbQGDAY8BlgGiAbcBzQHZAdgBywG3AZ8BhgFuAVgBRQE2ASsBJQEiASABIAEiASMBJgEoASsBLgExATQBNwEyARwBGAEYARgBGAEjAZ4A5QBLAaIBxwHHAccBxwHHAccBxwH9APoA9gD0APIA8QDyAPMA9QD4APwAAQEGAQwBEgEYAR0BIAEhAR8BGwEVARABDQENAQ8BEQEUARcBGwEhASgBMgE/AU0BXQFvAYABhgGIAZQBrgHKAdoB1wHIAbIBmQGAAWgBUwFCATUBLAEmASQBIwEkASUBKAEqAS0BMAEzATYBOQE8AS8BGQEYARgBGAEYAQABpAD8AGIBsAHHAccBxwHHAccBxwHHAQAB/AD4APUA9ADzAPQA9QD3APoA/gADAQkBEAEXAR8BJgEqASwBKgEkAR4BGAEVARUBGAEbAR4BIQElASoBMAE5AUQBUAFaAV8BYwFoAXABfwGZAbYByQHHAbkBpAGNAXUBYAFNAT4BMwEsASgBJgEnASgBKgEtATABMwE2ATkBOwE+AUEBLAEYARgBGAEYARgB2QC1ABQBdwG8AccBxwHHAccBxwHHAccBAwEAAfwA+AD3APYA9wD4APoA/QABAQYBDAETARwBJQEvATYBOQE3ATEBKQEjASABIgElASgBKwEtAS8BMQE2ATwBRAFMAVABTgFLAU8BWQFmAXUBiAGZAaQBnwGPAXwBZwFVAUYBOgEyAS0BKwEqASsBLQEwATMBNgE5ATwBPwFCAUQBRAEmARgBGAEYARgBGAG3AMkAKwGLAcMBxwHHAccBxwHHAccBxwEIAQUBAAH9APsA+gD7APwA/QAAAQMBCAEOARYBIAErATcBQgFJAUgBQAE3ATEBMAEyATUBOAE6ATsBOgE5AToBPQFCAUYBRgFEAUIBRQFMAVIBVgFeAW0BfgGAAXcBaQFYAUoBPgE3ATIBLwEuAS8BMQE0ATcBOgE9AUABQwFGAUgBSwFDASABGAEYARgBGAE6AaIA3gBDAZ0BxwHHAccBxwHHAccBxwHHAQ8BCwEHAQQBAgEAAQABAQECAQQBBgEKARABGAEiAS4BPgFOAVoBXAFRAUYBQQFCAUUBSQFLAUwBSwFHAUIBPQE8AT8BQAE/AT4BPgFBAUYBRwFIAVUBYAFlAWcBZAFaAU0BQQE6ATYBNAEzATQBNgE4ATwBPwFCAUUBSAFLAU0BTwFRAUABGwEYARgBGAEYARgBoAD0AFoBrAHHAccBxwHHAccBxwHHAccBFgESAQ8BDAEJAQgBBwEHAQcBCAEKAQ0BEgEYASIBLwFAAVUBaAFxAWIBVgFUAVYBWgFeAWEBYAFdAVcBTgFCATsBPQE9ATwBOwE8AT8BQwFDAUsBWQFeAV0BXQFbAVQBXwFTAUgBPwE5ATkBOwE+AUEBRQFIAUsBTgFQAVMBVQFXAVgBOQEYARgBGAEYARgB7wCvAAwBcAG4AccBxwHHAccBxwHHAccBxwEeARsBGAEVARIBEAEPAQ4BDgEOAQ8BEQEUARkBIQEsAT4BVAFrAXoBcwFpAWcBawFwAXUBdwF2AXIBawFhAU8BPgE+AT8BPgE9AT4BQgFLAVgBXgFiAWEBXgFeAV0BWgF4AXIBagFjAVwBVgFRAU4BTAFOAVIBVQFXAVkBWwFdAV4BXQExARgBGAEYARgBGAHHAMIAIwGFAcEBxwHHAccBxwHHAccBxwHHAScBJAEhAR4BHAEaARgBFgEWARUBFgEXARgBGwEgASkBOAFPAWgBdwF6AXcBeAF9AYQBigGMAYoBhQGAAXkBbwFYAU4BTAFKAUgBSAFNAWABcgFyAXEBbwFtAWwBawFuAXwBfAF8AXwBegF1AXABbAFiAVoBXAFeAWABYgFjAWUBZgFcAScBGAEYARgBGAEYAaoA1wA7AZcBxgHHAccBxwHHAccBxwHHAccBMAEuASsBKQEmASQBIgEgAR8BHgEeAR4BHwEhASUBKwE2AU0BZQF0AXsBfgGDAYsBlAGcAZ4BmwGVAY4BhgF+AXEBZwFkAWMBYAFfAWQBcQF4AXgBeAF4AXcBeAF4AXgBegF7AXsBfAF8AXwBfAF4AWoBYgFmAWgBagFrAWwBbQFuAVYBHgEYARgBGAEYATQBnwDtAFMBpwHHAccBxwHHAccBxwHHAccBxwE6ATgBNgEzATEBLgEsASoBKQEoASgBKQEqASwBMAE3AUMBWQFqAXMBeQF/AYcBkQGdAaYBqQGlAaABmQGOAYEBfwGCAYYBiAGIAYgBhwF8AXgBeAF4AXgBeAF4AXgBeAF4AXkBeQF6AXoBewF7AWcBVgFZAWABZwFsAXEBcwF1AXUBTQEZARgBGAEYARgBCAGpAAQBaQG1AccBxwHHAccBxwHHAccBxwHHAUMBQgFAAT4BOwE5ATYBNQE0ATMBNAE1ATgBOwFBAUsBWgFsAXABcQF1AX0BhwGSAZ0BpQGpAaoBqQGmAaIBngGeAaUBrQG3AbwBtgF2AXgBeAF4AXgBeAF4AXgBeAF4AXgBeAF4AXgBeAF5AXQBSAE1AT8BSQFRAVoBYgFpAW8BcgE+ARgBGAEYARgBGAHbALsAHAF+Ab8BxwHHAccBxwHHAccBxwHHAccBTQFMAUoBSAFFAUMBQQE/AT4BPwFAAUMBRwFMAVQBXgFqAXIBcAFtAXABeQGFAZABmgGgAaYBrAGxAbYBuQG8AcEByAHRAdkB3AExATEBMQF4AXgBeAF4AXgBeAF4AXgBeAF4AXgBeAF4AXkBZAEiARIBHAElAS8BOQFCAUwBVQFWASoBGAEYARgBGAEYAbYA0AAzAZEBxQHHAccBxwHHAccBxwHHAccBxwFVAVUBUwFRAU8BTAFKAUkBSQFKAU0BUQFWAV0BZQFvAXcBeQF0AW4BbgF3AYQBkAGYAZ8BpQGuAboBxwHRAdgB4AHoAe0B6wExATEBMQExATEBMQExATEBMQF4AXgBeAF4AXgBeAF4AXgBegFNAf0A8gD4AAABCQESARsBJAEuATEBHAEYARgBGAEYAT0BoADlAEsBogHHAccBxwHHAccBxwHHAccBxwHHAVwBXAFcAVoBVwFVAVMBUgFSAVQBWAFeAWUBbQF2AX8BhQGGAYEBeAF0AXsBiAGRAZYBmgGhAa8BxAHZAegB8QH6AQQCCAIEAjEBMQExATEBMQExATEBMQExATEBMQF3AXgBeAF4AXgBeAF6ATYB6QDkAOUA5wDrAPAA9wD+AAYBEQEWARcBGAEYARgB/ACkAPwAYgGwAccBxwHHAccBxwHHAccBxwHHAccBYgFjAWIBYAFdAVsBWQFZAVoBXQFjAWoBcgF8AYYBjwGWAZoBmAGPAYYBiQGQAZUBlwGYAaIBuAHTAesB+gEAAgoCGQIhAhsCMQExATEBMQExATEBMQExATEBMQExAW8BcgF0AXYBdwF4AWwBHgHeAN8A4ADhAOIA4wDkAOYA6QD/AA8BEQESARQBFQHDALUAFAF3AbwBxwHHAccBxwHHAccBxwHHAccByAFlAWYBZgFkAWEBXgFdAV0BYAFkAWsBdAF+AYkBlAGfAagBrgGwAawBowGgAaABowGmAacBtAHMAegB/gEEAgICDAIlAi8CJQIxATEBMQExATEBMQExATEBMQExATEBYwFmAWkBbAFvAXEBWwEBAdkA2gDcAN0A3gDfAOAA4QDkAPoABQEIAQoBDAEOAaEAyQAsAYsBwwHHAccBxwHHAccBxwHHAccBxwHNAWUBZwFnAWQBYQFeAV0BXwFjAWkBcQF8AYgBlAGhAa4BuQHBAcUBxAHAAb4BvgHBAcQBxwHQAeQB+gEJAgcC+QEAAjEBKAIdAjEBMQExATEBMQExATEBMQExATEBVgFYAVoBXQFfAWIBZQE/AeoA1QDWANcA2ADZANoA2wDcAOIA9gD8AP4AAAEDAdYAmADeAEMBnQHHAccBxwHHAccBxwHHAccBxwHHAdMBYgFjAWMBYAFdAVsBWwFeAWMBawF1AYIBjwGeAa0BuwHHAdEB1wHZAdoB3QHjAeYB6AHqAe4B+QEGAg4CCgLVAUoBMQExATEBMQExATEBMQExATEBMQExATEBMQFTAVQBVAFVAVYBVwFZASMB3ADSANMA0wDUANUA1gDXANgA4gD0APYA9wD5APoAwQCfAPQAWgGsAccBxwHHAccBxwHHAccBxwHHAccB3AFdAVwBWwFYAVYBVQFWAVkBYAFqAXcBhQGVAaYBtgHGAdQB4AHoAe0B8QH5AQUCCQIJAgcCBQIHAg0CEgISAroBOAExATEBMQExATEBMQExATEBMQExATEBMQEkAUoBTQFPAVEBUwFUAU8BCwHRANAA0ADRANEA0gDSANMA1ADlAPUA9QD1APUA9QCrAK8ADAFwAbgBxwHHAccBxwHHAccBxwHHAccByAHnAVUBVAFRAU8BTAFMAU4BUwFcAWgBdwGIAZkBqwG9Ac4B4AHvAfkB/wEGAhACHQIjAiICHgIXAhECEgIYAhsC1wExATEBMQExATEBMQExATEBMQExATEBMQExARcBNwE8AUEBRQFIAUwBTgHDAMMAwwDDANAA0ADQANAA0QDSAOEA7gDyAPUA9QD1AJwAwgAkAYUBwQHHAccBxwHHAccBxwHHAccBxwHLAfQBTgFLAUgBRAFCAUEBRAFLAVUBYwF1AYgBnAGwAcIB1AHpAfwBCAIQAhkCIwItAjMCNAIwAiQCFwIVAh0CKAIxAjcCMQExATEBMQExATEBMQExATEBMQExATEBGgEgASYBKwEwATYBOwE/AcMAwwDDAMMAwwDDAMMAwwDQANAA0QDVANsA4QDnAOsAlgDXADsBlwHGAccBxwHHAccBxwHHAccBxwHHAdEBAQJGAUMBPgE6ATcBNgE6AUEBTgFeAXIBhwGeAbMBxgHYAe4BBQIVAiACKQIwAjcCOwI+AjoCKAIXAhYCIgIwAjwCQgJBAjEBMQExATEBMQExATEBMQExATEBMQECAQcBDQETARgBHgEkASkBwwDDAMMAwwDDAMMAwwDDAMMAwwDDAMMA0ADQANEAuwCbAO0AUwGnAccBxwHHAccBxwHHAccBxwHHAccB2QEQAkEBPAE3ATIBLQEsAS8BOAFGAVkBbgGGAZ4BtAHHAdwB9QEOAiECLgI2AjoCOgI4AjQCLAIZAgwCFQIpAjoCRAJGAkUCMQExATEBMQExATEBMQExATEBMQHqAOwA8QD1APsAAAEFAQsBEQHDAMMAwwDDAMMAwwDDAMMAwwDDAMMAwwCRAcMAwwCkAKUA+wBgAbABxgHHAccBxwHHAccBxwHHAccBxwHjAR8CPQE4ATIBLAEnASQBJwExAUABVQFsAYQBnQGzAccB4QEAAhsCLgI7AkECQQI7Ai8CIgIVAgQCAQIYAjYCSQJPAkwCSAIxATEBMQExATEBMQExATEBMQExAdwA3QDfAOMA5gDqAO8A9ADDAMMAwwDDAMMAwwDDAMMAwwDDAMMAwwDDADUBwwDDAJgApQDuAEMBhwGeAawBuAHAAcUBxwHHAccBxwHKAe8BLwI8ATgBMgErASUBIAEjAS0BPgFVAW4BhwGfAbcBzwHwARQCLQI9AkgCTAJIAjwCKgIYAggC9wH/ASACRgJZAscBVgJNAscBxwHHATEBMQExATEBMQExATEB1wDXANcA2ADaANwA3gDhAMMAwwDDAMMAwwDDAMMAwwDDAMMAwwDDAMMA3wDDAL8AjQCbAMoABQE0AUsBYQF1AYgBmQGoAbQBvgHEAc8B/QE/Aj4BOgE2ATABKgElASUBLwFBAVoBdwGTAawBxQHmAQ0CMAJBAkwCVgJYAlACPwInAg8C/QHvAQECJQJEAiECxwHHAccBxwHHAccBMQExATEBMQHHAccBKQHTANUA1QDWANcA1wDXANgAwwDDAMMAwwDDAMMAwwDDAMMAwwDDAMMAwwDDAMMAtgCCAIkAngC8ANgA7AACARgBLgFEAVoBbgGCAZMBsgH0AUICQgFAAT4BPAE5ATYBNAE6AUoBZAGEAaMBvwHaAfwBIQI/Ak4CWAJiAmMCVwI+Ah8CAQLrAeUBAQIjAjgCGwLHAccBxwHHAccBMQExATEBMQExAccBxwG8AMwAzgDQANIA0wDUANUA1gDDAMMAwwDDAMMAwwDDAMMAwwDDAMMAwwDqAcEAwgCoAH0AfQB/AIYAkQCeAK0AvgDRAOUA+wARAScBPQFrAbsBEgJHAUgBSQFKAU0BTwFNAU4BWwFxAY4BsAHPAesBBwIjAjwCTQJcAmkCbAJcAjoCEQLtAdYB1QH0ARkCKwLHAccBxwHHAccBxwHHAccBxwHHATEBxwHHAaIAwwDGAMgAygDMAM4AzwDRAMMAwwDDAMMAwwDDAMMAwwDDAMMAwwDDAH4BvgC/AJkAfQB9AH0AfQB9AH0AfwCFAI0AmQCoALgAywDgABgBbAHFAU0BUAFTAVgBXgFkAWQBZgFxAYIBmwG6AdkB8AEEAhgCKgI8Ak8CZQJvAl0CMAL9AdcBxgHPAe0BDwIiAscBxwHHAccBxwHHAccBxwHHAccBxwHHAbYBmgC5ALsAvgDAAMMAQQBBAEEAQQDDAMMAwwDDAMMAwwDDAMMAwwDDAMMAAAG7ALoAjAB9AH0AfQB9AH0AfAB7AHwAfQB9AH4AggCKAJsA1AAlAXcBUwFXAVsBYQFoAW4BcgF3AYEBkAGlAcAB2QHqAfUBAAINAhsCLQJOAmkCUQIWAt8BvwG5AcsB6QEJAi8CxwHHAccBxwHHAccBxwHHAccBxwHHAccBTgGsAK4AsQCzALYAuABBAEEAQQBBAEEAQQBBAEEAwwDDAMMAwwDDAMMAwwC2ALYArwCCAH0AfQB9AHwAeQB2AHQAdQB5AHwAfQB9AH0AiQC8AAMBRgFZAV4BYwFpAW4BcgF5AYEBjAGZAaoBwQHUAd0B3wHfAeUB7wHzARoCUQInAuEBuAGsAa4BxgHsARICLwJBAhgCGALHAccBxwHHAccBxwHHAccBxwHXAKMApQCnAKkAqwCuAEEAQQBBAEEAQQBBAEEALQAtAC0ALQAtAMMAwwBUAq8AsQCiAH4AfQB9AH0AeAByAG0AagBsAHEAeAB8AH0AfQCSAMsADwFGAV4BZAFrAXABdQF6AYEBiwGWAaMBswHGAdABzQHEAbwBuQG8AbEBzQEHAtsBpQGTAZgBowHEAe4BEAIoAhgCGALHAccBxwHHAccBxwHHAccBxwHHAZoAnQCeAJ8AoQCjAEEAQQBBAEEAQQBBAEEAQQAtAC0ALQAtAC0ALQAtANgBqgCrAJUAfgB+AH4AewB0AGsAZABhAGMAagBzAHoAfQB+AJ0A2wAeAU4BYgFqAXIBeQF/AYUBjQGWAaEBrQG6AccByAG6AagBmgGRAYkBfQGCAZEBjgGCAX8BgwGbAcMB6gEHAiECGAIYAscBxwHHAccBxwHHAccBxwHHAccBmgCaAJoAmwCcAJwAQQBBAEEAQQBBAEEAQQBBAC0ALQAtAC0ALQAtAC0ALgGkAKUAiwB/AH8AfgB7AHIAaABfAFsAXgBmAHAAeQB9AIEAqgDqACsBVQFkAW4BeAGCAYoBkQGYAaABqQGxAbkBvQG1AaEBiwF7AXEBZwFbAVUBWAFiAXABeQGAAZcBvgHjAQACHwIvAjgCxwHHAccBxwHHAccBxwHHAccBoQGYAJkAmQCaAJoAmgBBAEEAQQBBAEEAQQBBAEEALQAtAC0ALQAtAC0ALQCsAJ4AnACFAIAAgACAAHwAdABpAGEAXQBgAGgAcQB6AH0AhwC3APoAOAFYAWQBcAF9AYkBkwGbAaEBpwGsAbEBsgGuAaABiQFyAWQBXgFVAUsBQwFEAVABYQFuAXkBkQG4AeoBEQIsAjICMgIuAgACzwG8AbEBiAFwAZIBxwHiAJUAlgCXAJcAmACZAEEAQQBBAEEAQQBBAEEALQAtAC0ALQAtAC0ALQAtAJcAmACTAIMAggCBAIEAfwB4AHAAaABlAGcAbgB2AHwAfgCQAMcACgFDAVkBXwFtAX0BjAGYAaABpgGpAawBrAGqAaEBkAF6AWQBWQFVAU8BRgE+AT4BRwFUAV4BbwGUAc0BCwIyAkYCQwIpAvoBrAF5AVoBHwHiAM8A+ABBAZUAkQCSAJMAlACVAEEAQQBBAEEAQQBBAEEAQQAtAC0ALQAtAC0ALQAtACkCkgCTAI0AhACEAIMAgwCCAH4AeABzAHEAcgB2AHwAfwB/AJsA1wAaAU0BWgFWAWQBdgGIAZYBnwGjAaUBpgGlAaEBmAGJAXYBZAFaAVIBSQFEAT4BPgFGAU4BWQFvAZkB3AEgAjcCOAIXAtMBhQEKAdUAtwB8AEEAOgBmALIAyQCPAI8AkACQAJEAQQBBAEEAQQBBAEEAQQBBAC0ALQAtAC0ALQAtAC0AZAGNAI4AiQCGAIUAhQCFAIQAgwCBAH4AfAB9AH8AgQCBAIMAqADoACkBVQFbAUYBVAFmAXkBigGTAZYBmQGaAZsBmQGUAYoBewFvAWoBZAFSAU8BTwFLAVEBWQFqAYIBmAHPAQICAwLbAYgBMgH7AKoAYgA2ABAACwAYADQAYACBAK8A5QCIAI0AjgBBAEEAQQBBAEEAQQBBAEEALQAtAC0ALQAtAC0ALQC6AIoAiwCJAIgAiACHAIcAhgCGAIUAhACEAIQAgwCDAIMAigC3APkAOAFbAVwBMQE9AUsBXAFtAXgBfwGEAYgBjAGQAZEBjwGJAYMBjQGiAZ4BmwGRAXcBbQFvAYABlQGkAcoB3wG5AXEBHwHYAJ0AVgAeAAcABgAIAB0APQBhAHgAdgB1AIEAngDHAGAAXQBbAEEAQQBBAEEALQAtAC0ALQAtAC0ALQAtAIgAiACJAIsAigCKAIkAiQCIAIgAhwCHAIYAhgCFAIUAhACTAMgACwFFAV4BXgEYASEBKwE2AUUBUwFeAWcBbwF3AYABigGUAZoBngG7AfQBAQLyAdQBqQGMAZQBpgG1AccB0AG3AXQBIQHjAK8AaQAoAAUABQAFAAsAJABGAGkAggCGAIMAgAB8AHgAcwBuAGkAZQBhAF4AWwAtAC0ALQAtAC0ALQAtAAgChwCHAIkAjQCMAIwAiwCLAIoAigCJAIkAiACIAIcAhwCGAJ8A2QAcAVEBYAFgAf4ABAEKARIBHwEtATkBRAFPAVoBaAF4AYwBoQGvAdkBJgIuAg4C5wHPAcAB5gHbAcYB0gGhAWkBPQHzAKYAbAA/ABMABQAFAAUAEAAsAE8AcACFAIcAhwCHAIcAhgCEAIEAfQB5AHQAcABrAGYAYgBfAFwAWgAtAC0AVAGHAIcAjACPAI4AjgCNAI0AjACMAIsAiwCKAIoAiQCJAIoArADqACwBWgFiAWIB5QDoAOwA8wD8AAgBEwEeASgBNAFCAVQBagGDAZ0BywEGAhUC8gHEAdIBGwIJArgBgAFAAfUA7QAyAeMAegAqAA0ABQAFAAUABgAWADUAWQB4AIkAiQCJAIgAiACHAIcAhwCHAIcAhQCCAH8AewB2AHEAbABoAGMAYABdAIcAhwCPAJEAkACQAI8AjwCOAI4AjQCNAI0AjACMAIsAkAC7APwAPAFiAWQBZAHMAM4A0QDWANwA5ADtAPYA/gAHARIBHwEwAUUBYQGLAbkB0QG+AWoBFgEwAS4BAgHZAKQAbABzAK4AkQBHAAYABQAFAAUABQAHABwAPwBlAIIAjACMAIsAigCKAIkAiQCIAIgAiACHAIcAhwCHAIYAgwCAAHwAeABzAG4AaQBrAI8AkgCSAJEAkQCRAJAAkACPAI8AjwCOAI4AjQCZAMsADgFKAWcBZgFmAbYAtgC3ALoAvgDDAMgAzQDSANYA2wDhAOgA9AAIAScBTgFoAV8B8wBHAEsAYABXAE4ARwAyACgAKAAvABYABQAFAAUABQAFAAsAJQBPAHQAigCPAI8AjgCNAI0AjACLAIsAigCJAIkAiACIAIgAhwCHAIcAhwCGAIQAgQB9AIEAlACUAJMAkwCTAJIAkgCSAJEAkQCQAJAAkACPAKQA3AAgAVYBaQFoAWgBoACgAJ8AoAChAKMApQCnAKcApwClAKIAoACfAKQAtgDUAOgA1QCIADIAJgAqACUAJQAjACAAGwAWAA0ABQAFAAUABQAFAAUADwAuAFsAfQCQAJIAkgCRAJAAkACPAI4AjgCNAIwAiwCLAIoAigCJAIkAiACIAIcAhwCHAIcAjgCVAJUAlQCUAJQAlACTAJMAkwCSAJIAkgCRAJIAsQDuADABYQFrAWoBagGNAIsAiQCIAIcAhgCFAIQAggB9AHYAbQBjAFkATwBTAGoAdwBnAEQAMgAqACEAGgAbACAAIgAfABQACAAFAAUABQAFAAUABQAVADcAYwCDAJQAlQCUAJQAkwCTAJIAkQCRAJAAjwCOAI4AjQCMAIwAiwCKAIoAiQCJAIgAiACSAJYAlgCVAJUAlQCVAJUAlACUAJQAlACTAJMAlwC/AP8AQAFpAW0BbAFsAXsAeAB1AHIAcABtAGoAZwBjAF0AVABIADwAMwAoACQALgAyACYAFgAxACsAHAAZAB0AHwAfABoAEQANAAkABQAFAAUABQAHABsAPwBoAIgAlgCWAJYAlgCVAJUAlACUAJMAkwCSAJIAkQCQAI8AjwCOAI0AjQCMAIsAiwCLAJUAlgCWAJYAlgCWAJYAlQCVAJUAlQCVAJQAlACeAM4AEQFOAW4BbgFuAW4BawBoAGQAYABcAFcAUwBPAEsARgBAADcALQAqACYAIQAdABgAEAAOAB8AHwAiACwALQAtADUANwAuACkAIgAaABIACwAGAAoAIwBJAHAAjgCXAJcAlgCWAJYAlgCWAJYAlQCVAJUAlACUAJMAkgCSAJEAkACQAI8AjgCNAI8AlgCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAlQCVAKcA3gAhAVoBcAFwAW8BbwFdAFoAVQBQAEsARwBCAD4AOwA5ADUAMwAuACsAKwAoAB8AFwATABQAGAAfADIAQAA3ADgAUgBrAGQAUQA/ADEAJQAaABEAFAAuAFQAewCVAJsAmgCZAJgAmACXAJYAlgCWAJYAlgCWAJUAlQCVAJQAlACTAJMAkgCRAJEAkwCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAsgDuADEBZAFxAXEBcQFwAVIATQBJAEQAPwA6ADUAMgAxADIAKwAxACsAJwAnACUAHwAaABkAGgAcACQAMgA2ACgAHgA9AGUAbwBjAFIAQQAyACUAGgAeADkAXwCFAJwAngCdAJ0AnACbAJoAmQCYAJgAlwCXAJYAlgCWAJYAlgCWAJUAlQCUAJQAkwCVAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAmQC+AP4AQAFsAXIBcgFxAXEBRwBDAD8AOgA2ADIALgAsAC4AMAAqACwAJQAeAB0AHQAbABoAGgAbAB4AIwAoACYAHAAZADAAUQBiAGEAVgBHADkAKwAfACYAQgBpAI0AnwCgAKAAnwCfAJ4AngCdAJwAmwCaAJkAmQCYAJcAlwCWAJYAlgCWAJYAlgCVAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCeAMwADgFNAXABcgFyAXIBcgE/ADsANwAzAC8ALAAqACoALQAvACsAJgAeABYAFAAVABUAFgAXABgAGgAdAB4AHAAYABoAKwBCAFIAVgBQAEUAOAArACEALABLAHIAkwCgAKAAoACgAKAAoACgAKAAnwCeAJ4AnQCcAJsAmwCaAJkAmACYAJcAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAKUA2gAeAVgBcgFyAXIBcgFyATcANAAwAC0AKgAnACcAJwApACkAJgAgABgAEQAOAA4ADwARABIAEwAVABYAFgAVABUAGQAmADUAQgBHAEUAPQAzACcAIQAxAFMAewCYAKAAoACgAKAAoACgAKAAoACgAKAAoACgAJ8AnwCeAJ0AnQCcAJsAmgCZAJgAlwCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAJYArwDpAC0BYgFyAXIBcgFyAXIBMQAuACoAJwAlACMAIwAjACMAIgAfABoAEwANAAoACQAKAAsADAANAA4ADwAPAA8AEQAWAB8AKgA0ADgANwAyACkAHwAfADYAXACDAJwAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACfAJ8AngCeAJ0AnACZAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAmAC6APkAOwFqAXIBcgFyAXIBcgErACgAJQAiACAAHwAeAB0AHQAbABgAEwAOAAkABwAGAAYABgAHAAcACAAJAAkACgAMABEAGAAgACYAKgApACUAHgAVAB0APQBmAIsAnwCgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAnwCfAJgAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCcAMcACQFJAW8BcgFyAXIBcgFyASUAIwAgAB0AGwAaABgAFwAWABQAEQANAAkABgAFAAUABQAFAAUABQAFAAUABQAGAAcACwAQABUAGQAcABsAFwARAA0AIABGAG8AkQCgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAJ8AlwCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAKMA1QAZAVUBcgFyAXIBcgFyAXIBIAAeABsAGQAWABUAEwASABAADgALAAcABgAFAAUABQAFAAUABQAFAAUABQAFAAUABQAGAAgACwAOAA8ADgALAAcACwAnAE8AeACXAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAoACgAKAAnQCWAJYAlgCWAJYAlgCWAJYAlgCWAJYAlgCWAJYArADkACgBXwFyAXIBcgFyAXIBcgE=';
const HF_DATA = (() => {
  let bytes;
  if (typeof atob === 'function') {
    const bin = atob(HF_B64);
    bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  } else {
    bytes = new Uint8Array(Buffer.from(HF_B64, 'base64'));
  }
  return new Uint16Array(bytes.buffer, bytes.byteOffset, bytes.byteLength >> 1);
})();

export function groundH(x, z) {
  const fx = Math.max(0, Math.min(HF_NX - 1.0001, (x - HF_X0) / HF_STEP));
  const fz = Math.max(0, Math.min(HF_NZ - 1.0001, (z - HF_Z0) / HF_STEP));
  const ix = fx | 0, iz = fz | 0;
  const tx = fx - ix, tz = fz - iz;
  const r0 = iz * HF_NX, r1 = (iz + 1) * HF_NX;
  const h00 = HF_DATA[r0 + ix] * 0.01;
  const h10 = HF_DATA[r0 + ix + 1] * 0.01;
  const h01 = HF_DATA[r1 + ix] * 0.01;
  const h11 = HF_DATA[r1 + ix + 1] * 0.01;
  let h = (h00 * (1 - tx) + h10 * tx) * (1 - tz) + (h01 * (1 - tx) + h11 * tx) * tz;
  // Escavação limpa no pé do muro de arrimo SW / barris / porta azul (z >= 14.55 -> piso plano 0,25 m sem talude cobrindo o concreto!)
  if (x >= -24.5 && x <= -9.5 && z >= 14.50 && z <= 26.5) {
    const wx = x < -22.2 ? (x - -24.5) / 2.3 : (x > -10.8 ? (-9.5 - x) / 1.3 : 1);
    const wz = z < 14.85 ? (z - 14.50) / 0.35 : (z > 24.5 ? (26.5 - z) / 2.0 : 1);
    const w = Math.max(0, Math.min(1, wx)) * Math.max(0, Math.min(1, wz));
    h = h * (1 - w) + 0.25 * w;
  }
  // Base sob o piso de concreto do Pátio SW (y=5.48m p/ laje de concreto y=5.55m + palete aparecerem sem neve vazando!)
  if (x >= -22.0 && x <= -13.5 && z >= 11.0 && z <= 14.4) {
    h = Math.min(h, 5.48);
  }
  // Escavação sob Galpão Metálico Oeste + Escada Oeste + Escada Interna N->S (zero neve invadindo pisos/escadas da Área 2!)
  {
    const cs = Math.cos(-0.2269), sn = Math.sin(-0.2269);
    const u = cs * x - sn * z, v = sn * x + cs * z;
    if (u >= -19.5 && u <= -11.0 && v >= -11.6 && v <= -5.7) {
      const target = u >= -16.8 ? 3.55 : 3.55 + (-16.8 - u) / 2.7 * (5.20 - 3.55);
      h = Math.min(h, target);
    }
    if (u >= -7.8 && u <= -3.2 && v >= -4.2 && v <= 1.2) {
      const target = v <= -3.2 ? 3.74 : 3.74 + (v - -3.2) / 4.4 * (5.36 - 3.74);
      h = Math.min(h, target);
    }
  }
    // Escavacoes locais sob pisos internos da Area 3 (Anexo: Armazem 1F y=2.40, Garagem y=0.80, base 2F)
  {
    const CSg = Math.cos(-0.2269), SNg = Math.sin(-0.2269);
    const ug = CSg * x - SNg * z, vg = SNg * x + CSg * z;
    if (ug >= 13.4 && ug <= 32.4 && vg >= -15.1 && vg <= -0.1) h = Math.min(h, 1.95);
    if (ug >= 21.8 && ug <= 32.4 && vg >= -0.4 && vg <= 15.2) h = Math.min(h, 0.45);
    if (ug >= 10.1 && ug <= 22.6 && vg >= -0.4 && vg <= 15.2) h = Math.min(h, 0.65);
  }
  // Encontro terreno -> topo externo da escada de concreto oeste do Deposito (Area 2).
  // Sobe a aproximacao oeste (u=-23.5..-19.3) e as laterais externas das muretas ate ~5.44m,
  // e garante que os vertices dentro do vao da escada (u>-19.35) fiquem abaixo dos degraus (zero neve vazando).
  {
    const cs = Math.cos(-0.2269), sn = Math.sin(-0.2269);
    const u = cs * x - sn * z, v = sn * x + cs * z;
    // Aproximacao oeste ate a soleira (u=-20.25..-19.38) e lado externo norte/sul
    if (u >= -23.4 && u <= -19.25 && v >= -12.6 && v <= -4.4) {
      const target = 5.47;
      const along = u >= -20.80 ? 1 : (u <= -23.6 ? 0 : (u - (-23.6)) / (-20.80 - (-23.6)));
      const wv = v < -11.4 ? Math.max(0, (v - (-12.6)) / 1.2) : (v > -5.6 ? Math.max(0, (-4.4 - v) / 1.2) : 1);
      const w = Math.max(0, Math.min(1, along * wv));
      if (w > 0 && h < target) h = h * (1 - w) + target * w;
    }
    // Lado externo sul da mureta sul (u=-19.6..-17.6, v=-6.7..-5.0): encosta na mureta sem buraco
    if (u >= -19.6 && u <= -17.6 && v >= -6.85 && v <= -5.0) {
      const target = 5.48;
      const wu = u <= -18.2 ? 1 : Math.max(0, (-17.6 - u) / 0.6);
      const wv = v >= -6.65 ? 1 : Math.max(0, (v - (-6.85)) / 0.2);
      const w = Math.max(0, Math.min(1, wu * wv));
      if (w > 0 && h < target) h = h * (1 - w) + target * w;
    }
    // Lado externo norte da mureta norte (u=-19.6..-17.4, v=-12.2..-10.25): elimina o corte/buraco ao norte
    if (u >= -19.6 && u <= -17.4 && v >= -12.2 && v <= -10.25) {
      const target = 5.20;
      const wu = u <= -18.2 ? 1 : Math.max(0, (-17.4 - u) / 0.8);
      const wv = v <= -10.55 ? (v >= -11.4 ? 1 : Math.max(0, (v - (-12.2)) / 0.8)) : Math.max(0, (-10.25 - v) / 0.3);
      const w = Math.max(0, Math.min(1, wu * wv));
      if (w > 0 && h < target) h = h * (1 - w) + target * w;
    }
    // Dentro do vao dos degraus (u=-19.35..-16.4, v=-9.95..-7.05): mantem neve abaixo dos degraus
    if (u >= -19.35 && u <= -16.4 && v >= -9.95 && v <= -7.05) {
      const stepIdx = Math.min(10, Math.max(1, Math.floor((-16.4 - u) / 0.30) + 1));
      const stairY = 3.81 + stepIdx * ((5.44 - 3.81) / 10);
      h = Math.min(h, stairY - 0.24);
    }
  }
  return h;
}

export function addCrossroadsStrike(MAPS, { B, R, fin, DAY }) {
  const boxes = [];
  const props = [];
  const models = [];
  const waypoints = [];

  const bx = (x0, y0, z0, x1, y1, z1, c, extra) => {
    const o = B(x0, z0, x1, z1, y1 - y0, c, y0);
    if (extra) Object.assign(o, extra);
    boxes.push(o);
    return o;
  };
  const wallSeg = (ax, az, bx2, bz2, y0, y1, thick, c, extra) => {
    const dx = bx2 - ax, dz = bz2 - az, L = Math.hypot(dx, dz);
    if (L < 0.05) return null;
    const cx = (ax + bx2) * 0.5, cz = (az + bz2) * 0.5;
    const ry = Math.atan2(-dz, dx);
    return bx(cx - L * 0.5, y0, cz - thick * 0.5, cx + L * 0.5, y1, cz + thick * 0.5, c, { ry, ...extra });
  };
  const sovietWallGLB = (ax, az, bx2, bz2, src, h = 2.6) => {
    const dx = bx2 - ax, dz = bz2 - az, L = Math.hypot(dx, dz);
    if (L < 0.4) return;
    const ry = Math.atan2(-dz, dx);
    const panelW = 3.2;
    const n = Math.max(1, Math.round(L / panelW));
    const segL = L / n;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const cx = ax + dx * t, cz = az + dz * t;
      const y = groundH(cx, cz);
      models.push({ src: ASSET + src, x: cx, y, z: cz, rot: ry, scale: [segL / panelW, 1, 1], edges: false });
      bx(cx - segL * 0.5, y - 0.6, cz - 0.16, cx + segL * 0.5, y + h, cz + 0.16, C.concrete, { ry, hide: true });
    }
  };
  const sandbagGLB = (ax, az, bx2, bz2, yOverride = null, scaleY = 1.0) => {
    const dx = bx2 - ax, dz = bz2 - az, L = Math.hypot(dx, dz);
    if (L < 0.4) return;
    const ry = Math.atan2(-dz, dx);
    const n = Math.max(1, Math.round(L / 3.0));
    const segL = L / n;
    for (let i = 0; i < n; i++) {
      const t = (i + 0.5) / n;
      const cx = ax + dx * t, cz = az + dz * t;
      const y = yOverride !== null ? yOverride : groundH(cx, cz);
      models.push({ src: ASSET + 'sandbag-stack.glb', x: cx, y: y - 0.05, z: cz, rot: ry, scale: [segL / 3.0, scaleY, 1], edges: false });
      bx(cx - segL * 0.5, y - 0.25, cz - 0.26, cx + segL * 0.5, y + 0.96 * scaleY, cz + 0.26, '#a4957a', { ry, hide: true, cover: true });
    }
  };
  // Caixa metálica militar de 4 painéis (idêntica no Pátio Oeste Cam 5 e nos Trilhos SW Cam 10!)
  const metalBox4 = (cx, cz, y0, h = 2.35, w = 2.5, d = 2.5, ry = 0) => {
    const hw = w * 0.5, hd = d * 0.5;
    bx(cx - hw, y0, cz - hd, cx + hw, y0 + h, cz + hd, C.metalPanel, { ry });
    bx(cx - hw - 0.05, y0 + h - 0.10, cz - hd - 0.05, cx + hw + 0.05, y0 + h + 0.06, cz + hd + 0.05, C.metalMid, { ry });
    bx(cx - hw - 0.05, y0 + h * 0.47, cz - hd - 0.05, cx + hw + 0.05, y0 + h * 0.53, cz + hd + 0.05, C.metalMid, { ry });
    bx(cx - 0.07, y0 + 0.05, cz - hd - 0.05, cx + 0.07, y0 + h, cz + hd + 0.05, C.metalMid, { ry });
    bx(cx - hw - 0.05, y0 + 0.05, cz - 0.07, cx + hw + 0.05, y0 + h, cz + 0.07, C.metalMid, { ry });
    bx(cx - hw + 0.08, y0 + h + 0.05, cz - hd + 0.08, cx + hw - 0.08, y0 + h + 0.13, cz + hd - 0.08, C.snowBright, { ry });
  };

  // ============================================================
  // 0. BASE: TERRENO CONTÍNUO (SfM HEIGHTFIELD) + ESTRADAS + LAGO
  // ============================================================
  function buildBase() {
    boxes.push(...terrain({
      x0: -60, z0: -42, x1: 60, z1: 39, cell: 1.5,
      height: groundH, minH: 0.04, color: () => C.snow,
    }));
    models.push({ src: ASSET + 'roads-area1.glb', x: 0, y: 0, z: 0, rot: 0, scale: 1, edges: false });
    props.push({
      t: 'decal', y: 0.14, c: C.ice, layer: 1,
      poly: [[-13.5, 24.0], [27.0, 24.0], [27.5, 39.5], [-13.5, 34.5]],
    });
  }

  // ============================================================
  // 1. ÁREA 1 (LADO OESTE — POSES E COTAS SfM + SUBIDA NOS BARRIS)
  // ============================================================
  function buildArea1() {
    // --- 1A. Muros de perímetro PO-2 contínuos (Cam 1 limpa, sem bloco branco!) ---
    sovietWallGLB(-30.95, -40.78, -9.8, -38.56, 'soviet-panel-light.glb', 2.6);
    sovietWallGLB(-9.8, -38.56, -6.33, -39.02, 'soviet-panel-light.glb', 2.6);
    sovietWallGLB(-6.33, -39.02, -2.51, -38.5, 'soviet-panel-light.glb', 2.6);
    sovietWallGLB(-2.51, -38.5, 0.91, -36.57, 'soviet-panel-light.glb', 2.6);
    sovietWallGLB(0.91, -36.57, 15.0, -34.0, 'soviet-panel-light.glb', 2.6);
    sovietWallGLB(-30.95, -40.78, -44.0, -20.5, 'soviet-panel-light.glb', 2.6);

    // Poste de madeira alto no canteiro NW (visível no centro-direita da Cam 1 / f_0001.jpg!)
    const yPostNW = groundH(-18.8, -28.6);
    bx(-19.0, yPostNW - 0.3, -28.8, -18.6, yPostNW + 9.2, -28.4, '#6e523a');
    bx(-19.8, yPostNW + 8.3, -28.7, -17.8, yPostNW + 8.5, -28.5, '#54402e');

    // Fundo da Cam 8 (Vale Oeste): muro baixo + portão de grade metálica + torre de radar
    sovietWallGLB(-56.2, 11.5, -58.54, 17.87, 'soviet-panel-light.glb', 2.3);
    sovietWallGLB(-49.5, 19.8, -42.58, 21.75, 'soviet-panel-light.glb', 2.3);
    const yGate = groundH(-53.0, 18.8);
    wallSeg(-56.2, 17.6, -49.5, 19.8, yGate, yGate + 0.35, 0.16, C.metalDark);
    wallSeg(-56.2, 17.6, -49.5, 19.8, yGate + 1.95, yGate + 2.15, 0.14, C.metalDark);
    for (let i = 0; i <= 10; i++) {
      const t = i / 10;
      const gx = -56.2 + (-49.5 - -56.2) * t, gz = 17.6 + (19.8 - 17.6) * t;
      const gy = groundH(gx, gz);
      bx(gx - 0.05, gy, gz - 0.05, gx + 0.05, gy + 2.15, gz + 0.05, C.metalMid);
    }
    models.push({ src: ASSET + 'radar-tower.glb', x: -53.5, y: groundH(-53.5, 25.5) - 0.3, z: 25.5, rot: 0.35, scale: 1.0, edges: false });

    // --- 1B. Pórtico Metálico NW ---
    const yP1 = groundH(-41.4, -23.8), yP2 = groundH(-37.4, -18.8);
    bx(-41.8, yP1 - 0.4, -24.2, -41.1, yP1 + 5.8, -23.5, C.metalDark);
    bx(-37.8, yP2 - 0.4, -19.2, -37.1, yP2 + 5.8, -18.5, C.metalDark);
    const yBeam = Math.max(yP1, yP2) + 5.0;
    wallSeg(-41.45, -23.85, -37.45, -18.85, yBeam, yBeam + 0.65, 0.45, C.metalMid);
    wallSeg(-41.45, -23.85, -37.45, -18.85, yBeam - 0.38, yBeam - 0.22, 0.25, C.metalDark);

    // --- 1C. Cobertura de Rede Perfurada NW + Caixotes + Sacos + Mastro (Cam 2 & Cam 7) ---
    const yCamo = groundH(-24.4, -24.2);
    models.push({ src: ASSET + 'camo-net.glb', x: -24.4, y: yCamo, z: -24.2, rot: 0.48, scale: 1, edges: false });
    const c1y = groundH(-24.6, -25.6), c2y = groundH(-24.3, -22.7);
    models.push({ src: ASSET + 'crate-wood.glb', x: -24.6, y: c1y - 0.08, z: -25.6, rot: 0.52, scale: 1.0, edges: false });
    bx(-25.75, c1y - 0.3, -26.7, -23.45, c1y + 2.1, -24.5, C.woodCrate, { ry: 0.52, hide: true });
    models.push({ src: ASSET + 'crate-wood.glb', x: -24.3, y: c2y - 0.08, z: -22.7, rot: 0.52, scale: [0.95, 0.88, 0.82], edges: false });
    bx(-25.4, c2y - 0.3, -23.6, -23.2, c2y + 1.85, -21.8, C.woodDark, { ry: 0.52, hide: true });
    const c3y = groundH(-22.2, -24.5);
    models.push({ src: ASSET + 'crate-wood.glb', x: -22.2, y: c3y - 0.08, z: -24.5, rot: 0.52, scale: [0.52, 0.50, 0.52], edges: false });
    bx(-22.8, c3y - 0.3, -25.1, -21.6, c3y + 1.05, -23.9, C.woodCrate, { ry: 0.52, hide: true, cover: true });

    // Barreira de sacos NW orientada exatamente na diagonal de Cam 2 (f_0021) e Cam 7 (f_0025) + mastro vermelho/branco!
    sandbagGLB(-31.0, -21.2, -27.8, -19.2);
    sandbagGLB(-27.8, -19.2, -25.0, -18.6);
    const yFlag = groundH(-29.2, -20.1);
    bx(-29.27, yFlag - 0.3, -20.17, -29.15, yFlag + 5.9, -20.05, '#7a3d38');
    bx(-29.15, yFlag + 4.7, -20.14, -27.8, yFlag + 5.75, -20.07, C.flagRed);
    bx(-29.15, yFlag + 5.05, -20.15, -27.8, yFlag + 5.35, -20.06, C.flagWhite);

    for (const [kx, kz, kc] of [
      [-28.0, -25.4, C.barrelGreen], [-27.9, -24.4, C.barrelBlue], [-22.1, -26.6, C.barrelGreen],
    ]) {
      props.push({ t: 'keg', x: kx, z: kz, y: groundH(kx, kz) - 0.04, r: 0.36, h: 1.0, c: kc });
    }

    // --- 1D. Rocha Oeste (escura, orgânica, pouca neve nas laterais — Cam 3!) & Rocha SW ---
    const yRock = groundH(-35.2, 4.0);
    models.push({ src: ASSET + 'west-rock.glb', x: -35.2, y: yRock - 0.35, z: 4.0, rot: -0.22, scale: [1.0, 0.94, 1.0], edges: false });
    bx(-41.0, yRock - 0.8, -0.5, -35.2, yRock + 3.0, 4.8, C.metalDark, { ry: -0.22, hide: true });
    bx(-38.0, yRock - 0.8, 1.8, -30.5, yRock + 3.4, 8.5, C.metalDark, { ry: -0.18, hide: true });
    bx(-34.2, yRock - 0.8, 3.8, -29.2, yRock + 2.5, 9.6, C.metalDark, { ry: 0.15, hide: true });

    const ySwRock = groundH(-42.5, 18.0);
    models.push({ src: ASSET + 'sw-rock.glb', x: -42.5, y: ySwRock - 0.3, z: 18.0, rot: 0.35, scale: [1.05, 1.0, 1.0], edges: false });
    bx(-44.6, ySwRock - 0.6, 16.0, -40.4, ySwRock + 2.2, 20.0, C.metalDark, { ry: 0.35, hide: true });

    // --- 1E. Caixa Metálica Oeste (Cam 5) ---
    const yWb = groundH(-25.25, -7.15);
    metalBox4(-25.25, -7.15, yWb - 0.25, 2.35, 2.5, 2.5, 0);

    // --- 1F. Recorte SW: Penhasco 4,3m (Cam 9), Trilhos (Cam 4), Caixa Metálica (Cam 10) e SUBIDA PELOS BARRIS (f_0121..f_0141) ---
    // Sacos individuais com neve orgânica (SEM placa reta!) na crista do Penhasco SW
    sandbagGLB(-31.2, 22.65, -28.4, 22.65, groundH(-29.8, 22.65) - 0.45, 0.92);
    sandbagGLB(-28.4, 22.65, -25.6, 22.0, groundH(-27.0, 22.3) - 0.45, 0.92);
    // Base da escarpa SW aberta à esquerda da Cam 4 (sem rocha gigante bloqueando os trilhos!)

    // Paredão rochoso à esquerda da Cam 10 (f_0113.jpg)
    models.push({ src: ASSET + 'sw-cliff-wall.glb', x: -23.2, y: 0.25, z: 18.8, rot: 0.42, scale: [0.58, 0.78, 0.58], edges: false });
    bx(-25.8, 0.0, 16.8, -20.8, 5.55, 20.2, C.metalDark, { ry: 0.42, hide: true });

    // Cam 10 (f_0109..f_0115): Caixa Metálica Cinza de 4 Painéis (y = 0.25 -> 2.64 m) + Barril Amarelo real p/ pular nela!
    // ZERO escadas inventadas!
    metalBox4(-20.6, 24.8, 0.25, 2.34, 2.8, 2.2, 0.28);
    // Barril amarelo real encostado no lado oeste da caixa metálica (f_0109.jpg) — serve de apoio de pulo (0.25 -> 1.38 -> 2.64 m)!
    props.push({ t: 'keg', x: -22.65, z: 25.55, y: 0.25, r: 0.40, h: 1.13, c: C.barrelYellow });
    bx(-23.1, 0.25, 25.1, -22.2, 1.38, 26.0, C.barrelYellow, { hide: true });

    // Lado esquerdo da Cam 4 (f_0105..f_0109): mureta baixa de sacos de areia + barris + caixa metálica!
    sandbagGLB(-32.4, 26.6, -29.2, 26.4, groundH(-30.8, 26.5) - 0.05, 0.95);
    sandbagGLB(-29.2, 26.4, -24.0, 26.0, groundH(-26.6, 26.2) - 0.05, 0.95);
    props.push({ t: 'keg', x: -33.2, z: 26.8, y: groundH(-33.2, 26.8), r: 0.36, h: 1.0, c: C.barrelGreen });

    // === SUBIDA SW REAL PELOS BARRIS (f_0119..f_0143) — ZERO ESCADAS INVENTADAS! ===
    // 1) Muro de arrimo alto de concreto (y = 0.0 -> 5.55 m) com faixa zebrada amarelo/preto no topo!
    bx(-21.8, 0.0, 14.0, -13.8, 5.55, 14.65, '#8d9295');
    // Faixa zebrada amarelo/preto contínua no topo da face sul do muro de arrimo (f_0129, f_0131!)
    for (let i = 0; i < 16; i++) {
      const zx0 = -21.8 + i * 0.5, zx1 = zx0 + 0.5;
      bx(zx0, 5.26, 14.62, zx1, 5.55, 14.72, i % 2 ? '#222528' : '#d8b030');
    }
    // 2) Pilha de barris no canto junto à porta azul do Depósito (sw-barrels-climb.glb em -14.1, 0.25, 15.75)
    models.push({ src: ASSET + 'sw-barrels-climb.glb', x: -14.1, y: 0.25, z: 15.75, rot: 0, scale: 1.0, edges: false });
    // Colisões exatas dos 3 degraus de pulo dos barris + caixote discreto (0.25 -> 1.70 -> 3.00 -> 4.30 -> 5.55 m):
    bx(-15.35, 0.25, 14.70, -12.85, 1.70, 17.10, C.barrelYellow, { hide: true }); // Nível 1: barris amarelos (+1.45m)
    bx(-15.25, 1.70, 14.70, -12.95, 3.00, 16.30, C.barrelGreen, { hide: true });  // Nível 2: barris verdes (+1.30m)
    bx(-15.30, 3.00, 14.70, -13.95, 4.30, 15.60, '#585c57', { hide: true });      // Nível 3: caixote discreto (+1.30m -> pátio 5.55m)

    // 3) Pátio SW superior de concreto (y = 5.55 m, f_0133..f_0143)
    bx(-21.8, 0.0, 10.8, -13.8, 5.55, 14.5, C.concrete);
    // Palete de madeira vazio no chão à esquerda (f_0133, f_0135)
    bx(-19.4, 5.55, 12.6, -18.0, 5.70, 13.9, '#73583c', { ry: 0.12 });
    // Cercas metálicas corrugadas verde-azuladas com postes + arame farpado (f_0133..f_0141)
    wallSeg(-21.8, 14.55, -15.7, 14.55, 5.55, 7.65, 0.14, C.tealFence);
    wallSeg(-21.8, 12.6, -21.8, 14.55, 5.55, 7.65, 0.14, C.tealFence);
    // Fileira de barris coloridos (verde/amarelo/azul) + pneus pretos redondos em cima (f_0133..f_0141!)
    for (const [kx, kz, kc] of [
      [-19.8, 13.8, C.barrelGreen], [-19.0, 13.8, C.barrelYellow], [-18.2, 13.8, C.barrelYellow], [-17.4, 13.8, C.barrelYellow],
      [-21.1, 13.6, C.barrelBlue], [-21.1, 12.9, C.barrelGreen],
    ]) {
      props.push({ t: 'keg', x: kx, z: kz, y: 5.55, r: 0.36, h: 1.0, c: kc });
    }
    props.push({ t: 'keg', x: -18.6, z: 13.8, y: 6.55, r: 0.44, h: 0.28, c: '#232629' });
    props.push({ t: 'keg', x: -17.7, z: 13.8, y: 6.55, r: 0.44, h: 0.28, c: '#232629' });

    // Muro PO-2 ESCURO de 3,45 m com arame farpado ao longo dos Trilhos SW (Cam 4 & Cam 9!)
    sovietWallGLB(-35.45, 25.28, -35.11, 34.4, 'soviet-panel-dark.glb', 3.45);
    sovietWallGLB(-35.11, 34.4, -20.29, 33.77, 'soviet-panel-dark.glb', 3.45);
    sovietWallGLB(-20.29, 33.77, -10.0, 35.2, 'soviet-panel-dark.glb', 3.35);
    // Arame farpado no topo do muro PO-2 escuro nos trilhos SW (Cam 4 / v1 g_0068!)
    for (const [ax, az, bx2, bz2, wh] of [
      [-35.45, 25.28, -35.11, 34.4, 3.45],
      [-35.11, 34.4, -20.29, 33.77, 3.45],
      [-20.29, 33.77, -10.0, 35.2, 3.35],
    ]) {
      const len = Math.hypot(bx2 - ax, bz2 - az);
      const nPosts = Math.max(3, Math.round(len / 3.2));
      for (let i = 0; i <= nPosts; i++) {
        const t = i / nPosts;
        const px = ax + (bx2 - ax) * t, pz = az + (bz2 - az) * t;
        const py = groundH(px, pz) + wh;
        bx(px - 0.04, py, pz - 0.04, px + 0.04, py + 0.58, pz + 0.04, '#2a2f34', { cover: false });
      }
      const ym = (groundH(ax, az) + groundH(bx2, bz2)) * 0.5 + wh;
      wallSeg(ax, az, bx2, bz2, ym + 0.28, ym + 0.34, 0.05, '#3b4147');
      wallSeg(ax, az, bx2, bz2, ym + 0.50, ym + 0.56, 0.05, '#3b4147');
    }
    // Ourico antitanque (Czech hedgehog) na Rua Norte esquerda (Cam 6 / v1 f_0221!)
    {
      const hx = -4.2, hz = -33.2, hy = groundH(hx, hz);
      bx(hx - 0.85, hy + 0.55, hz - 0.08, hx + 0.85, hy + 0.72, hz + 0.08, '#363b40', { ry: 0.45, cover: true });
      bx(hx - 0.08, hy + 0.55, hz - 0.85, hx + 0.08, hy + 0.72, hz + 0.85, '#363b40', { ry: 0.45, cover: true });
      bx(hx - 0.09, hy,        hz - 0.09, hx + 0.09, hy + 1.35, hz + 0.09, '#2b3035', { ry: 0.2,  cover: true });
    }

    // Trilhos curvos finos e longos (curved-rails.glb em coords do mundo!)
    models.push({ src: ASSET + 'curved-rails.glb', x: 0, y: 0, z: 0, rot: 0, scale: 1, edges: false });

    // Caixotes de madeira ao fundo direito dos trilhos + Ponte Ferroviária
    const yCrSw = groundH(-12.5, 26.8);
    models.push({ src: ASSET + 'crate-wood.glb', x: -12.5, y: yCrSw - 0.05, z: 26.8, rot: 0.15, scale: [0.9, 0.9, 0.9], edges: false });
    models.push({ src: ASSET + 'crate-wood.glb', x: -10.3, y: yCrSw - 0.05, z: 26.4, rot: 0.15, scale: [0.9, 1.3, 0.9], edges: false });
    // (Viaduto ferroviario leste completo construido na Area 4 sobre pilares reais!)

    // --- 1G. Rua Norte (Oeste) — Fileira de Contêineres Corrugados, Caminhão Assentado, Montes de Neve (Cam 6!) ---
    // Fileira de 2 contêineres corrugados à esquerda na Rua Norte (Cam 6 — sem bloco cinza liso!)
    for (const [cx, cz, rot] of [[-10.2, -35.8, -0.08], [-3.4, -35.2, -0.06]]) {
      const cy = Math.min(groundH(cx - 2.5, cz), groundH(cx + 2.5, cz)) - 0.06;
      models.push({ src: ASSET + 'container-corrugated.glb', x: cx, y: cy, z: cz, rot, scale: 1.0, edges: false });
      bx(cx - 3.1, cy, cz - 1.25, cx + 3.1, cy + 2.65, cz + 1.25, '#8d9690', { ry: rot, hide: true });
    }
    // Caixotes baixos + ouriço à esquerda da Rua Norte (f_0221.jpg)
    const yCn = groundH(-12.5, -35.4);
    models.push({ src: ASSET + 'crate-wood.glb', x: -12.5, y: yCn - 0.08, z: -35.4, rot: -0.1, scale: [0.7, 0.56, 0.65], edges: false });
    bx(-13.3, yCn - 0.3, -36.1, -11.7, yCn + 1.15, -34.7, C.woodCrate, { ry: -0.1, hide: true, cover: true });
    props.push({ t: 'keg', x: -14.2, z: -35.8, y: groundH(-14.2, -35.8) - 0.04, r: 0.36, h: 1.0, c: C.barrelBlue });

    // Caminhão de lona assentado na cota MÍNIMA sob as 4 rodas (ZERO flutuação na Cam 6!)
    const yTrk = Math.min(groundH(-9.0, -27.5), groundH(-4.5, -26.2), groundH(-6.8, -26.9)) - 0.08;
    models.push({ src: ASSET + 'tarp-truck.glb', x: -6.8, y: yTrk, z: -26.9, rot: -0.18, scale: 1.0, edges: false });
    bx(-9.3, yTrk - 0.2, -28.1, -4.2, yTrk + 2.25, -25.7, C.olive, { ry: -0.18, hide: true });

    // Montes de neve orgânicos à direita junto ao Depósito (f_0221.jpg!)
    models.push({ src: ASSET + 'snow-drift.glb', x: -9.8, y: groundH(-9.8, -24.8) - 0.1, z: -24.8, rot: 0.3, scale: [1.1, 1.0, 1.0], edges: false });
    models.push({ src: ASSET + 'snow-drift.glb', x: -12.6, y: groundH(-12.6, -24.2) - 0.1, z: -24.2, rot: -0.5, scale: [0.9, 0.85, 0.9], edges: false });

    // --- 1H. Pinheiros ALTOS E ESGUIOS (15,5 m) & Bétulas Altas (13 m) + Mato Seco + Ouriços ---
    const tallPines = [
      [-34.5, -43.0, 1.05], [-23.5, -44.0, 1.15], [-13.5, -42.5, 1.0], [-4.0, -43.0, 1.1],
      [7.5, -40.5, 1.05], [16.5, -39.0, 1.15], [-29.0, -47.0, 1.2], [-18.0, -47.5, 1.15],
      [-40.0, -35.0, 1.1], [-46.0, -25.5, 1.15], [-52.0, -16.5, 1.1],
      // Fileira densa de pinheiros altos na borda oeste aberta (Cam 3 & Cam 8!)
      [-56.5, -10.0, 1.1], [-58.0, -2.0, 1.15], [-59.5, 5.5, 1.2], [-58.5, 14.0, 1.1],
      [-53.0, 22.5, 1.05], [-45.5, 25.5, 1.1], [-63.0, -6.0, 1.25], [-64.0, 9.0, 1.2],
      [-61.5, 19.0, 1.15], [-56.0, 28.0, 1.1], [-49.0, 28.5, 1.05], [-66.0, 2.0, 1.2],
      [-46.2, -14.2, 0.95], [-52.2, -6.5, 1.0], [-52.8, 13.8, 0.95], [-36.5, -33.0, 0.95],
      [-38.5, 38.0, 1.1], [-28.5, 38.5, 1.15], [-17.5, 39.0, 1.05], [-7.5, 39.0, 1.1],
    ];
    for (let i = 0; i < tallPines.length; i++) {
      const [px, pz, sc] = tallPines[i];
      const py = groundH(px, pz);
      models.push({ src: ASSET + 'pine-tall.glb', x: px, y: py - 0.25, z: pz, rot: i * 1.1, scale: sc, edges: false });
      if (px > -54 && pz > -39 && pz < 33) {
        bx(px - 0.26, py - 0.3, pz - 0.26, px + 0.26, py + 3.2, pz + 0.26, C.woodDark, { hide: true });
      }
    }
    const birches = [
      [-52.0, 7.5, 1.05], [-55.0, 15.0, 1.1], [-47.5, 18.5, 0.95], [-43.5, 21.5, 1.0],
      [-50.5, -18.5, 1.0], [-20.0, -43.5, 0.95], [-57.0, 1.5, 1.05],
    ];
    for (let i = 0; i < birches.length; i++) {
      const [px, pz, sc] = birches[i];
      models.push({ src: ASSET + 'autumn-birch.glb', x: px, y: groundH(px, pz) - 0.25, z: pz, rot: i * 1.7, scale: sc, edges: false });
    }
    const tufts = [
      [-36.5, -9.5], [-41.0, -5.5], [-43.5, 4.5], [-45.5, 11.5], [-33.0, -14.0],
      [-28.5, -15.5], [-29.0, 12.5], [-35.5, 17.5], [-22.5, -5.0], [-26.0, 4.0],
      [-48.0, 8.0], [-44.5, -12.0], [-30.0, -25.0], [-19.5, -26.0], [-25.0, 18.5],
    ];
    for (let i = 0; i < tufts.length; i++) {
      const [tx, tz] = tufts[i];
      models.push({ src: ASSET + 'dry-grass.glb', x: tx, y: groundH(tx, tz) - 0.04, z: tz, rot: i * 0.9, scale: 0.95 + (i % 3) * 0.15, edges: false });
    }
    const hedgehog = (hx, hz) => {
      const hy = groundH(hx, hz);
      for (const a of [0, 1.05, 2.1]) bx(hx - 0.65, hy + 0.1, hz - 0.09, hx + 0.65, hy + 0.35, hz + 0.09, C.metalDark, { ry: a, cover: true });
      bx(hx - 0.14, hy, hz - 0.14, hx + 0.14, hy + 1.05, hz + 0.14, C.metalDark, { cover: true });
    };
    hedgehog(-46.5, 10.0);
    hedgehog(-49.2, 4.5);
    hedgehog(-13.8, -32.2); // ouriço na entrada da Rua Norte (f_0221.jpg!)
  }

  // ============================================================
  // 2. ÁREA 2: DEPÓSITO DE MUNIÇÃO (REAL), RUA CENTRAL, BLINDADO NORTE, PASSARELA E ANEXO PROVISÓRIO
  //    Coordenadas locais (U, V) medidas na nuvem 3D COLMAP (v2), rot = -13,00 deg (-0.2269 rad)
  // ============================================================
  function buildArea2Munitions() {
    const RY = -0.2269;
    const CS = Math.cos(RY), SN = Math.sin(RY);
    const uv2xz = (u, v) => [CS * u + SN * v, -SN * u + CS * v];
    const uvBox = (u0, y0, v0, u1, y1, v1, c, extra) => {
      const cu = (u0 + u1) * 0.5, cv = (v0 + v1) * 0.5;
      const hu = Math.abs(u1 - u0) * 0.5, hv = Math.abs(v1 - v0) * 0.5;
      const [cx, cz] = uv2xz(cu, cv);
      const isHide = !!(extra && extra.hide);
      return bx(cx - hu, y0, cz - hv, cx + hu, y1, cz + hv, c, { ry: RY, ...extra });
    };
    const uvModel = (src, u, y, v, rotLocal = 0, scale = 1) => {
      const [x, z] = uv2xz(u, v);
      models.push({ src: ASSET + src, x, y, z, rot: RY + rotLocal, scale, edges: false });
    };
    // Usa 'screen' (textPlane limpo sem signBoard marrom!) para letreiros e cartazes fiéis
    const uvText = (u, y, v, w, h, bg, fg, text, rotLocal = 0, sub = '') => {
      const [x, z] = uv2xz(u, v);
      props.push({ t: 'screen', name: 'cs_lbl', x, y, z, w, h, bg, fg, text, ...(sub ? { sub } : {}), rot: RY + rotLocal });
    };
    const uvKeg = (u, y, v, c, r = 0.36, h = 1.0) => {
      const [x, z] = uv2xz(u, v);
      props.push({ t: 'keg', x, z, y, r, h, c });
    };
    const uvLight = (c, u, y, v, intensity, dist, kind) => {
      const [x, z] = uv2xz(u, v);
      area2Lights.push(kind ? [c, x, y, z, intensity, dist, kind] : [c, x, y, z, intensity, dist]);
    };
    const uvZebra = (u, y0, v, y1, alongV = true, step = 0.24) => {
      let idx = 0;
      for (let y = y0; y < y1 - 0.02; y += step) {
        const yt = Math.min(y + step, y1);
        const col = idx++ % 2 ? '#232629' : '#d6ae2e';
        if (alongV) uvBox(u - 0.04, y, v - 0.14, u + 0.04, yt, v + 0.14, col, { cover: false });
        else uvBox(u - 0.14, y, v - 0.04, u + 0.14, yt, v + 0.04, col, { cover: false });
      }
    };

    const Y_N = 3.81;      // Piso Salao Norte (Garagem) — SfM v2
    const Y_S = 5.46;      // Piso Salao Sul (Armazem) + Passarela — SfM v2
    const Y_CEIL = 8.75;   // Cobertura principal
    const C_TEAL = '#44625c';
    const C_WALL = '#5a605d';
    const C_WALL_EXT = '#aeb3ac';
    const C_CONC = '#61676c';
    const C_FLOOR_N = '#45494d';
    const C_FLOOR_S = '#4e4b45';
    const C_WOOD_PLANK = '#6b5036';
    const C_ROOF_IN = '#24282c';
    const C_BEAM = '#202428';
    const C_PIPE = '#423125';

    // Iluminacao interna mais sombria e contrastada (PointLights leves p/ Safari)
    uvLight('#ff6a1c', -6.2, Y_N + 2.2, -10.8, 7.5, 16, 'fire'); // Fogo do caminhao queimado
    uvLight('#ff4a22', -12.6, Y_N + 3.25, -8.5, 4.2, 9);          // Luz vermelha sobre porta Galpao Oeste
    uvLight('#ffb45a', -15.0, Y_N + 3.2, -8.4, 5.5, 8);           // Lampada quente do Galpao Oeste
    uvLight('#ffc070', -4.2, Y_N + 3.6, -16.2, 3.4, 10);          // Lampada quente Salao Norte
    uvLight('#ffb868', -8.4, Y_N + 3.5, -12.4, 2.6, 9);           // Lampada quente Salao Norte (fundo)
    uvLight('#ffc070', -5.6, Y_S + 2.5, -0.5,  2.8, 8);           // Lampada quente Escada N->S
    uvLight('#ffc27a', -5.4, Y_S + 2.8,  6.8,  3.2, 11);          // Lampada quente Salao Sul

    // ============================================================
    // 2A. SALÃO NORTE (Garagem do Caminhão em Chamas)
    //     Interno: U=[-11.3..+0.2], V=[-21.0..-2.3], Piso y=3.81m
    //     Externo: U=[-13.2..+1.95], V=[-21.6..-2.3] (contorno real do minimapa!)
    // ============================================================
    // Piso continuo de concreto (terreno abaixo rebaixado <= 3.53m!) + faixas brancas de garagem
    uvBox(-13.2, Y_N - 0.55, -21.6, 1.95, Y_N, -2.0, C_FLOOR_N);
    uvBox(-9.4, Y_N + 0.01, -19.2, -9.26, Y_N + 0.025, -5.0, '#cfd4d8', { cover: false });
    uvBox(-2.0, Y_N + 0.01, -19.2, -1.86, Y_N + 0.025, -5.0, '#cfd4d8', { cover: false });

    // Parede Norte (V=-21.6..-20.9) com PORTAO NORTE (U=-7.4..-2.2, y=3.81..7.80m, larg 5.2m)
    uvBox(-13.2, Y_N,  -21.6, -7.4, Y_CEIL + 0.65, -20.9, C_WALL_EXT);
    uvBox(-2.2,  Y_N,  -21.6,  1.95, Y_CEIL + 0.65, -20.9, C_WALL_EXT);
    uvBox(-7.4,  7.80, -21.6, -2.2, Y_CEIL + 0.65, -20.9, C_WALL_EXT);
    // Faixa teal interna na parede norte
    uvBox(-11.3, Y_N, -20.92, -7.4, Y_N + 2.25, -20.86, C_TEAL);
    uvBox(-2.2,  Y_N, -20.92,  0.2, Y_N + 2.25, -20.86, C_TEAL);
    // Grande porta de correr metalica cinza aberta a leste do portao (U=-2.1..+1.7, f_0001/f_0017!) + nervuras
    uvBox(-2.1, Y_N, -21.74, 1.7, 7.65, -21.60, '#5d656c');
    for (let gu = -1.6; gu <= 1.4; gu += 0.72) uvBox(gu - 0.04, Y_N + 0.1, -21.78, gu + 0.04, 7.60, -21.72, '#444b52');
    for (let gy = Y_N + 0.9; gy <= 7.2; gy += 0.95) uvBox(-2.05, gy - 0.04, -21.78, 1.65, gy + 0.04, -21.72, '#444b52');
    // Luz vermelha de aviso + luminaria acima da porta de correr (f_0001!)
    uvBox(-0.35, 7.82, -21.82, -0.05, 8.12, -21.62, '#d9382e', { cover: false });
    // Letreiro externo БОЕПРИПАСЫ limpo, sem caixa marrom, acima do portao norte!
    uvText(-4.8, 8.55, -21.68, 6.2, 0.95, C_WALL_EXT, '#8f2e2a', 'БОЕПРИПАСЫ', Math.PI);
    // Caixote de madeira em frente a porta de correr (f_0017!) + caixotes grandes no canto NW (mun_nw_porch!)
    uvBox(-0.85, Y_N - 0.04, -23.1, 0.45, Y_N + 1.15, -21.95, C.woodCrate, { cover: true });
    uvBox(-11.4, Y_N - 0.04, -24.0, -8.5, Y_N + 1.35, -22.0, '#6d553d', { cover: true });
    uvBox(-10.8, Y_N + 1.35, -23.7, -8.9, Y_N + 1.46, -22.2, C.snowBright, { cover: false });

    // Parede Leste do Salao Norte (U=+0.2..+1.95, V=-21.6..-2.0 — fachada para Rua Central)
    uvBox(0.2, 0.5, -21.6, 1.95, Y_CEIL + 0.65, -2.0, C_WALL);
    // Pintura 2 cores interna (teal ate +2.25m) + estrela vermelha + letreiro interno БОЕПРИПАСЫ (f_0037!)
    uvBox(0.14, Y_N, -20.9, 0.22, Y_N + 2.25, -2.3, C_TEAL);
    uvText(0.10, Y_N + 1.90, -13.2, 0.95, 0.72, C_TEAL, '#b8322c', '★', -Math.PI * 0.5);
    uvText(0.10, Y_N + 1.18, -13.2, 3.80, 0.62, C_TEAL, '#8f2e2a', 'БОЕПРИПАСЫ', -Math.PI * 0.5);
    // Cano grosso enferrujado horizontal no alto da parede leste (f_0037!)
    uvBox(-0.08, 7.05, -20.5, 0.20, 7.42, -2.6, C_PIPE, { cover: false });
    // Estantes metalicas vazadas (ammo-rack.glb) ao longo da parede leste!
    uvModel('ammo-rack.glb', -0.22, Y_N, -18.2, -Math.PI * 0.5, 1.0);
    uvModel('ammo-rack.glb', -0.22, Y_N,  -8.4, -Math.PI * 0.5, 1.0);
    uvModel('ammo-rack.glb', -0.22, Y_N,  -5.4, -Math.PI * 0.5, 1.0);
    uvBox(-0.62, Y_N, -19.5, 0.16, Y_N + 2.35, -16.9, C.metalDark, { hide: true, cover: true });
    uvBox(-0.62, Y_N,  -9.7, 0.16, Y_N + 2.35,  -4.1, C.metalDark, { hide: true, cover: true });

    // Parede Oeste do Salao Norte (U=-13.2..-11.3) com abertura para Galpao Oeste (V=-9.9..-7.1, h=2.85m!)
    uvBox(-13.2, Y_N, -21.6, -11.3, Y_CEIL + 0.65, -9.9, C_WALL);
    uvBox(-13.2, Y_N,  -7.1, -11.3, Y_CEIL + 0.65, -2.0, C_WALL);
    uvBox(-13.2, Y_N + 2.85, -9.9, -11.3, Y_CEIL + 0.65, -7.1, C_WALL);
    uvBox(-11.32, Y_N, -20.9, -11.24, Y_N + 2.25, -9.9, C_TEAL);
    uvBox(-11.32, Y_N,  -7.1, -11.24, Y_N + 2.25, -2.3, C_TEAL);
    // Faixas zebradas nos batentes da porta oeste (f_0057!) + estrela/letreiro + caixa verde militar
    uvZebra(-11.24, Y_N, -9.85, Y_N + 2.4, true);
    uvZebra(-11.24, Y_N, -7.15, Y_N + 2.4, true);
    uvText(-11.20, Y_N + 1.92, -11.6, 0.90, 0.72, C_TEAL, '#c4322b', '★', Math.PI * 0.5);
    uvText(-11.20, Y_N + 1.22, -11.6, 3.30, 0.58, C_TEAL, '#942e2a', 'БОЕПРИПАСЫ', Math.PI * 0.5);
    // Cano grosso enferrujado horizontal na parede oeste (f_0057!)
    uvBox(-11.28, 7.05, -20.5, -11.00, 7.42, -2.6, C_PIPE, { cover: false });
    // Estantes vazadas + caixa de reabastecimento verde na parede oeste (f_0029/f_0057!)
    uvModel('ammo-rack.glb', -10.85, Y_N, -17.6, Math.PI * 0.5, 1.0);
    uvModel('ammo-rack.glb', -10.85, Y_N, -14.8, Math.PI * 0.5, 1.0);
    uvBox(-11.22, Y_N, -19.0, -10.45, Y_N + 2.35, -13.4, C.metalDark, { hide: true, cover: true });
    uvBox(-11.20, Y_N, -6.2, -9.95, Y_N + 1.05, -4.4, '#3d5440', { cover: true }); // caixa verde militar f_0057!
    uvBox(-11.22, Y_N + 0.95, -6.2, -9.93, Y_N + 1.08, -4.4, '#d4a636', { cover: false });

    // Teto + vigas metalicas transversais + luminarias do Salao Norte (f_0037/f_0057!)
    uvBox(-13.2, Y_CEIL, -21.6, 1.95, Y_CEIL + 0.45, -2.0, C_ROOF_IN);
    uvBox(-13.1, Y_CEIL + 0.45, -21.5, 1.85, Y_CEIL + 0.65, -2.1, C.snowBright);
    for (let bv = -19.5; bv <= -3.5; bv += 3.2) {
      uvBox(-11.3, Y_CEIL - 0.55, bv - 0.18, 0.2, Y_CEIL, bv + 0.18, C_BEAM, { cover: false });
    }
    // Luzes vermelhas de emergencia nas paredes internas (f_0029/f_0045!)
    uvBox(-2.8, Y_N + 3.4, -2.35, -2.4, Y_N + 3.7, -2.22, '#e04030', { flat: true, cover: false });
    uvBox(-11.26, Y_N + 3.2, -8.7, -11.16, Y_N + 3.5, -8.3, '#e04030', { flat: true, cover: false });

    // CAMINHÃO MILITAR QUEIMADO EM CHAMAS no centro do Salão Norte (f_0037..f_0057!)
    uvModel('burned-truck.glb', -6.0, Y_N, -10.5, 2.55, 1.0);
    uvBox(-7.4, Y_N, -13.1, -4.5, Y_N + 2.35, -7.8, '#282522', { hide: true, cover: true });

    // ============================================================
    // 2B. GALPÃO METÁLICO OESTE + ESCADA OESTE (f_0081 / f_0085!)
    //     Contorno real: U=[-16.8..-13.2], V=[-11.5..-5.8], Piso y=3.81m
    // ============================================================
    uvBox(-16.8, Y_N - 0.55, -11.5, -13.1, Y_N, -5.8, C_FLOOR_N);
    // Paredes corrugadas laterais (mais escuras e contrastadas como no v2 f_0081!) + teto nevado
    uvBox(-16.8, Y_N, -11.65, -13.1, Y_N + 4.25, -11.35, '#485057');
    uvBox(-16.8, Y_N,  -5.95, -13.1, Y_N + 4.25,  -5.65, '#485057');
    // Nervuras corrugadas internas/externas (f_0081!)
    for (let ru = -16.5; ru <= -13.4; ru += 0.45) {
      uvBox(ru - 0.04, Y_N, -11.36, ru + 0.04, Y_N + 4.15, -11.30, '#50585e', { cover: false });
      uvBox(ru - 0.04, Y_N,  -6.00, ru + 0.04, Y_N + 4.15,  -5.94, '#50585e', { cover: false });
    }
    uvBox(-16.8, Y_N + 4.10, -11.65, -13.1, Y_N + 4.42, -5.65, '#596269');
    uvBox(-16.7, Y_N + 4.42, -11.55, -13.2, Y_N + 4.62, -5.75, C.snowBright);
    // Portal metalico externo corrugado (U=-16.8, f_0085!)
    uvBox(-16.95, Y_N + 3.05, -11.65, -16.65, Y_N + 4.42, -5.65, '#8c969e');
    uvBox(-16.95, Y_N, -11.65, -16.65, Y_N + 3.10, -10.0, '#8c969e');
    uvBox(-16.95, Y_N,  -7.00, -16.65, Y_N + 3.10, -5.65, '#8c969e');
    // Racks de projeteis de artilharia a esquerda/norte (V=-10.90, f_0081/f_0085!)
    uvModel('shell-rack.glb', -14.85, Y_N, -10.92, 0, 1.0);
    uvBox(-16.25, Y_N, -11.30, -13.45, Y_N + 2.25, -10.52, '#485742', { hide: true, cover: true });
    // Pilha realista de paletes de madeira a direita/sul (V=-6.55, f_0081!)
    for (let pi = 0; pi < 8; pi++) {
      const py = Y_N + pi * 0.17;
      uvBox(-15.1, py, -7.15, -13.4, py + 0.11, -6.02, pi % 2 ? '#785a3d' : '#664c33', { cover: pi < 6 });
    }
    // Detalhes reais do Galpao Oeste (v2 f_0081): tubulacao vertical/teto, 2 luminarias, placa amarela e radinho!
    uvBox(-13.40, Y_N,        -10.35, -13.24, Y_N + 3.95, -10.18, '#2b3035', { cover: false }); // cano vertical esq.
    uvBox(-13.40, Y_N + 3.72, -10.35, -13.24, Y_N + 3.88,  -7.20, '#2b3035', { cover: false }); // cano horizontal teto
    uvBox(-13.34, Y_N + 3.30,  -8.15, -13.18, Y_N + 3.58,  -7.85, '#ff7828', { flat: true, cover: false }); // luminaria redonda laranja
    uvBox(-13.32, Y_N + 2.86,  -8.90, -13.18, Y_N + 3.04,  -8.45, '#3b4147', { cover: false }); // luminaria retangular sobre porta
    uvBox(-13.34, Y_N + 1.38,  -6.85, -13.26, Y_N + 1.98,  -6.35, '#d4a62a', { cover: false }); // placa amarela parede sul
    uvBox(-14.45, Y_N + 1.36,  -6.55, -14.12, Y_N + 1.56,  -6.35, '#7c8288', { cover: false }); // radinho cinza sobre paletes
    uvText(-13.26, Y_N + 2.25, -6.95, 0.72, 0.42, '#dedad0', '#2b2d30', 'ОПАСНО', -Math.PI * 0.5);
    // Escada de concreto Oeste (10 degraus baixos de 0.163m -> sobe de pe de 3.81m ate 5.44m!) + muretas laterais (f_0085!)
    for (let i = 0; i < 10; i++) {
      const u1 = -16.4 - i * 0.30, u0 = u1 - 0.34;
      const yTop = Y_N + (i + 1) * ((5.44 - Y_N) / 10);
      uvBox(u0, Y_N - 0.35, -9.95, u1, yTop, -7.05, C_CONC);
    }
    uvBox(-19.6, Y_N - 0.2, -10.35, -16.6, 5.75, -9.95, '#969c9f'); // mureta lateral norte f_0085
    uvBox(-19.6, Y_N - 0.2,  -7.05, -16.6, 5.75, -6.65, '#969c9f'); // mureta lateral sul f_0085

    // ============================================================
    // 2C. PAREDE DIVISÓRIA N/S + ESCADA INTERNA N→S (f_0111!)
    //     V=[-2.3..+1.0], U=[-7.3..-3.9] (larg 3.4m), sobe 3.81 -> 5.46m
    // ============================================================
    uvBox(-13.2, Y_N, -2.4, -7.3, Y_CEIL + 0.65, 1.1, C_WALL);
    uvBox(-3.9,  Y_N, -2.4,  1.95, Y_CEIL + 0.65, 1.1, C_WALL);
    uvBox(-7.3,  Y_CEIL - 0.05, -2.4, -3.9, Y_CEIL + 0.65, 1.1, C_ROOF_IN);
    // Modelo fiel stairs-ns.glb (calha dupla central + corrimoes laterais!) + colisoes de degrau invisiveis
    uvModel('stairs-ns.glb', -5.6, Y_N, -0.65, 0, 1.0);
    for (let i = 0; i < 10; i++) {
      const v0 = -2.30 + i * 0.33, v1 = v0 + 0.36;
      const yTop = Y_N + (i + 1) * ((Y_S - Y_N) / 10);
      uvBox(-7.28, Y_N - 0.2, v0, -3.92, yTop, v1, C_CONC, { hide: true });
    }
    // Cartaz de propaganda sovietica na parede direita (oeste) da escada (f_0111!)
    uvText(-7.24, Y_N + 2.75, -0.25, 1.25, 1.65, '#8a2521', '#eee6d2', 'СЛАВА', Math.PI * 0.5, 'ТРУДУ');
    // Mural horizontal visivel no topo/fundo da escada (f_0111!)
    uvText(-5.6, Y_S + 2.15, 12.68, 4.4, 0.72, '#3a342c', '#e6c678', 'СКЛАД БОЕПРИПАСОВ', Math.PI);

    // ============================================================
    // 2D. SALÃO SUL (Armazém de Munição) + SAÍDA OESTE + PORTA COFRE
    //     Interno: U=[-11.1..+0.2], V=[+1.0..+12.8], Piso y=5.46m, Teto 8.80m
    //     Corredor Saida Oeste: U=[-16.8..-11.1], V=[+2.3..+6.8] (f_0125 / f_0145 / f_0148!)
    // ============================================================
    // Piso continuo de concreto (terreno abaixo <= 4.73m!)
    uvBox(-17.4, Y_S - 0.65, 0.8, 1.95, Y_S, 14.2, C_FLOOR_S);
    // Passadicos de tabuas/paletes finos no chao (f_0117/f_0125/f_0153!)
    for (let k = 0; k < 6; k++) {
      uvBox(-9.4 + k * 0.42, Y_S + 0.005, 5.2, -9.08 + k * 0.42, Y_S + 0.04, 11.4, k % 2 ? C_WOOD_PLANK : '#6c5137', { cover: false });
    }
    for (let k = 0; k < 5; k++) {
      uvBox(-4.6 + k * 0.42, Y_S + 0.005, 6.4, -4.28 + k * 0.42, Y_S + 0.04, 11.2, k % 2 ? '#6c5137' : C_WOOD_PLANK, { cover: false });
    }
    for (let k = 0; k < 4; k++) {
      uvBox(-3.6, Y_S + 0.005, 3.0 + k * 0.42, -0.8, Y_S + 0.04, 3.32 + k * 0.42, C_WOOD_PLANK, { cover: false });
    }

    // Parede Sul do Salao Sul (V=+12.8..+14.2) + janela/abertura fechada + faixa teal
    uvBox(-13.2, 0.25, 12.8, 1.95, Y_CEIL + 0.65, 14.2, C_WALL);
    uvBox(-11.1, Y_S, 12.74, 0.2, Y_S + 1.85, 12.82, C_TEAL);

    // Parede Leste do Salao Sul (U=+0.2..+1.95, V=+1.0..+14.2) com abertura da PORTA COFRE (V=+7.6..+9.5, y=5.46..8.15m!)
    uvBox(0.2, 0.5, 1.0,  1.95, Y_CEIL + 0.65, 7.6, C_WALL);
    uvBox(0.2, 0.5, 9.5,  1.95, Y_CEIL + 0.65, 14.2, C_WALL);
    uvBox(0.2, 8.15, 7.6, 1.95, Y_CEIL + 0.65, 9.5, C_WALL);
    uvBox(0.2, 0.5, 7.6,  1.95, Y_S, 9.5, C_WALL); // base abaixo da soleira da passarela
    // Faixa teal interna parede leste
    uvBox(0.14, Y_S, 1.1, 0.22, Y_S + 1.85, 7.6, C_TEAL);
    uvBox(0.14, Y_S, 9.5, 0.22, Y_S + 1.85, 12.8, C_TEAL);
    // PORTA COFRE BLINDADA (vault-door.glb) aberta para a esquerda (norte) + detalhes de f_0161!
    uvModel('vault-door.glb', 0.04, Y_S, 6.62, -Math.PI * 0.5, 1.0);
    uvBox(-0.10, Y_S, 5.75, 0.16, Y_S + 2.65, 7.50, '#5c5947', { hide: true, cover: true });
    uvZebra(0.12, Y_S, 9.55, Y_S + 1.25, true); // faixa zebrada canto direito do batente (f_0161!)
    uvText(0.10, Y_S + 1.48, 10.15, 0.66, 0.34, '#dfd9cc', '#9c2824', 'РЕМОНТ', -Math.PI * 0.5);
    uvBox(-0.04, Y_S + 0.92, 10.62, 0.14, Y_S + 1.52, 10.80, '#a62622', { cover: false }); // extintor vermelho f_0161!
    uvBox(-1.15, Y_S, 11.4, 0.14, Y_S + 2.18, 12.65, '#4c3e32', { cover: true }); // armario escuro canto SE f_0161!
    // Estantes vazadas na parede leste ao norte da porta cofre (f_0117/f_0153/f_0161!)
    uvModel('ammo-rack.glb', -0.25, Y_S, 4.15, -Math.PI * 0.5, 1.0);
    uvModel('ammo-rack.glb', -0.25, Y_S, 1.90, -Math.PI * 0.5, 0.72);
    uvBox(-0.62, Y_S, 1.15, 0.14, Y_S + 2.35, 5.50, C.metalDark, { hide: true, cover: true });

    // Parede Oeste do Salao Sul (U=-13.2..-11.1) com abertura larga para CORREDOR DA SAÍDA OESTE (V=+2.3..+6.8!)
    uvBox(-13.2, Y_S, 1.0, -11.1, Y_CEIL + 0.65, 2.3, C_WALL);
    uvBox(-13.2, 0.25, 6.8, -11.1, Y_CEIL + 0.65, 14.2, C_WALL);
    // Estante vazada na parede oeste sul (f_0125!) + bancada/painel ao norte
    uvModel('ammo-rack.glb', -10.65, Y_S, 9.6, Math.PI * 0.5, 1.0);
    uvBox(-11.05, Y_S, 8.2, -10.25, Y_S + 2.35, 11.0, C.metalDark, { hide: true, cover: true });
    uvBox(-10.8, Y_S, 1.15, -7.8, Y_S + 0.95, 2.15, '#594230', { cover: true }); // bancada baixa norte (f_0125!)
    uvText(-9.3, Y_S + 1.85, 1.14, 2.1, 0.95, '#252a2e', '#d6dde2', 'ПЛАН', 0); // quadro negro parede norte (f_0125!)

    // CORREDOR DA SAÍDA OESTE (U=-17.5..-11.1, V=+0.6..+8.8, corredor interno V=+2.3..+6.8, f_0145 & f_0148!)
    uvBox(-17.5, Y_S, 0.6, -11.1, Y_CEIL + 0.65, 2.3, '#c3c2ba'); // parede norte tijolo/concreto claro
    uvBox(-17.5, Y_S, 6.8, -11.1, Y_CEIL + 0.65, 8.8, '#c3c2ba'); // parede sul tijolo/concreto claro
    // Fachada externa Oeste (U=-17.6..-16.6) com PORTA LARGA DE SAIDA (V=3.1..6.0, y=5.46..8.20m!)
    uvBox(-17.6, Y_S, 0.6, -16.6, Y_CEIL + 0.65, 3.1, '#c5c4bc');
    uvBox(-17.6, Y_S, 6.0, -16.6, Y_CEIL + 0.65, 8.8, '#c5c4bc');
    uvBox(-17.6, 8.20, 3.1, -16.6, Y_CEIL + 0.65, 6.0, '#c5c4bc');
    // Moldura metalica escura da porta + placa vermelha externa ТОЛЬКО + sacos de areia externos (f_0145!)
    uvBox(-17.65, Y_S, 2.95, -17.52, 8.25, 3.12, '#4a5258', { cover: false });
    uvBox(-17.65, Y_S, 5.98, -17.52, 8.25, 6.15, '#4a5258', { cover: false });
    uvBox(-17.65, 8.15, 2.95, -17.52, 8.32, 6.15, '#4a5258', { cover: false });
    uvText(-17.68, Y_S + 2.15, 7.42, 2.05, 0.60, '#9c2d29', '#f2eee4', 'ТОЛЬКО', -Math.PI * 0.5, 'ПО ПРОПУСКАМ');
    const [sb1x, sb1z] = uv2xz(-18.15, 6.25);
    const [sb2x, sb2z] = uv2xz(-18.15, 8.65);
    sandbagGLB(sb1x, sb1z, sb2x, sb2z, Y_S - 0.12, 0.92);
    // Estantes vazadas nos DOIS lados do corredor da Saida Oeste (f_0148!)
    uvModel('ammo-rack.glb', -14.2, Y_S, 2.68, 0, 1.0);
    uvModel('ammo-rack.glb', -14.2, Y_S, 6.42, Math.PI, 1.0);
    uvBox(-15.5, Y_S, 2.32, -12.9, Y_S + 2.35, 3.04, C.metalDark, { hide: true, cover: true });
    uvBox(-15.5, Y_S, 6.06, -12.9, Y_S + 2.35, 6.78, C.metalDark, { hide: true, cover: true });

    // Teto + vigas do Salao Sul e Corredor Saida Oeste
    uvBox(-13.2, Y_CEIL, 1.0, 1.95, Y_CEIL + 0.45, 14.2, C_ROOF_IN);
    uvBox(-13.1, Y_CEIL + 0.45, 1.1, 1.85, Y_CEIL + 0.65, 14.1, C.snowBright);
    uvBox(-17.6, Y_CEIL, 0.6, -13.1, Y_CEIL + 0.45, 8.8, C_ROOF_IN);
    uvBox(-17.5, Y_CEIL + 0.45, 0.7, -13.2, Y_CEIL + 0.65, 8.7, C.snowBright);
    for (let bv = 2.8; bv <= 11.8; bv += 3.0) {
      uvBox(-11.1, Y_CEIL - 0.45, bv - 0.16, 0.2, Y_CEIL, bv + 0.16, C_BEAM, { cover: false });
    }

    // ============================================================
    // 2E. PASSARELA METÁLICA ELEVADA (VAZADA!) — U=[+1.95..+10.2], V=[+7.6..+9.5], y=5.46m
    //     Visual gradeado + guarda-corpo tubular fino (skybridge-metal.glb); colisao 100% invisivel (hide:true)!
    // ============================================================
    uvModel('skybridge-metal.glb', 6.08, Y_S, 8.55, 0, 1.0);
    uvBox(1.85, Y_S - 0.12, 7.60, 10.30, Y_S, 9.50, C.metalMid, { hide: true }); // piso solido invisivel
    uvBox(2.05, Y_S, 7.56, 10.10, Y_S + 0.88, 7.72, C.metalMid, { hide: true, cover: true }); // guarda-corpo N (tiro passa por cima!)
    uvBox(2.05, Y_S, 9.38, 10.10, Y_S + 0.88, 9.54, C.metalMid, { hide: true, cover: true }); // guarda-corpo S

    // ============================================================
    // 2F. FACHADA LESTE DO DEPÓSITO + RUA CENTRAL + MURETAS TRANSVERSAIS
    // ============================================================
    // Pintura 2 cores externa na Fachada Leste (Rua Central, f_0217/f_0225!)
    uvBox(1.92, 1.2, -21.6, 2.00, 4.15, 14.2, C_TEAL, { cover: false });
    // Janelas/venezianas metalicas + canos verticais na fachada leste (f_0217/f_0225!)
    for (const jv of [-17.5, -11.5, -5.0, 2.8, 11.2]) {
      uvBox(1.94, 4.9, jv - 1.1, 2.06, 6.5, jv + 1.1, '#414950', { cover: false });
      uvBox(1.96, 2.0, jv - 0.9, 2.06, 3.5, jv + 0.9, '#394148', { cover: false });
    }
    for (const pv of [-15.2, -8.2, -1.2, 5.2]) {
      uvBox(1.94, 1.5, pv - 0.08, 2.12, 8.6, pv + 0.08, '#363c42', { cover: false });
    }
    // Mureta de sacos de areia nevados na base da fachada leste sob a passarela (f_0217!)
    const [sbe1x, sbe1z] = uv2xz(2.38, 1.5);
    const [sbe2x, sbe2z] = uv2xz(2.38, 7.4);
    sandbagGLB(sbe1x, sbe1z, sbe2x, sbe2z, groundH(sbe1x, sbe1z) - 0.06, 1.05);
    const [sbe3x, sbe3z] = uv2xz(2.38, 7.4);
    const [sbe4x, sbe4z] = uv2xz(2.38, 13.2);
    sandbagGLB(sbe3x, sbe3z, sbe4x, sbe4z, groundH(sbe3x, sbe3z) - 0.06, 1.05);

    // 3 muretas/divisorias transversais reais da Rua Central (minimapa + nuvem 3D + f_0169/f_0225!)
    uvBox(1.95, 3.1, -14.95, 5.30, 5.45, -14.70, '#465e58', { cover: true }); // wall_mid_n1
    uvBox(10.2, 3.1, -14.95, 13.7, 5.45, -14.70, '#465e58', { cover: true }); // wall_mid_n2
    uvBox(1.95, 1.6,   0.45, 5.25, 3.85,   0.65, '#465e58', { cover: true }); // wall_mid_c (f_0169/f_0225!)

    // ============================================================
    // 2G. BLINDADO NORTE (BTR-80) + CONTÊINER NORTE (f_0001..f_0017!)
    // ============================================================
    const [btrX, btrZ] = uv2xz(6.8, -24.6);
    const yBtr = groundH(btrX, btrZ);
    // Escala calibrada contra v2 f_0001/f_0005 (BTR-80 real ~8.0m x 3.1m x 2.8m com torre!)
    uvModel('btr-north.glb', 6.6, yBtr - 0.04, -24.2, 0.24, 1.16);
    uvBox(4.85, yBtr, -28.5, 8.65, yBtr + 2.60, -20.6, C.oliveDark, { hide: true, cover: true });

    // Fundo Norte alem do limite (100% conforme v2 f_0169: muro PO-2 continuo + encosta rochosa nevada + pinheiros!)
    sovietWallGLB(15.0, -34.0, 34.0, -30.5, 'soviet-panel-light.glb', 2.8);
    sovietWallGLB(34.0, -30.5, 53.30, -12.11, 'soviet-panel-light.glb', 2.8);
    for (const [rx, rz, rw, rh, rd] of [
      [-8.0, -48.0, 14.0, 11.5, 8.0],
      [ 8.0, -46.5, 16.0, 14.0, 9.0],
      [25.0, -43.5, 18.0, 16.5, 9.5],
      [41.0, -37.0, 16.0, 15.0, 9.0],
    ]) {
      const ry = groundH(rx, rz);
      bx(rx - rw * 0.5, ry - 1.5, rz - rd * 0.5, rx + rw * 0.5, ry + rh, rz + rd * 0.5, '#595550', { cover: false });
      bx(rx - rw * 0.44, ry + rh, rz - rd * 0.44, rx + rw * 0.44, ry + rh + 0.55, rz + rd * 0.44, C.snowBright, { cover: false });
    }
    for (const [tx, tz, sc, birch] of [
      [-12.0, -43.5, 1.10, false], [-5.5, -42.0, 1.20, false], [ 1.5, -40.5, 1.15, false],
      [  7.5, -41.5, 1.25, false], [13.5, -40.0, 1.10, true],  [19.0, -39.5, 1.20, false],
      [ 25.5, -37.5, 1.15, false], [31.0, -35.5, 1.05, true],  [37.0, -33.0, 1.15, false],
      [  4.0, -48.5, 1.35, false], [16.0, -47.0, 1.30, false], [28.0, -44.0, 1.25, false],
    ]) {
      const ty = groundH(tx, tz);
      models.push({ src: ASSET + (birch ? 'autumn-birch.glb' : 'pine-tall.glb'), x: tx, y: ty + 1.5, z: tz, rot: tx * 0.4, scale: sc, edges: false });
    }

    // ============================================================
    // 3. ÁREA 3 — ANEXO REAL (ARMAZÉM 1F, GARAGEM SUL, ESCADAS, 2º ANDAR),
    //             TERRAÇO / PLATAFORMA SUDESTE E LAGO CONGELADO (v3 SfM — R2)
    // ============================================================
    const Y_WH = 2.40;       // Armazem 1F (medido v3: 2.44m)
    const Y_WH_CEIL = 6.50;  // Teto Armazem 1F (nuvem p95: 6.44m)
    const Y_GAR = 0.80;      // Garagem Sul nivel inferior (medido v3: 0.87m)
    const Y_GAR_CEIL = 5.15; // Forro Garagem sob Terraco SE (5.46m)
    const Y_2F = 5.46;       // 2o Andar + Passarela + Terraco SE (medido v3: 5.46..5.53m)
    const Y_2F_CEIL = 8.70;  // Teto 2o Andar (nuvem p50-p95: 8.55..8.88m)
    const C_CORR = '#7b838b';      // Telha metalica corrugada externa (fachada N/L Anexo)
    const C_CORR_IN = '#373d43';   // Metal escuro interno Armazem/Garagem (f_0046/f_0071!)
    const C_2F_WALL = '#c2c5c7';   // Concreto pintado claro superior 2F (f_0161..f_0201)
    const C_2F_LOW = '#495851';    // Lambril verde-acinzentado escuro inferior 2F
    const C_GRATE = '#343a40';     // Grade metalica escura (piso Armazem + passarela Terraco SE)
    const C_ORANGE = '#c98229';    // Meia-parede amarelo-alaranjada Armazem/Garagem (f_0046..f_0071)

    // --- 3A. FACHADA OESTE DO ANEXO (detalhes validados Area 2 + PORTA REAL DA PASSARELA!) ---
    {
      const [axX, axZ] = uv2xz(13.2, -5.0);
      const yAx = groundH(axX, axZ);
      uvText(13.62, yAx + 3.45, -4.6, 6.8, 1.10, C_WALL_EXT, '#942e2a', 'СКЛАД: БОЕПРИПАСЫ', -Math.PI * 0.5);
      const [stX, stZ] = uv2xz(12.8, -8.9);
      const ySt = groundH(stX, stZ);
      uvBox(13.58, ySt + 0.72, -9.85, 13.76, ySt + 3.02, -8.05, '#586067');
      for (let s = 0; s < 4; s++) {
        const su0 = 11.7 + s * 0.48, sy1 = ySt + 0.22 + s * 0.20;
        uvBox(su0, ySt - 0.25, -10.2, 13.68, sy1, -7.7, '#7c848b');
        uvBox(su0 + 0.02, sy1, -10.16, su0 + 0.48, sy1 + 0.04, -7.74, '#dce6f0', { cover: false });
      }
      uvBox(13.52, yAx, -6.2, 13.68, yAx + 2.1, -6.02, '#2d3236', { cover: false });
      uvBox(13.52, yAx, -5.3, 13.68, yAx + 2.1, -5.12, '#2d3236', { cover: false });
      uvBox(11.9, yAx - 0.05, -3.7, 13.6, yAx + 0.12, -0.1, C.woodCrate, { cover: false });
      const kCols = [C.barrelYellow, C.barrelBlue, C.barrelGreen, C.barrelYellow];
      for (let i = 0; i < 4; i++) {
        uvKeg(13.15, yAx + 0.12, -3.2 + i * 0.85, kCols[i]);
        uvKeg(12.35, yAx + 0.12, -3.2 + i * 0.85, kCols[(i + 2) % 4]);
      }
    }
    {
      uvBox(10.02, 7.95, 1.5, 10.22, 8.22, 13.5, '#464d54', { cover: false });
      uvBox(10.02, 2.0, 12.8, 10.22, 8.15, 13.1, '#464d54', { cover: false });
      for (const vv of [2.5, 4.2, 5.8]) {
        uvBox(10.05, 6.8, vv - 0.55, 10.22, 7.55, vv + 0.55, '#33393f', { cover: false });
      }
      uvBox(10.12, 4.35, 3.8, 10.22, 5.35, 4.8, '#e88a30', { cover: false });
      uvBox(10.12, 1.2, 0.3, 10.22, 3.6, 14.9, C_TEAL, { cover: false });
      uvBox(10.04, 2.05, 4.2, 10.22, 3.55, 6.2, '#3c444b', { cover: false });
      const [sba1x, sba1z] = uv2xz(9.72, 2.2);
      const [sba2x, sba2z] = uv2xz(9.72, 11.8);
      sandbagGLB(sba1x, sba1z, sba2x, sba2z, groundH(sba1x, sba1z) - 0.04, 1.05);
    }

    // --- 3B. ANEXO TÉRREO NORTE — ARMAZÉM (U=13.7..31.8, V=-14.8..-0.2, y=2.40m, teto 6.50m) ---
    // Piso do Armazem (concreto lateral + passarela central gradeada escura)
    uvBox(13.7, 1.65, -14.8, 31.8, Y_WH, -3.2, '#575c61');
    uvBox(13.7, 1.65, -3.2, 27.4, Y_WH, -0.2, '#696e73');
    uvBox(30.6, 1.65, -3.2, 31.8, Y_WH, -0.2, '#696e73');
    uvBox(19.6, Y_WH - 0.02, -13.5, 30.8, Y_WH + 0.03, -2.6, C_GRATE, { cover: false });
    // Teto completo do Armazem Norte (fechado sem frestas ate a diagonal NE!)
    uvBox(13.7, Y_WH_CEIL, -14.8, 22.8, Y_WH_CEIL + 0.35, -9.8, C_CORR_IN);
    uvBox(13.7, Y_WH_CEIL, -9.8, 15.3, Y_WH_CEIL + 0.35, -0.2, C_CORR_IN);
    uvBox(18.9, Y_WH_CEIL, -9.8, 22.8, Y_WH_CEIL + 0.35, -0.2, C_CORR_IN);
    uvBox(22.6, Y_WH_CEIL, -12.6, 26.8, Y_WH_CEIL + 0.35, -0.2, C_CORR_IN);
    uvBox(26.6, Y_WH_CEIL, -9.8,  31.8, Y_WH_CEIL + 0.35, -0.2, C_CORR_IN);
    uvBox(13.8, Y_WH_CEIL + 0.35, -14.7, 22.7, Y_WH_CEIL + 0.55, -9.9, C.snowBright, { cover: false });
    uvBox(13.8, Y_WH_CEIL + 0.35, -9.9, 15.3, Y_WH_CEIL + 0.55, -0.3, C.snowBright, { cover: false });
    uvBox(18.9, Y_WH_CEIL + 0.35, -9.9, 22.7, Y_WH_CEIL + 0.55, -0.3, C.snowBright, { cover: false });
    uvBox(22.7, Y_WH_CEIL + 0.35, -12.4, 26.7, Y_WH_CEIL + 0.55, -0.3, C.snowBright, { cover: false });
    uvBox(26.7, Y_WH_CEIL + 0.35, -9.6,  31.7, Y_WH_CEIL + 0.55, -0.3, C.snowBright, { cover: false });
    // Vigas de aco escuras no teto do Armazem (f_0046/f_0141!)
    for (const bv of [-12.0, -9.0]) {
      uvBox(14.2, Y_WH_CEIL - 0.24, bv - 0.12, 31.2, Y_WH_CEIL, bv + 0.12, '#2d3237', { cover: false });
    }
    for (const bv of [-6.0, -3.0]) {
      uvBox(19.0, Y_WH_CEIL - 0.24, bv - 0.12, 31.2, Y_WH_CEIL, bv + 0.12, '#2d3237', { cover: false });
    }
    // Parede Oeste Armazem (externa cinza, interna metal escuro)
    uvBox(13.7, 1.5, -14.8, 14.15, Y_WH_CEIL + 0.35, -0.2, C_WALL_EXT);
    uvBox(14.15, Y_WH, -14.3, 14.24, Y_WH_CEIL, -0.2, C_CORR_IN, { cover: false });
    // Parede Norte Armazem (V=-14.8..-14.3, U=13.7..22.2) com PORTA NORTE ABERTA em U=16.2..18.8 (f_0036!)
    uvBox(13.7, 1.5, -14.8, 16.2, Y_WH_CEIL + 0.35, -14.3, C_CORR);
    uvBox(18.8, 1.5, -14.8, 22.2, Y_WH_CEIL + 0.35, -14.3, C_CORR);
    uvBox(16.2, Y_WH + 2.55, -14.8, 18.8, Y_WH_CEIL + 0.35, -14.3, C_CORR);
    // Revestimento interno escuro da parede norte
    uvBox(14.2, Y_WH, -14.32, 16.2, Y_WH_CEIL, -14.24, C_CORR_IN, { cover: false });
    uvBox(18.8, Y_WH, -14.32, 22.0, Y_WH_CEIL, -14.24, C_CORR_IN, { cover: false });
    // Marquise metalica + batentes amarelo(E)/verde(D) + rampa suave na porta norte (f_0036!)
    uvBox(15.7, Y_WH + 2.55, -15.5, 19.3, Y_WH + 2.75, -14.75, '#464d54', { cover: false });
    uvBox(15.75, Y_WH + 2.75, -15.45, 19.25, Y_WH + 2.86, -14.8, C.snowBright, { cover: false });
    uvBox(18.58, Y_WH, -14.82, 18.82, Y_WH + 2.52, -14.30, '#bfa132', { cover: false }); // esquerda olhando do norte (+U)
    uvBox(16.18, Y_WH, -14.82, 16.42, Y_WH + 2.52, -14.30, '#3e5c45', { cover: false }); // direita olhando do norte (-U)
    uvBox(15.8, 1.70, -16.2, 19.2, 2.24, -15.3, '#6e7378');
    uvBox(15.8, 1.70, -15.3, 19.2, Y_WH, -14.5, '#767b80');
    // Lixeira preta a ESQUERDA (+U) + 2 barris (verde/branco e azul) sobre palete a DIREITA (-U) olhando de frente (f_0036!)
    uvBox(19.65, 1.95, -15.85, 20.50, 3.05, -15.00, '#2b3035', { cover: true });
    uvBox(14.1, 1.95, -15.9, 15.85, 2.12, -14.9, C.woodCrate, { cover: false });
    uvKeg(15.35, 2.12, -15.35, C.barrelGreen);
    uvKeg(14.50, 2.12, -15.35, C.barrelBlue);
    // Pilhas de pneus nevados no patio norte em frente ao Anexo (f_0011/f_0016!)
    for (const [tu, tv] of [[18.6, -28.8], [19.9, -29.1], [19.2, -30.1]]) {
      const [tx, tz] = uv2xz(tu, tv);
      const yt = groundH(tx, tz);
      uvModel('tire-stack.glb', tu, yt - 0.04, tv, 0.2, 1.0);
      uvBox(tu - 0.56, yt, tv - 0.56, tu + 0.56, yt + 1.35, tv + 0.56, '#26292d', { hide: true, cover: true });
    }
    // Parede Diagonal / Chanfrada NE (de (22.0, -14.55) ate (31.6, -6.85) — contorno exato do minimapa!)
    {
      const [c1x, c1z] = uv2xz(22.0, -14.55);
      const [c2x, c2z] = uv2xz(31.6, -6.85);
      wallSeg(c1x, c1z, c2x, c2z, 1.5, Y_WH_CEIL + 0.35, 0.52, C_CORR);
    }
    // Parede Leste Armazem (U=31.3..31.8, V=-7.0..-0.2) com PORTA LESTE ABERTA (V=-6.0..-4.0, f_0056/f_0136!)
    uvBox(31.3, 1.5, -7.0, 31.8, Y_WH_CEIL + 0.35, -6.0, C_CORR);
    uvBox(31.3, 1.5, -4.0, 31.8, Y_WH_CEIL + 0.35, -0.2, C_CORR);
    uvBox(31.3, Y_WH + 2.40, -6.0, 31.8, Y_WH_CEIL + 0.35, -4.0, C_CORR);
    uvBox(30.1, Y_WH, -6.02, 31.3, Y_WH + 2.35, -5.90, '#6c737a', { cover: false });

    // Mobiliario interno do Armazem 1F (f_0041/f_0046/f_0051/f_0141!)
    // Estantes metalicas + escada amarela encostada na parede NE + paletes no chao!
    uvModel('ammo-rack.glb', 15.0, Y_WH, -11.6, Math.PI * 0.5, 1.0);
    uvBox(14.3, Y_WH, -13.2, 15.5, Y_WH + 2.3, -10.0, C.metalDark, { hide: true, cover: true });
    uvModel('ammo-rack.glb', 23.2, Y_WH, -11.4, 0.68, 1.0);
    uvModel('ammo-rack.glb', 26.6, Y_WH, -8.8, 0.68, 1.0);
    uvModel('step-ladder.glb', 24.9, Y_WH, -9.9, 0.68, 1.0);
    uvBox(20.6, Y_WH, -8.2, 22.2, Y_WH + 0.14, -6.8, C.woodCrate, { cover: false });
    uvBox(23.5, Y_WH, -6.5, 25.0, Y_WH + 0.14, -5.2, C.woodCrate, { cover: false });
    uvKeg(14.8, Y_WH, -13.8, C.barrelYellow);
    uvKeg(15.6, Y_WH, -13.8, C.barrelGreen);
    // Meia-parede amarelo-alaranjada com pano azul separando patamar Armazem do poco da Garagem (f_0046..f_0071!)
    uvBox(21.8, Y_WH, -0.45, 27.3, Y_WH + 1.12, -0.15, C_ORANGE, { cover: true });
    uvBox(25.2, Y_WH + 0.35, -0.50, 26.9, Y_WH + 1.15, -0.10, '#3e7399', { cover: false });

    // --- 3C. ESCADA METÁLICA ARMAZÉM -> GARAGEM SUL (grade metálica vazada + mesma colisão!) ---
    for (let s = 0; s < 10; s++) {
      const sv0 = -3.2 + s * 0.54, sv1 = sv0 + 0.58;
      const sy = Y_WH - (s + 1) * ((Y_WH - Y_GAR) / 10);
      // Colisao invisivel identica (100% testada na fisica!)
      uvBox(27.4, sy - 0.18, sv0, 30.6, sy, sv1, '#4c5258', { hide: true });
      // Visual grade metalica vazada: 3 tiras finas perfuradas + longarinas laterais escuras
      uvBox(27.46, sy - 0.04, sv0 + 0.03, 30.54, sy, sv0 + 0.15, '#596169', { cover: false });
      uvBox(27.46, sy - 0.04, sv0 + 0.21, 30.54, sy, sv0 + 0.34, '#363c42', { cover: false });
      uvBox(27.46, sy - 0.04, sv0 + 0.40, 30.54, sy, sv0 + 0.52, '#363c42', { cover: false });
      uvBox(27.40, sy - 0.22, sv0, 27.52, sy + 0.04, sv1, '#262b30', { cover: false });
      uvBox(30.48, sy - 0.22, sv0, 30.60, sy + 0.04, sv1, '#262b30', { cover: false });
    }
    for (let k = 0; k <= 3; k++) {
      const kv = -2.8 + k * 1.65;
      const ky = Y_WH - (k / 3) * (Y_WH - Y_GAR);
      uvBox(27.46, ky, kv - 0.03, 27.54, ky + 0.92, kv + 0.03, '#6d757d', { cover: false });
    }

    // --- 3D. ESCADA ARMAZÉM -> 2º ANDAR (grade metálica industrial + mesma colisão!) ---
    for (let s = 0; s < 20; s++) {
      const sv0 = -9.7 + s * 0.48, sv1 = sv0 + 0.54;
      const sy = Y_WH + (s + 1) * ((Y_2F - Y_WH) / 20);
      uvBox(15.6, Math.max(Y_WH, sy - 0.26), sv0, 18.6, sy, sv1, '#6c7278', { hide: true });
      uvBox(15.66, sy - 0.04, sv0 + 0.03, 18.54, sy, sv0 + 0.16, '#626a72', { cover: false });
      uvBox(15.66, sy - 0.04, sv0 + 0.22, 18.54, sy, sv0 + 0.36, '#3b4147', { cover: false });
      uvBox(15.66, sy - 0.04, sv0 + 0.41, 18.54, sy, sv0 + 0.51, '#3b4147', { cover: false });
      uvBox(15.60, sy - 0.20, sv0, 15.72, sy + 0.04, sv1, '#282d32', { cover: false });
      uvBox(18.48, sy - 0.20, sv0, 18.60, sy + 0.04, sv1, '#282d32', { cover: false });
    }
    // Paredes e teto da caixa de escada no topo (pe-direito livre >= 3.2m em toda subida!)
    uvBox(15.30, Y_WH, -9.8, 15.62, Y_2F_CEIL + 0.34, -0.2, '#73797f', { cover: true });
    uvBox(18.60, Y_WH_CEIL, -9.8, 18.92, Y_2F_CEIL + 0.34, -0.2, '#73797f', { cover: true });
    uvBox(15.30, Y_2F_CEIL, -9.8, 18.92, Y_2F_CEIL + 0.34, -0.2, C_WALL_EXT);
    uvBox(15.30, Y_WH_CEIL, -9.9, 18.92, Y_2F_CEIL + 0.34, -9.6, C_WALL_EXT);
    for (let k = 0; k <= 4; k++) {
      const kv = -7.0 + k * 1.65;
      const ky = Y_WH + (k / 4) * (Y_2F - Y_WH);
      uvBox(18.54, ky, kv - 0.03, 18.62, ky + 0.95, kv + 0.03, '#6c747c', { cover: false });
    }

    // --- 3E. GARAGEM SUL — NÍVEL INFERIOR (U=22.0..31.5, V=-0.2..14.8, y=0.80m, forro 5.15m, f_0071..f_0081/f_0126!) ---
    uvBox(22.0, 0.20, -0.2, 31.5, Y_GAR, 14.8, '#4e5358'); // piso concreto garagem
    // Parede Oeste da Garagem (U=22.0..22.5, V=-0.2..14.8)
    uvBox(22.0, 0.4, -0.2, 22.5, Y_GAR_CEIL + 0.32, 14.8, C_CORR_IN);
    // Parede Leste da Garagem (U=31.0..31.5, V=-0.2..14.8)
    uvBox(31.0, 0.4, -0.2, 31.5, Y_GAR_CEIL + 0.32, 14.8, C_CORR_IN);
    // Mureta/fechamento sob o mezanino do Armazem + estante + caixotes (f_0071/f_0131!)
    uvBox(22.5, Y_GAR, -0.35, 27.4, Y_WH, -0.10, '#32373c');
    uvModel('ammo-rack.glb', 26.0, Y_GAR, 0.45, 0, 0.92);
    uvBox(22.8, Y_GAR, 0.1, 24.4, Y_GAR + 1.05, 1.3, C.woodCrate, { cover: true });
    uvBox(22.6, Y_GAR, 4.0, 23.8, Y_GAR + 1.15, 5.4, '#5c4b39', { cover: true });
    // Parede Sul da Garagem (V=14.3..14.8, U=22.0..31.5):
    //   - PORTAO ABERTO em U=22.6..26.2 (y=0.80..3.75m) com faixa amarela no lintel (f_0126!)
    //   - PORTAO FECHADO em U=27.2..30.6 (corrugado escuro + faixa de gelo, f_0076/f_0126!)
    uvBox(22.0, 0.4, 14.3, 22.6, Y_GAR_CEIL + 0.32, 14.8, C_CORR_IN);
    uvBox(26.2, 0.4, 14.3, 27.2, Y_GAR_CEIL + 0.32, 14.8, C_CORR_IN);
    uvBox(30.6, 0.4, 14.3, 31.5, Y_GAR_CEIL + 0.32, 14.8, C_CORR_IN);
    uvBox(22.6, Y_GAR + 2.95, 14.3, 26.2, Y_GAR_CEIL + 0.32, 14.8, C_CORR_IN);
    uvBox(22.6, Y_GAR + 2.95, 14.25, 26.2, Y_GAR + 3.16, 14.85, '#c49d2a', { cover: false });
    uvBox(27.2, Y_GAR, 14.42, 30.6, Y_GAR + 2.95, 14.72, '#343a40');
    uvBox(27.2, Y_GAR + 2.95, 14.3, 30.6, Y_GAR_CEIL + 0.32, 14.8, C_CORR_IN);
    // Rampa suave de saida do portao aberto da Garagem para o Lago (y=0.80 -> 1.05m)
    uvBox(22.6, 0.45, 14.7, 26.2, 0.94, 16.0, '#72787e');

    // --- 3F. ANEXO 2º ANDAR (U=10.2..22.5, V=-0.3..14.8, piso y=5.46m, teto y=8.70m, f_0156..f_0206!) ---
    uvBox(10.2, 0.5, 0.3, 22.0, Y_2F - 0.30, 14.8, C_WALL_EXT);
    uvBox(10.2, Y_2F - 0.30, -0.3, 22.5, Y_2F, 14.8, '#878b8e');
    uvBox(10.2, Y_2F_CEIL, -0.3, 22.5, Y_2F_CEIL + 0.34, 14.8, C_WALL_EXT);
    uvBox(10.3, Y_2F_CEIL + 0.34, -0.2, 22.4, Y_2F_CEIL + 0.56, 14.7, C.snowBright, { cover: false });
    for (const bv of [1.8, 4.5, 7.2, 9.9, 12.6]) {
      uvBox(10.5, Y_2F_CEIL - 0.22, bv - 0.12, 22.1, Y_2F_CEIL, bv + 0.12, '#4a3a2d', { cover: false });
    }
    // Parede Norte 2F com VAO ABERTO no topo da escada (U=15.6..18.6)
    uvBox(10.2, Y_2F, -0.3, 15.6, Y_2F_CEIL, 0.2, C_2F_WALL);
    uvBox(18.6, Y_2F, -0.3, 22.5, Y_2F_CEIL, 0.2, C_2F_WALL);
    uvBox(15.6, Y_2F + 2.45, -0.3, 18.6, Y_2F_CEIL, 0.2, C_2F_WALL);
    uvBox(10.5, Y_2F, 0.18, 15.6, Y_2F + 1.42, 0.24, C_2F_LOW, { cover: false });
    uvBox(18.6, Y_2F, 0.18, 22.1, Y_2F + 1.42, 0.24, C_2F_LOW, { cover: false });

    // Parede Oeste 2F com PORTA REAL DA PASSARELA (V=7.6..9.5) + PORTA BLINDADA COM VOLANTE (f_0171/f_0176!)
    uvBox(10.2, Y_2F, 0.2, 10.65, Y_2F_CEIL, 7.6, C_WALL_EXT);
    uvBox(10.2, Y_2F, 9.5, 10.65, Y_2F_CEIL, 14.8, C_WALL_EXT);
    uvBox(10.2, Y_2F + 2.42, 7.6, 10.65, Y_2F_CEIL, 9.5, C_WALL_EXT);
    uvBox(10.63, Y_2F, 0.2, 10.70, Y_2F + 1.42, 7.6, C_2F_LOW, { cover: false });
    uvBox(10.63, Y_2F, 9.5, 10.70, Y_2F + 1.42, 14.4, C_2F_LOW, { cover: false });
    uvBox(10.65, Y_2F, 7.7, 12.1, Y_2F + 0.03, 9.4, '#24272a', { cover: false });
    // Porta blindada verde-oliva com volante aberta encostada na parede oeste logo ao sul da porta (f_0176!)
    uvModel('vault-door.glb', 10.95, Y_2F, 10.6, Math.PI * 0.42, 1.0);
    uvModel('locker-bank.glb', 11.2, Y_2F, 3.8, Math.PI * 0.5, 1.0);
    uvBox(10.7, Y_2F, 2.0, 11.9, Y_2F + 2.1, 5.6, '#6b5c4d', { hide: true, cover: true });

    // Parede Sul 2F com 2 JANELAS ABERTAS LIMPAS (recortando o lambril!) (U=12.3..14.5 e U=18.2..20.4)
    const J_SILL = Y_2F + 0.96, J_TOP = Y_2F + 2.55;
    uvBox(10.2, Y_2F, 14.35, 12.3, Y_2F_CEIL, 14.8, C_2F_WALL);
    uvBox(14.5, Y_2F, 14.35, 18.2, Y_2F_CEIL, 14.8, C_2F_WALL);
    uvBox(20.4, Y_2F, 14.35, 22.5, Y_2F_CEIL, 14.8, C_2F_WALL);
    for (const [ju0, ju1] of [[12.3, 14.5], [18.2, 20.4]]) {
      uvBox(ju0, Y_2F, 14.35, ju1, J_SILL, 14.8, C_2F_WALL, { cover: true });
      uvBox(ju0, J_TOP, 14.35, ju1, Y_2F_CEIL, 14.8, C_2F_WALL);
      uvBox(ju0 - 0.08, J_SILL - 0.06, 14.30, ju1 + 0.08, J_SILL + 0.04, 14.84, '#e2e6ea', { cover: false });
      uvBox(ju0 - 0.08, J_TOP - 0.04, 14.30, ju1 + 0.08, J_TOP + 0.06, 14.84, '#e2e6ea', { cover: false });
      uvBox(ju0 - 0.06, J_SILL, 14.30, ju0 + 0.06, J_TOP, 14.84, '#e2e6ea', { cover: false });
      uvBox(ju1 - 0.06, J_SILL, 14.30, ju1 + 0.06, J_TOP, 14.84, '#e2e6ea', { cover: false });
    }
    // Lambril verde-acinzentado recortado nas janelas!
    uvBox(10.65, Y_2F, 14.30, 12.25, Y_2F + 1.42, 14.36, C_2F_LOW, { cover: false });
    uvBox(14.55, Y_2F, 14.30, 18.15, Y_2F + 1.42, 14.36, C_2F_LOW, { cover: false });
    uvBox(20.45, Y_2F, 14.30, 22.05, Y_2F + 1.42, 14.36, C_2F_LOW, { cover: false });
    uvBox(12.25, Y_2F, 14.30, 14.55, J_SILL - 0.06, 14.36, C_2F_LOW, { cover: false });
    uvBox(18.15, Y_2F, 14.30, 20.45, J_SILL - 0.06, 14.36, C_2F_LOW, { cover: false });
    // Bandeira vermelha lisa (sem texto inventado!) + mesa + caixas no canto (f_0171/f_0176!)
    uvBox(15.2, Y_2F + 1.15, 14.26, 17.5, Y_2F + 2.55, 14.32, '#9e2420', { cover: false });
    uvBox(15.3, Y_2F, 13.3, 17.4, Y_2F + 0.82, 14.2, '#5c4632', { cover: true });
    uvBox(10.9, Y_2F, 13.1, 12.1, Y_2F + 0.95, 14.2, C.woodCrate, { cover: true });
    // Fachada Sul Externa do Anexo (camuflagem verde + marca escura abaixo das janelas, f_0111/f_0116!)
    uvBox(10.3, 1.2, 14.80, 14.6, 5.2, 14.86, '#50614c', { cover: false });
    uvBox(15.2, 1.6, 14.80, 18.6, 4.8, 14.87, '#2d2927', { cover: false });

    // Parede Leste 2F com PORTA LESTE ABERTA para o Terraco SE (V=4.9..6.7, f_0201/f_0206!)
    uvBox(22.05, Y_2F, 0.2, 22.5, Y_2F_CEIL, 4.9, C_2F_WALL);
    uvBox(22.05, Y_2F, 6.7, 22.5, Y_2F_CEIL, 14.8, C_2F_WALL);
    uvBox(22.05, Y_2F + 2.38, 4.9, 22.5, Y_2F_CEIL, 6.7, C_2F_WALL);
    uvBox(21.98, Y_2F, 0.2, 22.05, Y_2F + 1.42, 4.9, C_2F_LOW, { cover: false });
    uvBox(21.98, Y_2F, 6.7, 22.05, Y_2F + 1.42, 14.4, C_2F_LOW, { cover: false });
    uvBox(21.1, Y_2F, 7.2, 21.95, Y_2F + 1.95, 8.6, '#435443', { cover: true });
    uvModel('ammo-rack.glb', 21.3, Y_2F, 2.4, -Math.PI * 0.5, 0.92);
    uvBox(18.5, Y_2F, 8.8, 20.1, Y_2F + 0.14, 10.2, C.woodCrate, { cover: false });

    // --- 3G. TERRAÇO / PLATAFORMA SUDESTE (U=22.5..35.0, V=4.2..11.5, piso y=5.46m, f_0206..f_0236!) ---
    // Laje estrutural sobre a Garagem Sul (U=22.5..31.5) + extensao sudeste ate o bico (U=31.5..35.0)
    uvBox(22.5, Y_GAR_CEIL, 4.2, 31.5, Y_2F, 14.8, '#7e848a');
    uvBox(31.5, Y_2F - 0.45, 4.2, 35.0, Y_2F, 8.4, '#767c82');
    // Camada fina de neve no terraco + passarela de grade metalica escura saindo da porta leste (f_0206/f_0216!)
    uvBox(22.6, Y_2F, 4.3, 34.8, Y_2F + 0.04, 8.3, '#d8e3ee', { cover: false });
    uvBox(22.6, Y_2F, 8.3, 32.2, Y_2F + 0.04, 11.4, '#d8e3ee', { cover: false });
    uvBox(22.5, Y_2F + 0.03, 5.15, 29.0, Y_2F + 0.08, 6.45, C_GRATE, { cover: false });
    // Parapeito de concreto escuro ao redor do Terraco SE (h=1.02m, y=5.46..6.48m — atiravel por cima!)
    uvBox(22.5, Y_2F, 4.05, 32.3, Y_2F + 1.02, 4.35, '#4b5258', { cover: true });
    uvBox(34.7, Y_2F, 4.05, 35.0, Y_2F + 1.02, 8.40, '#4b5258', { cover: true });
    uvBox(22.5, Y_2F, 11.35, 34.9, Y_2F + 1.02, 11.65, '#4b5258', { cover: true });
    // Sacos de areia sobre a borda norte do terraco (f_0211/f_0216!)
    {
      const [ts1x, ts1z] = uv2xz(25.2, 4.55);
      const [ts2x, ts2z] = uv2xz(30.5, 4.55);
      sandbagGLB(ts1x, ts1z, ts2x, ts2z, Y_2F, 0.92);
    }
    // Encosta continua de terra e rocha nevada sob a Plataforma SE (v4 f_0125/f_0129/f_0145).
    // Malha low-poly se-slope.glb, sem degraus. Colisao invisivel em faixas que acompanham o talude.
    models.push({ src: ASSET + 'se-slope.glb', x: 0, y: 0, z: 0, rot: RY, scale: 1, edges: false });
    uvBox(31.6, 0.6, 4.2, 35.6, 5.05, 11.2, '#4e4b47', { hide: true, cover: true });
    uvBox(35.6, 0.6, 4.6, 37.2, 3.70, 12.4, '#4e4b47', { hide: true, cover: true });
    uvBox(37.2, 0.6, 5.2, 38.6, 2.40, 13.4, '#4e4b47', { hide: true, cover: true });
    uvBox(33.0, 0.6, 11.2, 36.4, 3.40, 13.6, '#4e4b47', { hide: true, cover: true });
    uvBox(33.4, 0.6, 13.6, 36.0, 2.10, 14.8, '#4e4b47', { hide: true, cover: true });
    // Volume superior elevado do Anexo 2F + telhado de 2 aguas + mastro com bandeira vermelha + pinheiro SE (v4 f_0125/f_0145!)
    uvBox(10.3, Y_2F_CEIL, 0.2, 22.5, Y_2F_CEIL + 1.85, 14.8, '#5a6168', { cover: false });
    // Telhado de 2 aguas do volume superior do Anexo (v4 f_0145/f_0155), no lugar das lajes empilhadas.
    models.push({ src: ASSET + 'annex-gable.glb', x: 0, y: 0, z: 0, rot: RY, scale: 1, edges: false });
    // Mastro + bandeira vermelha no teto do Anexo (f_0145 & v2 f_0005!)
    uvBox(18.8, Y_2F_CEIL + 2.5, 7.8, 19.0, Y_2F_CEIL + 7.2, 8.0, '#363b40', { cover: false });
    uvBox(18.9, Y_2F_CEIL + 5.5, 7.9, 21.4, Y_2F_CEIL + 7.0, 8.05, '#a82626', { cover: false });
    // Pinheiro alto junto a borda da Rocha SE (f_0125 / f_0145!)
    {
      const [px, pz] = uv2xz(35.6, 9.2);
      models.push({ src: ASSET + 'pine-tall.glb', x: px, y: 3.4, z: pz, rot: 0.5, scale: 1.15, edges: false });
    }
    // (Escada externa real da Plataforma SE fica no lado NORTE — construida em 4G conforme v4 f_0181/f_0189!)

    // --- 3H. LAGO CONGELADO & CONSTRUÇÕES DA FAIXA SUL (U=-2..40, V=15.0..36.0, f_0086..f_0126!) ---
    // Trilhos metalicos de trem/guindaste correndo ao sul do Anexo (V=16.4..18.2, f_0086/f_0091/f_0116/f_0121!)
    for (const rv of [16.55, 17.95]) {
      for (let ru = 4.0; ru <= 32.0; ru += 3.5) {
        const [rx, rz] = uv2xz(ru + 1.75, rv);
        const yr = groundH(rx, rz);
        uvBox(ru, yr - 0.02, rv - 0.06, ru + 3.55, yr + 0.07, rv + 0.06, '#3b4046', { cover: false });
      }
    }
    for (let ru = 4.5; ru <= 31.5; ru += 1.4) {
      const [rx, rz] = uv2xz(ru, 17.25);
      const yr = groundH(rx, rz);
      uvBox(ru - 0.10, yr - 0.03, 16.30, ru + 0.10, yr + 0.03, 18.20, '#4f4338', { cover: false });
    }
    // Placas de gelo escuro reflexivo do Lago Congelado acompanhando o terreno (V=19..33.5!)
    for (const [iu0, iv0, iu1, iv1, ic] of [
      [10.0, 18.8, 28.0, 21.0, '#8ba4ba'],
      [10.0, 28.2, 28.5, 33.2, '#829bb2'],
      [26.2, 19.5, 33.0, 31.5, '#8fa8be'],
      [6.0,  19.0, 17.8, 29.5, '#96aec3'],
    ]) {
      const [ix, iz] = uv2xz((iu0 + iu1) * 0.5, (iv0 + iv1) * 0.5);
      const yi = groundH(ix, iz);
      uvBox(iu0, yi - 0.04, iv0, iu1, yi + 0.04, iv1, ic, { cover: false });
    }

    // Construcao central no Lago: 2 CONTEINERES MILITARES VERDE-OLIVA (U=18.0..26.0, V=21.0..28.0!)
    {
      const [c1x, c1z] = uv2xz(22.0, 22.8);
      const y1 = groundH(c1x, c1z);
      uvModel('shipping-container.glb', 22.0, y1 - 0.04, 22.8, 0, 1.0);
      uvBox(18.9, y1, 21.5, 25.1, y1 + 2.60, 24.1, C.olive, { hide: true, cover: true });

      const [c2x, c2z] = uv2xz(22.0, 26.2);
      const y2 = groundH(c2x, c2z);
      uvModel('shipping-container.glb', 22.0, y2 - 0.04, 26.2, 0, 1.0);
      uvBox(18.9, y2, 24.9, 25.1, y2 + 2.60, 27.5, C.olive, { hide: true, cover: true });

      // Caixotes de madeira encostados nas pontas dos conteineres (f_0086/f_0091/f_0106!)
      uvBox(25.2, y1, 21.6, 26.6, y1 + 1.30, 23.0, C.woodCrate, { cover: true });
      uvBox(25.2, y2, 25.0, 26.5, y2 + 1.25, 26.4, '#6e573f', { cover: true });
      uvBox(17.1, y2, 25.2, 18.8, y2 + 1.20, 26.8, '#6e573f', { cover: true });
      uvBox(16.9, y1, 22.0, 18.8, y1 + 1.45, 23.9, '#4e5b44', { cover: true });
    }
    // Conteiner SW inclinado no canto sudoeste do lago (U=4.5..10.5, V=23.5..29.0)
    {
      const [cx, cz] = uv2xz(6.8, 25.8);
      const yc = groundH(cx, cz);
      models.push({ src: ASSET + 'shipping-container.glb', x: cx, y: yc - 0.04, z: cz, rot: RY + 0.58, scale: 1.0, edges: false });
      bx(cx - 3.0, yc, cz - 1.3, cx + 3.0, yc + 2.60, cz + 1.3, C.olive, { ry: RY + 0.58, hide: true, cover: true });
    }
    // (Conteineres Sul-SE e Leste-SE posicionados na Area 4 com cotas exatas do SfM v4!)
    // Barreiras Jersey branco/vermelho ao longo da borda sul do Lago Congelado (V=33.2, f_0096/f_0101!)
    for (const ju of [12.0, 15.2, 18.8, 22.4, 26.0, 29.5]) {
      const [jx, jz] = uv2xz(ju, 33.2);
      const yj = groundH(jx, jz);
      uvModel('jersey-redwhite.glb', ju, yj - 0.04, 33.2, 0.05, 1.0);
      uvBox(ju - 1.30, yj, 32.85, ju + 1.30, yj + 0.92, 33.55, '#b8bfc5', { hide: true, cover: true });
    }
    {
      const [bx1, bz1] = uv2xz(11.8, 18.4);
      const yb1 = groundH(bx1, bz1);
      uvKeg(11.5, yb1, 18.4, C.barrelGreen);
      uvKeg(12.3, yb1, 18.4, C.flagWhite);
      const [bx2, bz2] = uv2xz(28.5, 18.5);
      const yb2 = groundH(bx2, bz2);
      uvKeg(28.3, yb2, 18.5, C.barrelBlue);
      uvKeg(29.1, yb2, 18.5, C.barrelGreen);
    }

    // --- 3I. ILUMINAÇÃO INTERNA DA ÁREA 3 (4 point lights quentes/neutras — total mapa = 9, leve no Safari!) ---
    for (const [lu, lv, ly, lc, li, ld] of [
      [21.5, -8.0, 5.8, '#ffd4a0', 1.15, 16],
      [28.0, -3.5, 5.6, '#ffc27e', 1.05, 14],
      [26.0,  7.5, 4.5, '#ffae5c', 1.10, 15],
      [16.5,  7.5, 8.1, '#ffddb8', 1.25, 16],
    ]) {
      const [lx, lz] = uv2xz(lu, lv);
      area2Lights.push([lc, lx, ly, lz, li, ld]);
    }

    // ============================================================
    // 4. ÁREA 4 (FINAL) — PÁTIO LESTE, PÓRTICO VERMELHO, CAMINHÃO LESTE,
    //    ENCOSTA NE SOB VIADUTO, CONTÊINERES SE, ROCHA SE E MURO LESTE (SfM v4)
    // ============================================================

    // --- 4A. PÓRTICO METÁLICO VERMELHO + BASE DE SACOS DE AREIA & CAIXAS (UV ~ 36.2, -19.0, f_0001..f_0029/f_0181!) ---
    {
      const [gx, gz] = uv2xz(36.2, -19.0);
      const yg = groundH(gx, gz);
      models.push({ src: ASSET + 'red-gantry.glb', x: gx, y: yg - 0.15, z: gz, rot: RY - 0.12, scale: 1.0, edges: false });
      // Colisao invisivel das 2 torres do portico (SW em U~30.8, V~-18.3 e NE em U~41.6, V~-19.6)
      for (const [tu, tv] of [[30.8, -18.3], [41.6, -19.6]]) {
        const [tx, tz] = uv2xz(tu, tv);
        const yt = groundH(tx, tz);
        uvBox(tu - 0.72, yt, tv - 0.72, tu + 0.72, yt + 11.2, tv + 0.72, '#7c342e', { hide: true, cover: true });
      }
      // Mureta de sacos de areia + caixotes verde-oliva ao redor da torre SW do portico (f_0001/f_0029/f_0057!)
      const [sa1x, sa1z] = uv2xz(29.2, -20.6);
      const [sa2x, sa2z] = uv2xz(33.2, -18.2);
      sandbagGLB(sa1x, sa1z, sa2x, sa2z, groundH(sa1x, sa1z) - 0.04, 1.05);
      const [sb1x, sb1z] = uv2xz(33.2, -18.2);
      const [sb2x, sb2z] = uv2xz(36.8, -18.0);
      sandbagGLB(sb1x, sb1z, sb2x, sb2z, groundH(sb1x, sb1z) - 0.04, 1.02);
      const [crx, crz] = uv2xz(32.0, -17.2);
      const ycr = groundH(crx, crz);
      uvBox(31.1, ycr, -18.1, 32.9, ycr + 1.45, -16.4, C.olive, { cover: true });
      uvBox(33.0, ycr, -17.8, 34.4, ycr + 1.05, -16.6, C.woodCrate, { cover: true });
    }

    // --- 4B. CAMINHÃO MILITAR LESTE + GRADES AMARELAS + PNEUS NA PAREDE LESTE DO ANEXO (f_0033..f_0065/f_0185!) ---
    {
      const [tx, tz] = uv2xz(33.2, -14.0);
      const yt = groundH(tx, tz);
      models.push({ src: ASSET + 'east-truck.glb', x: tx, y: yt - 0.05, z: tz, rot: RY + 0.78, scale: 1.0, edges: false });
      // Colisao do caminhao: cabine alta (2.5m) + cacamba subivel com pulo (1.22m, f_0061/f_0065!)
      bx(tx - 2.9, yt, tz - 1.15, tx + 2.9, yt + 1.22, tz + 1.15, C.oliveDark, { ry: RY + 0.78, hide: true, cover: true });
      const [cabX, cabZ] = uv2xz(34.6, -15.2);
      bx(cabX - 1.2, yt, cabZ - 1.1, cabX + 1.2, yt + 2.48, cabZ + 1.1, C.oliveDark, { ry: RY + 0.78, hide: true, cover: true });
      // Grades metalicas vazadas realistas com borda amarela e travessas (v4 f_0037!)
      uvBox(29.70, yt - 0.01, -16.8, 29.92, yt + 0.07, -11.2, '#d4a62a', { cover: false });
      uvBox(32.28, yt - 0.01, -16.8, 32.50, yt + 0.07, -11.2, '#d4a62a', { cover: false });
      uvBox(31.02, yt - 0.01, -16.8, 31.18, yt + 0.06, -11.2, '#2a2f34', { cover: false });
      for (let gv = -16.7; gv <= -11.3; gv += 0.36) {
        uvBox(29.88, yt - 0.01, gv, 32.32, yt + 0.06, gv + 0.14, '#2f3439', { cover: false });
      }
      // Barreira ALTA de sacos de areia (~1.15m, 2 camadas!) ao longo de toda face leste do Anexo (v4 f_0037/f_0045!)
      // Fileira reta, paralela e encostada na face leste do Anexo (u=31.8), apoiada no chao (v4 f_0037).
      const [an1x, an1z] = uv2xz(32.25, -16.0);
      const [an2x, an2z] = uv2xz(32.25, -8.6);
      const ysbA = groundH(an1x, an1z) - 0.02;
      sandbagGLB(an1x, an1z, an2x, an2z, ysbA, 1.12);
      sandbagGLB(an1x, an1z, an2x, an2z, ysbA + 0.56, 1.04);
      for (const [pu, pv] of [[32.6, -7.2], [33.5, -7.9], [32.6, -8.6]]) {
        const [px, pz] = uv2xz(pu, pv);
        const yp = Math.min(groundH(px, pz), 2.15);
        uvModel('tire-stack.glb', pu, yp - 0.05, pv, 0.1, 0.92);
        uvBox(pu - 0.52, yp, pv - 0.52, pu + 0.52, yp + 1.25, pv + 0.52, '#26292d', { hide: true, cover: true });
      }
      // 2 canos pretos verticais na fachada leste do Anexo ao lado da porta leste (f_0185!)
      uvBox(31.8, 2.0, -3.5, 32.0, 5.2, -3.32, '#2a2f34', { cover: false });
      uvBox(31.8, 2.0, -2.8, 32.0, 5.2, -2.62, '#2a2f34', { cover: false });
    }

    // --- 4C. ENCOSTA NE SOB O VIADUTO FERROVIÁRIO (U=42..51, V=-23..-15, y=4.45..4.65m, f_0081..f_0097!) ---
    {
      const [ns1x, ns1z] = uv2xz(43.0, -17.0);
      const [ns2x, ns2z] = uv2xz(47.2, -15.8);
      sandbagGLB(ns1x, ns1z, ns2x, ns2z, groundH(ns1x, ns1z) - 0.06, 0.98);
      const [ns3x, ns3z] = uv2xz(47.2, -15.8);
      const [ns4x, ns4z] = uv2xz(49.5, -18.5);
      sandbagGLB(ns3x, ns3z, ns4x, ns4z, groundH(ns3x, ns3z) - 0.06, 0.98);
    }

    // --- 4D. VIADUTO FERROVIÁRIO LESTE REAL (6 pilares de tijolo + 3 vãos viaduct-deck.glb SEM pilares no pátio!) ---
    {
      const piers = [[43.0, -31.5], [48.2, -24.0], [53.4, -16.5], [58.6, -9.0], [63.8, -1.5], [69.0, 6.0]];
      for (const [pu, pv] of piers) {
        const [px, pz] = uv2xz(pu, pv);
        const yp = groundH(px, pz);
        models.push({ src: ASSET + 'viaduct-pier.glb', x: px, y: Math.max(1.5, yp - 0.5), z: pz, rot: RY - 0.60, scale: 1.0, edges: false });
      }
      // 3 trelicas metalicas viaduct-deck.glb apoiadas sobre os pilares (y = 9.9m)
      for (const [bu, bv] of [[45.6, -27.7], [56.0, -12.7], [66.4, 2.2]]) {
        const [bx2, bz2] = uv2xz(bu, bv);
        models.push({ src: ASSET + 'viaduct-deck.glb', x: bx2, y: 9.9, z: bz2, rot: RY - 0.97, scale: 1.0, edges: false });
      }
    }

    // --- 4E. PÁTIO LESTE CENTRAL — MURETA EM L + CAIXOTES + BARRIS (UV=46.0, -5.5, f_0097..f_0117!) ---
    {
      const [mx, mz] = uv2xz(46.0, -5.5);
      const ym = groundH(mx, mz);
      // Mureta de concreto em L (h=1.02m, atiravel por cima!)
      uvBox(43.8, ym - 0.15, -6.9, 47.6, ym + 1.02, -6.35, '#8c9298', { cover: true });
      uvBox(43.8, ym - 0.15, -6.9, 44.35, ym + 1.02, -3.8, '#8c9298', { cover: true });
      uvBox(43.85, ym + 1.02, -6.85, 47.55, ym + 1.09, -6.40, C.snowBright, { cover: false });
      // Caixas militares de madeira/aco + 2 barris (amarelo e verde/branco) (f_0105..f_0117!)
      uvBox(44.8, ym, -6.1, 47.8, ym + 1.05, -4.6, '#5c4d3e', { cover: true });
      uvBox(45.1, ym + 1.05, -6.0, 46.9, ym + 2.05, -4.9, '#6a5642', { cover: true });
      uvKeg(48.3, ym, -5.6, C.barrelYellow);
      uvKeg(48.3, ym, -4.7, C.barrelGreen);
    }

    // --- 4F. CONTÊINERES LESTE-SE E SUL-SE (posições exatas minimapa + nuvem v4, f_0121..f_0165!) ---
    {
      // Conteiner Leste-SE (U=50.0, V=14.0, rot=RY-0.90)
      const [c1x, c1z] = uv2xz(50.0, 14.0);
      const y1 = groundH(c1x, c1z);
      models.push({ src: ASSET + 'shipping-container.glb', x: c1x, y: y1 - 0.04, z: c1z, rot: RY - 0.90, scale: 1.0, edges: false });
      bx(c1x - 3.0, y1, c1z - 1.3, c1x + 3.0, y1 + 2.60, c1z + 1.3, C.olive, { ry: RY - 0.90, hide: true, cover: true });
      // Caixote de madeira encostado no lado oeste do conteiner Leste-SE (f_0125!)
      uvBox(46.2, y1, 13.0, 47.8, y1 + 1.35, 14.6, C.woodCrate, { cover: true });

      // Conteiner Sul-SE (U=41.0, V=20.5, rot=RY+0.34)
      const [c2x, c2z] = uv2xz(41.0, 20.5);
      const y2 = groundH(c2x, c2z);
      models.push({ src: ASSET + 'shipping-container.glb', x: c2x, y: y2 - 0.04, z: c2z, rot: RY + 0.34, scale: 1.0, edges: false });
      bx(c2x - 3.0, y2, c2z - 1.3, c2x + 3.0, y2 + 2.60, c2z + 1.3, C.olive, { ry: RY + 0.34, hide: true, cover: true });
    }

    // --- 4G. ROCHA SUDESTE + 3 BARRIS VERDE/BRANCO + ESCADA REAL NORTE DA PLATAFORMA SE (f_0161..f_0193!) ---
    {
      // Afloramento rochoso escuro + 3 barris verde/branco ao leste da Garagem Sul (f_0161/f_0165/f_0173!)
      const [rx, rz] = uv2xz(35.5, 13.6);
      const yr = groundH(rx, rz);
      // Rocha SE escalonada (2 blocos + topo nevado, cobre o canto do terreno junto a Garagem!)
      uvBox(33.4, yr - 0.3, 12.0, 36.8, yr + 1.65, 15.1, '#4d4a46', { cover: true });
      uvBox(34.2, yr + 1.40, 12.4, 36.4, yr + 2.45, 14.5, '#595550', { cover: true });
      uvBox(34.4, yr + 2.45, 12.6, 36.2, yr + 2.62, 14.3, C.snowBright, { cover: false });
      uvBox(31.3, 0.6, 14.2, 33.6, 1.55, 15.2, '#5a5f64', { cover: false });
      uvKeg(34.5, yr, 15.3, C.barrelGreen);
      uvKeg(35.3, yr, 15.6, C.flagWhite);
      uvKeg(36.1, yr, 15.4, C.barrelGreen);

      // Escada REAL Norte da Plataforma SE (U=32.3..34.7, V=-1.8..+4.2, y=1.80 -> 5.46m, 20 degraus suaves! f_0181..f_0193!)
      const Y_NS_BOT = 1.80;
      for (let s = 0; s < 20; s++) {
        const sv0 = -1.8 + s * 0.30, sv1 = sv0 + 0.36;
        const sy = Y_NS_BOT + (s + 1) * ((Y_2F - Y_NS_BOT) / 20);
        uvBox(32.3, Math.max(0.8, sy - 0.30), sv0, 34.7, sy, sv1, s % 2 === 0 ? '#787e84' : '#6c7278');
      }
      // Mureta lateral baixa da escada norte SE
      uvBox(34.7, 1.5, -1.8, 35.0, 4.2, 4.2, '#545b61', { cover: true });
    }

    // --- 4H. MURO DE CONCRETO SOVIÉTICO PO-2 NO LIMITE LESTE E SUDESTE + ÁRVORES DE BORDA (v4 f_0125/f_0133!) ---
    {
      // Muro PO-2 real de placas texturizadas (soviet-panel-light.glb, h=2.95m) a esquerda do conteiner SE!
      const [w1x, w1z] = uv2xz(57.8, -5.5);
      const [w2x, w2z] = uv2xz(58.4, 14.2);
      const [w3x, w3z] = uv2xz(46.8, 29.8);
      sovietWallGLB(53.30, -12.11, w1x, w1z, 'soviet-panel-light.glb', 2.95);
      sovietWallGLB(w1x, w1z, w2x, w2z, 'soviet-panel-light.glb', 2.95);
      sovietWallGLB(w2x, w2z, w3x, w3z, 'soviet-panel-light.glb', 2.95);
      // Pinheiros e betulas de outono atras do muro leste e do viaduto (f_0121..f_0149!)
      for (const [tx, tz, sc, birch] of [
        [62.5, -6.0, 1.05, false], [63.0, 4.0, 1.15, true], [62.0, 15.0, 1.0, false],
        [55.0, 30.0, 1.1, true], [46.0, 38.0, 1.0, false], [56.0, -22.0, 1.15, false],
        [48.0, -29.0, 1.05, true], [38.0, -35.0, 1.0, false],
      ]) {
        const py = groundH(tx, tz);
        models.push({ src: ASSET + (birch ? 'autumn-birch.glb' : 'pine-tall.glb'), x: tx, y: py - 0.25, z: tz, rot: tx * 0.3, scale: sc, edges: false });
      }
    }
  }

  // ============================================================
  // 3. CENÁRIO DE FUNDO (Grande montanha atrás do Depósito + paredão norte; horizonte oeste ABERTO!)
  // ============================================================
  function buildBackground() {
    // Paredões rochosos ao norte (100% fora da área jogável z <= -40.8)
    for (const [cx, cz, sx, sy, sz, rot] of [
      [-48, -78, 1.35, 1.35, 1.0, 0.25], [-12, -76, 1.45, 1.45, 1.0, -0.15],
      [24, -74, 1.45, 1.4, 1.0, 0.3], [58, -72, 1.3, 1.2, 1.0, -0.35],
    ]) {
      models.push({ src: ASSET + 'north-cliff.glb', x: cx, y: 2.0, z: cz, rot, scale: [sx, sy, sz], edges: false });
    }
    // Cordilheira de fundo 100% FORA da área jogável (rx=42, rz=32 -> margem segura > 115m!)
    for (const [cx, cz, sx, sy, sz, rot] of [
      [175, -18, 2.0, 2.2, 1.8, 0.2],     // Grande montanha atrás do Depósito/Anexo (visível sem invadir!)
      [-56, -132, 1.45, 1.45, 1.25, 0.4],
      [8, -138, 1.85, 1.8, 1.4, -0.3],
      [96, -124, 1.65, 1.6, 1.35, 0.6],
      [168, -72, 1.5, 1.45, 1.35, 0.2],
      [-185, 10, 1.6, 0.85, 1.6, -0.4],   // Horizonte oeste distante
      [-18, 134, 1.55, 1.3, 1.3, -0.2],
      [68, 132, 1.65, 1.4, 1.35, 0.5],
    ]) {
      models.push({ src: ASSET + 'mountain-peak.glb', x: cx, y: -1, z: cz, rot, scale: [sx, sy, sz], edges: false });
    }
  }

  const area2Lights = [];

  buildBase();
  buildArea1();
  buildArea2Munitions();
  buildBackground();

  // Correcoes finais adicionadas NO FIM de boxes para manter 100% estaveis os indices do editor (tecla O):
  // 1) Fechamento do vao aberto no teto do Anexo sobre a escada Armazem -> Garagem (V=-0.2..4.2, pe-direito > 3m).
  // 2) Soleira de concreto no topo da escada oeste do Deposito (u=-20.25..-19.38, y=5.44) p/ encontro continuo com a neve.
  {
    const RY_FIX = -0.2269, CS_F = Math.cos(RY_FIX), SN_F = Math.sin(RY_FIX);
    const uvBoxEnd = (u0, y0, v0, u1, y1, v1, c, extra = {}) => {
      const um = (u0 + u1) * 0.5, vm = (v0 + v1) * 0.5;
      const hu = Math.abs(u1 - u0) * 0.5, hv = Math.abs(v1 - v0) * 0.5;
      const cx = CS_F * um + SN_F * vm, cz = -SN_F * um + CS_F * vm;
      return bx(cx - hu, y0, cz - hv, cx + hu, y1, cz + hv, c, { ry: RY_FIX, ...extra });
    };
    uvBoxEnd(22.0, 6.50, -0.28, 31.55, 6.85, 4.28, '#373d43');
    uvBoxEnd(22.05, 6.85, -0.22, 31.5, 7.05, 4.22, C.snowBright, { cover: false });
    uvBoxEnd(-20.32, 4.60, -10.00, -19.38, 5.44, -7.00, '#61676c');
  }

  waypoints.push(
    [-28.9, groundH(-28.9, -37.2), -37.2], [-34.0, groundH(-34.0, -20.0), -20.0],
    [-36.5, groundH(-36.5, -9.4), -9.4], [-46.3, groundH(-46.3, -1.8), -1.8],
    [-39.1, groundH(-39.1, 14.0), 14.0], [-30.4, groundH(-30.4, 21.5), 21.5],
    [-33.3, groundH(-33.3, 29.8), 29.8], [-20.6, 2.66, 24.8],
    [-14.1, 0.30, 19.0], [-14.1, 1.70, 16.9], [-14.1, 3.00, 16.1], [-14.5, 4.30, 15.8], [-15.0, 5.55, 13.5],
    [-25.1, groundH(-25.1, -0.7), -0.7], [-22.0, groundH(-22.0, -14.0), -14.0],
    [-15.2, groundH(-15.2, -29.4), -29.4],
    // Area 3 waypoints (Anexo 1F, Garagem, Lago Congelado, Anexo 2F, Plataforma SE)
    [20.0, 2.40, -10.5], [27.0, 2.40, -4.5], [25.0, 0.80, 9.0],
    [16.5, 1.35, 29.0], [14.0, 5.46, 8.5], [29.0, 5.46, 6.0],
    // Area 4 waypoints (Patio Leste, Encosta NE, Conteineres SE)
    [36.0, 2.5, -20.0], [45.0, 4.5, -18.0], [46.0, 1.2, 2.0], [50.0, 1.3, 18.0], [38.0, 1.4, 28.0],
  );

  // Dominação (dom3): posições lidas no minimapa de partidas originais da versão 6v6.
  // A: pátio sudeste. B: rua norte, junto ao lado sul do blindado. C: oeste, a nordeste da rocha grande.
  // Coordenadas em metros finais do mundo.
  const dom3Flags = [
    { id: 'A', x: 45.00, y: groundH(45.00, 14.57), z: 14.57 },
    { id: 'B', x: 13.89, y: groundH(13.89, -17.30), z: -17.30 },
    { id: 'C', x: -29.46, y: groundH(-29.46, 1.07), z: 1.07 },
  ];
  globalThis.__docaoDom3Flags = globalThis.__docaoDom3Flags || {};
  globalThis.__docaoDom3Flags['crossroads-strike'] = dom3Flags;


  // ============================================================
  //  TEMA VISUAL: CHIQUEIRO ENCANTADO (Castelo-Escola de Magia na Neve — Arte 6)
  //  1) Retema IN-PLACE de boxes[0..5207] e props[0..47] (MESMOS INDICES para o editor tecla O!)
  //  2) Novos modelos decorativos 100% visuais (zero colisao) APENAS NO FIM de models[]
  // ============================================================
  {
    const BOX_RECOLOR = {
      // Paredes do Deposito e Anexo -> pedra escura/media de castelo
      '#5a605d': '#4f5868', '#aeb3ac': '#596375', '#a0a6ab': '#566072', '#777e84': '#3b4250',
      '#61676c': '#3d4554', '#7e848a': '#48505f', '#767c82': '#414957', '#8d9295': '#4e5665',
      '#969c9f': '#525a6a', '#787e84': '#424a58', '#6c7278': '#3e4654', '#696e73': '#3c4452',
      '#545b61': '#353c49', '#4b5258': '#313845', '#c2c5c7': '#555e6e', '#c3c2ba': '#525a69',
      '#c5c4bc': '#525a69', '#b8bfc5': '#505868', '#cfd4d8': '#576070', '#8c9298': '#495160',
      // Meias-paredes verde/azul militar -> pedra de castelo mais escura / madeira escura
      '#44625c': '#3e475a', '#486660': '#3e475a', '#405650': '#323a4a', '#495851': '#353e4e',
      '#465e58': '#3e475a', '#5a767e': '#2d3a52', '#4f5b46': '#39404e', '#3d4736': '#2f3644',
      '#445e46': '#343d4c', '#3d5440': '#323b4a', '#485742': '#353d4b',
      // Metal corrugado/tetos -> ardosia azul-escura de castelo
      '#343a40': '#283042', '#373d43': '#2a3245', '#3b4147': '#2c3447', '#3b4046': '#2c3447',
      '#485057': '#333b4e', '#4f575e': '#374054', '#50585e': '#384155', '#596269': '#3c4558',
      '#5c646b': '#3e475a', '#626a72': '#424b5e', '#7c858c': '#4b5466', '#8c969e': '#525c6e',
      '#5a6168': '#394256', '#282d32': '#222838', '#2a2f34': '#23293a', '#262b30': '#202636',
      '#2f3439': '#262d3e', '#202428': '#1c2230', '#24282c': '#1f2535', '#363c42': '#293143',
      '#363b40': '#293143', '#2b3035': '#242a3b', '#33393f': '#283041', '#394148': '#2c3447',
      '#414950': '#30384b', '#464d54': '#323a4d', '#3c444b': '#2d3548', '#596169': '#3c4558',
      '#444b52': '#31394c', '#4a5258': '#343c4f', '#4c5258': '#353d50', '#5d656c': '#3e475a',
      '#6c747c': '#454e60', '#6d757d': '#454e60', '#73797f': '#485163', '#7b838b': '#4b5466',
      '#7c848b': '#4b5466',
      // Faixas amarelas/vermelhas militares -> pedra / estandarte azul-marinho & dourado
      '#d6ae2e': '#3a4252', '#d8b030': '#3a4252', '#d4a636': '#5c3c24', '#d4a62a': '#3a4252',
      '#e04030': '#243860', '#d9382e': '#243860', '#b83a34': '#243860', '#a82626': '#243860', '#7a3d38': '#4a3022',
      '#7c342e': '#4a3022', '#eae8e1': '#d8a642',
      // Madeira -> madeira quente de castelo/bau
      '#7a6147': '#5c3c24', '#594430': '#3f2818', '#6b5036': '#523520', '#6c5137': '#523520',
      '#785a3d': '#5e3e26', '#664c33': '#4d321e', '#73583c': '#583923', '#a4957a': '#4e4754',
      // Neve em telhados -> neve noturna azulada
      '#edf3f8': '#cbdcf2', '#dce5ef': '#bdd0e8', '#dce6f0': '#bdd0e8', '#d8e3ee': '#b8cce4',
      '#c6d4e3': '#a6bdd8', '#e2e6ea': '#c4d6ec',
      // Rocha de fundo -> rocha noturna azul-ardosia
      '#595550': '#2b3242', '#4e4b47': '#262d3c', '#4d4a46': '#262d3c', '#46433f': '#232938',
    };
    for (let i = 0; i < boxes.length; i++) {
      const bxObj = boxes[i];
      if (!bxObj || !bxObj.c) continue;
      const key = String(bxObj.c).toLowerCase();
      if (BOX_RECOLOR[key]) bxObj.c = BOX_RECOLOR[key];
    }

    // ITEM 4: Elevar o telhado coberto do Armazem/Garagem (+1.85m -> y=8.90m) NO MESMO INDICE
    // para que seja impossivel pular nele da Plataforma SE (5.46m) ou dos sacos de areia (6.34m) com pulo de 1.505m!
    {
      const DH = 1.85;
      for (const idx of [4740, 4741, 4742, 4743, 4744, 4745, 4746, 4747, 4748, 4749, 4750, 4751, 4752, 4753, 5205, 5206]) {
        if (boxes[idx] && boxes[idx].b) {
          boxes[idx].b[1] += DH;
          boxes[idx].b[4] += DH;
        }
      }
      for (const idx of [4754, 4756, 4757, 4758, 4772, 4773, 4774, 4775, 5047]) {
        if (boxes[idx] && boxes[idx].b) boxes[idx].b[4] = 8.70;
      }
      for (const idx of [4755, 4759, 4760]) {
        if (boxes[idx] && boxes[idx].b) boxes[idx].b[4] = 8.35;
      }
    }

    // Retema IN-PLACE dos 48 props (mesmos indices!) — estandartes bem discretos
    const SYMBOLS = ['✦', '◈', '☽', '★'];
    let symIdx = 0;
    for (let i = 0; i < props.length; i++) {
      const p = props[i];
      if (!p) continue;
      if (p.t === 'decal') {
        p.c = '#163056';
      } else if (p.t === 'keg') {
        p.c = (i % 2 === 0) ? '#4b301c' : '#252934';
      } else if (p.t === 'screen') {
        p.bg = '#2c3342';
        p.fg = '#c4a65a';
        p.text = SYMBOLS[symIdx++ % SYMBOLS.length];
        delete p.sub;
      }
    }

    // Novos modelos decorativos 100% visuais adicionados SOMENTE NO FIM de models[] (indices >= 254)
    // Usando coordenadas locais (U, V) EXATAS dos predios (RY = -0.2269 rad) + verificador geometrico!
    const RY_M = -0.2269, CS_M = Math.cos(RY_M), SN_M = Math.sin(RY_M);
    const uvToXZ = (u, v) => [CS_M * u + SN_M * v, -SN_M * u + CS_M * v];
    const addM = (file, x, y, z, rot = RY_M, scale = 1, edges = false) => {
      models.push({ src: ASSET + file, x, y, z, rot, scale, edges });
    };
    const addMUV = (file, u, y, v, rotLocal = 0, scale = 1) => {
      const [x, z] = uvToXZ(u, v);
      addM(file, x, y, z, RY_M + rotLocal, scale, false);
    };

    // 1) TORRES REDONDAS (y=0 na base, R=1.55m): 100% APOIADAS DENTRO dos poligonos dos telhados!
    // Deposito Norte U:[-13.20..1.94] V:[-21.60..-2.00] y=9.40
    addMUV('magic-tower.glb', -11.1, 9.40, -19.4, 0, 1.00);
    addMUV('magic-tower.glb',  -0.2, 9.40, -19.4, 0, 1.00);
    // Deposito Sul U:[-13.20..1.94] V:[1.00..14.20] y=9.40
    addMUV('magic-tower.glb', -11.1, 9.40,  12.0, 0, 1.00);
    addMUV('magic-tower.glb',  -0.2, 9.40,  12.0, 0, 1.00);
    // Anexo Principal U:[10.20..22.50] V:[-0.30..14.80] y=9.26
    addMUV('magic-tower.glb',  12.2, 9.26,  12.7, 0, 1.00);
    addMUV('magic-tower.glb',  20.4, 9.26,  12.7, 0, 1.00);
    addMUV('magic-tower.glb',  20.4, 9.26,   2.0, 0, 0.96);

    // 2) TORRE DO RELOGIO (y=0 na base): apoiada EXATAMENTE sobre a cumeeira do Anexo (y=10.55) — ZERO invasao do interior!
    addMUV('magic-clocktower.glb', 16.3, 10.55, 7.4, 0, 1.00);

    // 3) APENAS 3 CALDEIROES DISCRETOS na borda externa do lago (fora de rotas jogaveis — sem "linguica"!)
    for (const [cx, cz, kind] of [
      [-11.8, 22.8, 'purple'],
      [ -5.8, 24.2, 'green'],
      [  0.2, 25.6, 'purple'],
    ]) {
      addM(kind === 'purple' ? 'magic-cauldron-purple.glb' : 'magic-cauldron-green.glb', cx, groundH(cx, cz) - 0.05, cz, 0, 1.0);
    }

    // 4) JANELAS ARQUEADAS AUDITADAS AUTOMATICAMENTE (SO EM PAREDE CEGA — ZERO SOBRE PORTA/VAO/JANELA!)
    // Pre-converte boxes visiveis dos predios (ry ~ RY_M) para retangulos em (U, V)
    const wallUVs = [];
    for (let i = 4320; i < boxes.length; i++) {
      const bObj = boxes[i];
      if (!bObj || bObj.hide || Math.abs((bObj.ry || 0) - RY_M) > 0.05) continue;
      const [x0, y0, z0, x1, y1, z1] = bObj.b;
      if (y1 - y0 < 1.2) continue;
      const cx = (x0 + x1) * 0.5, cz = (z0 + z1) * 0.5;
      const u = CS_M * cx - SN_M * cz, v = SN_M * cx + CS_M * cz;
      const hu = (x1 - x0) * 0.5, hv = (z1 - z0) * 0.5;
      wallUVs.push([u - hu, y0, v - hv, u + hu, y1, v + hv]);
    }
    const isSolidAt = (u, y, v) => {
      for (let i = 0; i < wallUVs.length; i++) {
        const w = wallUVs[i];
        if (u >= w[0] && u <= w[3] && y >= w[1] && y <= w[4] && v >= w[2] && v <= w[5]) return true;
      }
      return false;
    };
    // Testa 9 pontos (3x3 cobrindo toda a janela + folga 0.35m) dentro da parede (du/dv = direcao para dentro)
    const tryAddWindowUV = (u, y, v, rotLocal, inU, inV) => {
      const alongU = Math.abs(inV) > 0.5;
      for (const ds of [-0.72, 0, 0.72]) {
        for (const dy of [0.15, 0.95, 1.75]) {
          const tu = u + (alongU ? ds : 0) + inU * 0.35;
          const tv = v + (alongU ? 0 : ds) + inV * 0.35;
          if (!isSolidAt(tu, y + dy, tv)) return false;
        }
      }
      addMUV('magic-window.glb', u, y, v, rotLocal, 1.0);
      return true;
    };

    // Candidatas nas fachadas externas cegas do Deposito e do Anexo (so entra o que passar na auditoria 3x3!)
    // Deposito Sul (V = 14.24, parede para dentro V-)
    for (const u of [-10.5, -6.5, -2.5]) {
      tryAddWindowUV(u, 6.2, 14.24, 0, 0, -1);
      tryAddWindowUV(u, 3.0, 14.24, 0, 0, -1);
    }
    // Deposito Norte (V = -21.64, parede para dentro V+)
    for (const u of [-10.5]) {
      tryAddWindowUV(u, 6.2, -21.64, 0, 0, 1);
    }
    // Deposito Leste (U = 1.98, parede para dentro U-)
    for (const v of [-17.5, -12.5, -7.5, 4.5, 9.5]) {
      tryAddWindowUV(1.98, 6.2, v, Math.PI / 2, -1, 0);
    }
    // Deposito Oeste (U = -13.24, parede para dentro U+)
    for (const v of [-17.5, -13.5, 9.5]) {
      tryAddWindowUV(-13.24, 6.2, v, Math.PI / 2, 1, 0);
    }
    // Anexo Sul (V = 14.84, parede para dentro V-)
    for (const u of [11.6, 16.3, 21.0]) {
      tryAddWindowUV(u, 6.0, 14.84, 0, 0, -1);
      if (u !== 16.3) tryAddWindowUV(u, 2.8, 14.84, 0, 0, -1);
    }
    // Anexo Oeste (U = 10.16, parede para dentro U+)
    for (const v of [3.5, 11.5]) {
      tryAddWindowUV(10.16, 6.0, v, Math.PI / 2, 1, 0);
    }
    // Anexo Leste (U = 22.54, parede para dentro U-)
    for (const v of [2.5, 9.5, 12.2]) {
      tryAddWindowUV(22.54, 6.0, v, Math.PI / 2, -1, 0);
    }

    // 5) AMEIAS DE PEDRA NO TOPO DOS TELHADOS (em (U, V) exato, apoiadas em y=9.40 / y=9.26!)
    for (const u of [-8.0, -3.2]) {
      addMUV('magic-battlements.glb', u, 9.40,  13.95, 0, 1.0);
      addMUV('magic-battlements.glb', u, 9.40, -21.35, 0, 1.0);
    }
    for (const v of [-15.0, -8.5, 6.5]) {
      addMUV('magic-battlements.glb', 1.70, 9.40, v, Math.PI / 2, 1.0);
    }
    addMUV('magic-battlements.glb', 16.3, 9.26, 14.55, 0, 1.0);
    addMUV('magic-battlements.glb', 10.45, 9.26, 7.2, Math.PI / 2, 1.0);
    addMUV('magic-battlements.glb', 22.25, 9.26, 7.2, Math.PI / 2, 1.0);

    // 6) LUZES MAGICAS NOTURNAS (janelas, ponte, interiores legiveis + 3 caldeiroes no lago)
    area2Lights.push(
      ['#ffbe55',  4.0,  7.6,  9.7, 7.0, 22, 'candle'],
      ['#ffca66', -7.5,  6.8, 14.5, 6.0, 24],
      ['#ffca66', 14.2,  6.8, 20.0, 6.5, 24],
      ['#ffbe55', 14.4, 15.8, 10.6, 5.5, 26],
      ['#b855ff', -11.8, 2.6, 22.8, 4.5, 14],
      ['#38f288',  -5.8, 2.6, 24.2, 4.5, 14],
      ['#ffca66',  4.8,  5.5, -4.0, 6.0, 22],
      ['#ffbe55', 11.5,  6.0, -21.0, 5.5, 24],
      ['#ffbe55', 34.0,  6.5, -6.0, 6.0, 26],
      ['#ffca66', -30.0, 6.5,  2.0, 5.5, 24],
      ['#ffca66', 14.5,  6.8, 10.0, 8.0, 22],
      ['#ffca66', 14.5,  3.8,  9.5, 9.0, 24],
      ['#ffca66', 16.5,  5.8,  3.0, 8.5, 22],
      ['#ffbb55', -3.5,  6.4, -11.5, 8.0, 22, 'candle'],
      ['#ffca66', -7.5,  6.4,  5.0, 6.5, 20],
    );
  }

  // ============================================================
  //  OTIMIZACAO DE RENDER (Safari/Mac) — 100% compativel com editor e colisao
  //  1) Quantiza 111 cores quase identicas de boxes para 18 tons fieis (-186 draw calls)
  //  2) Marca shadow: false em GLBs distantes/baixos/planos (-23 draw calls no shadow pass)
  // ============================================================
  {
    const PALETTE = [
      { hex: '#1e2433', r: 0x1e, g: 0x24, b: 0x33, look: 'stone' },
      { hex: '#2a3245', r: 0x2a, g: 0x32, b: 0x45, look: 'stone' },
      { hex: '#384154', r: 0x38, g: 0x41, b: 0x54, look: 'stone' },
      { hex: '#495264', r: 0x49, g: 0x52, b: 0x64, look: 'stone' },
      { hex: '#5a6375', r: 0x5a, g: 0x63, b: 0x75, look: 'stone' },
      { hex: '#262a2e', r: 0x26, g: 0x2a, b: 0x2e, look: 'stone' },
      { hex: '#4a4f55', r: 0x4a, g: 0x4f, b: 0x55, look: 'stone' },
      { hex: '#72787e', r: 0x72, g: 0x78, b: 0x7e, look: 'stone' },
      { hex: '#c8daf0', r: 0xc8, g: 0xda, b: 0xf0, look: 'snow' },
      { hex: '#9ab2cc', r: 0x9a, g: 0xb2, b: 0xcc, look: 'snow' },
      { hex: '#462e1e', r: 0x46, g: 0x2e, b: 0x1e, look: 'plank' },
      { hex: '#5a3c26', r: 0x5a, g: 0x3c, b: 0x26, look: 'plank' },
      { hex: '#6c543c', r: 0x6c, g: 0x54, b: 0x3c, look: 'fence' },
      { hex: '#243860', r: 0x24, g: 0x38, b: 0x60, look: 'stone' },
      { hex: '#c99432', r: 0xc9, g: 0x94, b: 0x32, look: 'plank' },
      { hex: '#a02622', r: 0xa0, g: 0x26, b: 0x22, look: 'stone' },
      { hex: '#465a46', r: 0x46, g: 0x5a, b: 0x46, look: 'stone' },
      { hex: '#e8822c', r: 0xe8, g: 0x82, b: 0x2c, look: 'stone' },
    ];
    const hexToRgb = (h) => {
      const s = h.replace('#', '');
      const n = parseInt(s.length === 3 ? s.split('').map(c => c + c).join('') : s, 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };
    const cache = new Map();
    const mapColor = (c) => {
      if (!c || typeof c !== 'string' || !c.startsWith('#')) return null;
      const k = c.toLowerCase();
      if (cache.has(k)) return cache.get(k);
      const [r, g, b] = hexToRgb(k);
      let best = PALETTE[0], bestD = Infinity;
      for (const p of PALETTE) {
        const dr = r - p.r, dg = g - p.g, db = b - p.b;
        const d = dr * dr * 2 + dg * dg * 4 + db * db * 3;
        if (d < bestD) { bestD = d; best = p; }
      }
      cache.set(k, best);
      return best;
    };
    for (const o of boxes) {
      if (o.hide || (o.ramp && o.ramp.hf)) continue;
      const p = mapColor(o.c);
      if (p && p.hex) {
        o.c = p.hex;
        if (!o.look) o.look = p.look;
      }
    }

    const NO_SHADOW_SRCS = new Set([
      'mountain-peak.glb', 'north-cliff.glb', 'radar-tower.glb',
      'roads-area1.glb', 'se-slope.glb', 'curved-rails.glb',
      'dry-grass.glb', 'snow-drift.glb', 'magic-window.glb',
      'magic-battlements.glb', 'sandbag-stack.glb', 'ammo-rack.glb',
      'shell-rack.glb', 'tire-stack.glb', 'jersey-redwhite.glb',
      'crate-wood.glb', 'step-ladder.glb', 'camo-net.glb',
      'sw-barrels-climb.glb', 'vault-door.glb', 'locker-bank.glb',
      'magic-cauldron-purple.glb', 'magic-cauldron-green.glb',
    ]);
    for (const m of models) {
      const fn = m.src ? m.src.split('/').pop() : '';
      if (NO_SHADOW_SRCS.has(fn)) m.shadow = false;
    }
  }

  // PORTA LESTE DO DEPOSITO: nova passagem da Rua Central para o Salao Norte.
  // Indices existentes preservados; demais partes acrescentadas ao fim (editor tecla O).
  {
    const RY_D = -0.2269, C_D = Math.cos(RY_D), S_D = Math.sin(RY_D);
    const A = -12.55, Z = -10.45, TOP = 6.60;
    const coords = (u0, y0, v0, u1, y1, v1) => {
      const um = (u0 + u1) / 2, vm = (v0 + v1) / 2;
      const hu = (u1 - u0) / 2, hv = (v1 - v0) / 2;
      const x = C_D * um + S_D * vm, z = -S_D * um + C_D * vm;
      return [x - hu, y0, z - hv, x + hu, y1, z + hv];
    };
    const check = (idx, expected) => {
      const o = boxes[idx];
      if (!o || !o.b || o.b.some((v, k) => Math.abs(v - coords(...expected)[k]) > 0.035))
        throw new Error('Porta deposito: geometria inesperada em boxes[' + idx + ']');
      return o;
    };
    const defs = {
      floor:  [4480, [-13.2, 3.26, -21.6, 1.95, 3.81, -2.0]],
      wall:   [4501, [0.2, 0.5, -21.6, 1.95, 9.4, -2.0]],
      inner:  [4502, [0.14, 3.81, -20.9, 0.22, 6.06, -2.3]],
      outer:  [4668, [1.92, 1.2, -21.6, 2.00, 4.15, 14.2]],
      upper:  [4671, [1.94, 4.9, -12.6, 2.06, 6.5, -10.4]],
      lower:  [4672, [1.96, 2.0, -12.4, 2.06, 3.5, -10.6]],
    };
    for (const [idx, d] of Object.values(defs)) check(idx, d);
    const add = (d, c, look = 'stone', extra = {}) => {
      boxes.push({ b: coords(...d), c, ry: RY_D, look, ...extra });
    };
    const clone = (o, d) => { boxes.push({ ...o, b: coords(...d) }); };

    // Parede principal: lado norte no indice original; lado sul e verga no fim.
    for (const key of ['wall', 'inner', 'outer']) {
      const [idx, d] = defs[key];
      const o = boxes[idx];
      o.b = coords(d[0], d[1], d[2], d[3], d[4], A);
      clone(o, [d[0], d[1], Z, d[3], d[4], d[5]]);
      if (key === 'wall') clone(o, [d[0], TOP, A, d[3], d[4], Z]);
    }

    // Piso sob a parede rebaixado somente no vao, para os degraus de acesso.
    {
      const [idx, d] = defs.floor, o = boxes[idx];
      o.b = coords(d[0], d[1], d[2], d[3], d[4], A);
      clone(o, [d[0], d[1], Z, d[3], d[4], d[5]]);
      clone(o, [d[0], d[1], A, 0.2, d[4], Z]);
    }

    // Paineis decorativos que ocupavam o vao: mesmos indices, sem malha e sem colisao.
    for (const key of ['upper', 'lower']) {
      const o = boxes[defs[key][0]];
      const cx = (o.b[0] + o.b[3]) / 2, cy = (o.b[1] + o.b[4]) / 2, cz = (o.b[2] + o.b[5]) / 2;
      o.b = [cx - 0.002, cy - 0.002, cz - 0.002, cx + 0.002, cy + 0.002, cz + 0.002];
      Object.assign(o, { hide: true, noCol: true, cover: false });
    }

    // Degraus dentro da espessura da parede: Rua Central -> piso interno 3,81 m.
    add([1.50, 2.40, A + 0.15, 2.00, 3.12, Z - 0.15], '#5a6375');
    add([1.04, 2.40, A + 0.15, 1.50, 3.35, Z - 0.15], '#5a6375');
    add([0.58, 2.40, A + 0.15, 1.04, 3.58, Z - 0.15], '#5a6375');
    add([0.20, 2.40, A + 0.15, 0.58, 3.81, Z - 0.15], '#5a6375');

    // Batentes inseridos nas bordas do vao, sem ultrapassar o volume original da parede.
    // Vao livre: 1,80 m de largura por 2,64 m acima do piso interno.
    const AI = A + 0.15, ZI = Z - 0.15, TI = TOP - 0.15;
    for (const [v0, v1] of [[A, AI], [ZI, Z]]) {
      add([0.20, 0.50, v0, 1.95, TI, v1], '#462e1e', 'plank');
    }
    add([0.20, TI, A, 1.95, TOP, Z], '#462e1e', 'plank');
    add([1.90, TI + 0.035, A, 1.95, TI + 0.115, Z], '#c99432', 'plank');

    // Janela decorativa imediatamente ao norte: deslocada para ficar sobre parede cega.
    const win = models[273];
    if (!win || !win.src.endsWith('magic-window.glb')) throw new Error('Porta deposito: janela inesperada');
    win.x = C_D * 1.98 + S_D * -13.40;
    win.z = -S_D * 1.98 + C_D * -13.40;

    // Placas internas deslocadas ao longo da mesma parede para nao atravessarem o vao.
    for (const idx of [16, 17]) {
      const p = props[idx];
      if (!p || p.t !== 'screen') throw new Error('Porta deposito: placa inesperada');
      p.x += S_D * -1.50;
      p.z += C_D * -1.50;
    }
  }

  MAPS.push({
    id: 'crossroads-strike',
    dom3Flags,
    name: 'Feitiço Pururuca',
    thumbUrl: 'assets/maps/crossroads-strike/crossroads-strike-capa.jpg',
    desc: 'Castelo-escola de magia à beira de um lago congelado, numa noite de neve e aurora.',
    heavy: true,
    flatSteps: true,
    flatThin: 0.22,
    cheapBevel: true,
    shadowProxy: true,
    mergeProps: true,
    mergeModelParts: true,
    style: {
      // ground removido: relevo cobre 100% do mapa e outlineRects gerava 618 planos/texturas enterrados
      outsideLook: 'snow',
      wall: 'stone',
      gray: 'stone',
      wood: 'plank',
      paint: 'stone',
      boxes: {
        // Pedra de castelo (paredes, fachadas, muralhas, escadas, parapeitos)
        '4f5868': 'stone', '596375': 'stone', '566072': 'stone', '3e475a': 'stone', '3b4250': 'stone',
        '3d4554': 'stone', '48505f': 'stone', '414957': 'stone', '4e5665': 'stone',
        '525a6a': 'stone', '424a58': 'stone', '3e4654': 'stone', '3c4452': 'stone',
        '353c49': 'stone', '313845': 'stone', '555e6e': 'stone', '525a69': 'stone',
        '505868': 'stone', '576070': 'stone', '495160': 'stone', '343c4c': 'stone',
        '323a4a': 'stone', '353e4e': 'stone', '2d3a52': 'stone', '39404e': 'stone',
        '2f3644': 'stone', '343d4c': 'stone', '323b4a': 'stone', '353d4b': 'stone',
        '3a4252': 'stone', '4e4754': 'stone',
        // Ardosia escura (telhados, beirais, ferragens)
        '283042': 'stone', '2a3245': 'stone', '2c3447': 'stone', '333b4e': 'stone',
        '374054': 'stone', '384155': 'stone', '3c4558': 'stone', '3e475a': 'stone',
        '424b5e': 'stone', '4b5466': 'stone', '525c6e': 'stone', '394256': 'stone',
        '222838': 'stone', '23293a': 'stone', '202636': 'stone', '262d3e': 'stone',
        '1c2230': 'stone', '1f2535': 'stone', '293143': 'stone', '242a3b': 'stone',
        '283041': 'stone', '30384b': 'stone', '323a4d': 'stone', '2d3548': 'stone',
        '31394c': 'stone', '343c4f': 'stone', '353d50': 'stone', '454e60': 'stone',
        '485163': 'stone',
        // Pisos de pedra escura
        '45494d': 'stone', '4e4b45': 'stone', '4e5358': 'stone', '3a3f44': 'stone', '2e3338': 'stone',
        // Madeira quente (baus, vigas, estrados)
        '5c3c24': 'plank', '3f2818': 'plank', '523520': 'plank', '5e3e26': 'plank',
        '4d321e': 'plank', '583923': 'plank', '4a3022': 'plank', '6e523a': 'fence', '54402e': 'fence',
        // Rocha noturna
        '2b3242': 'stone', '262d3c': 'stone', '232938': 'stone',
        // Neve noturna acumulada nos telhados
        cbdcf2: 'snow', bdd0e8: 'snow', b8cce4: 'snow', a6bdd8: 'snow', c4d6ec: 'snow',
      },
    },
    size: [60, 42],
    bounds: { minX: -58.54, maxX: 58.54, minZ: -40.78, maxZ: 40.78, outline: OUTLINE },
    wallH: 0.12,
    wallColor: [C.concrete, C.concreteDark],
    terrainColors: {
      stops: [[0.20, '#163056'], [1.38, '#234a78'], [1.75, '#7c9bc0'], [3.60, '#9cb8d8'], [5.20, '#b9d0ea']],
      steep: '#242b3c',
      look: 'snow',
    },
    palette: {
      sky: '#071228',
      fog: ['#0d1c38', 65, 235],
      ground: '#9fb9d8',
      hemi: ['#94b9ec', '#333f58', 1.48],
      sun: ['#cce2ff', 1.18],
      clouds: false,
      stars: true,
      // Otimizacao Safari: 2 PointLights estrategicas (Deposito + Anexo) em vez de 26
      lights: [
        ['#ffbe55', -5.5, 6.8, -5.0, 11.5, 34],
        ['#ffca66', 15.5, 6.2,  8.5, 11.5, 34],
      ],
    },
    weather: { n: 450, color: 0xdceaff, size: 0.09, fall: 3.2, wind: [1.0, 0, 0.3], top: 32 },
    boxes, props, models, waypoints,
    spawns: [[-28.9, -37.2], [-34.0, -20.0], [-46.3, -1.8], [-25.1, -0.7], [-15.2, -29.4], [48.0, 2.0], [42.0, 26.0], [36.0, -20.0]].map(([x, z]) => [x, z, groundH(x, z)]),
    pickups: [['ammo', -34.0, -20.0, groundH(-34.0, -20.0)], ['health', -25.1, -0.7, groundH(-25.1, -0.7)], ['grenade', -20.6, 24.8, groundH(-20.6, 24.8)]],
    showcase: [-28.9, groundH(-28.9, -37.2), -37.2],
    view: [-25, 76, -5, 0, -1.56],
  });
}

// ============================================================
//  TEXTURAS PROCEDURAIS RICAS (texturas2) — Crossroads Strike
//  100% autocontido neste arquivo (zero edição em world.js / block-models.js).
//  Hook escopado exclusivamente a world:crossroads-strike:
//   1) Terreno ('relevo'): CanvasTexture 2048x2048 de mundo (~6cm/px) com neve variada,
//      lama/terra escura orgânica e rastros de pneu quebrados nas vias/pátios,
//      acúmulo branco junto às paredes e lago congelado com trincas finas,
//      manchas de neve soprada e specularMap de brilho suave.
//   2) Modelos GLB ('blockModels'): UVs em projeção caixa (triplanar em metros) +
//      7 materiais compartilhados com CanvasTexture 512x512 (contêiner ISO, veículos/BTR,
//      concreto PO-2, sacos de areia/juta, madeira/caixotes, rocha, estrada/asfalto sujo).
// ============================================================
if (typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__csTexHookV2) {
  window.__csTexHookV2 = true;
  import('three').then((THREE) => {
    const _seedRng = (s) => {
      let a = s >>> 0;
      return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    };
    const _hash2 = (ix, iy) => {
      let n = Math.imul(ix, 374761393) + Math.imul(iy, 668265263);
      n = Math.imul(n ^ (n >>> 13), 1274126177);
      return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
    };
    const _vnoise = (x, y) => {
      const ix = Math.floor(x), iy = Math.floor(y);
      const fx = x - ix, fy = y - iy;
      const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
      const a = _hash2(ix, iy), b = _hash2(ix + 1, iy);
      const c = _hash2(ix, iy + 1), d = _hash2(ix + 1, iy + 1);
      return (a * (1 - ux) + b * ux) * (1 - uy) + (c * (1 - ux) + d * ux) * uy;
    };

    // --- 1) DOMO CELESTE NOTURNO COM ESTRELAS E AURORA BOREAL VERDE + ROXA (Arte 6!) ---
    let _skyTex = null;
    function getAuroraSkyTex() {
      if (_skyTex) return _skyTex;
      const W = 1024, H = 512;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const ctx = c.getContext('2d');
      // Gradiente azul-marinho noturno profundo
      const bg = ctx.createLinearGradient(0, 0, 0, H);
      bg.addColorStop(0.00, '#040a1a');
      bg.addColorStop(0.32, '#081533');
      bg.addColorStop(0.54, '#0f234a');
      bg.addColorStop(0.75, '#0b1834');
      bg.addColorStop(1.00, '#060e20');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);

      const rng = _seedRng(6062026);
      // Estrelas cintilantes na metade superior
      for (let i = 0; i < 900; i++) {
        const x = rng() * W, y = rng() * H * 0.56;
        const r = 0.6 + rng() * 1.6;
        const a = 0.35 + rng() * 0.65;
        ctx.fillStyle = rng() < 0.18 ? 'rgba(190,230,255,' + a.toFixed(2) + ')' : 'rgba(255,252,240,' + a.toFixed(2) + ')';
        ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }

      // Cortinas de AURORA BOREAL (verde-esmeralda e roxo-violeta arqueando pelo ceu!)
      ctx.save();
      ctx.globalCompositeOperation = 'screen';
      const drawAuroraRibbon = (yBase, amp, phase, colTop, colMid, height, freq) => {
        for (let x = 0; x < W; x += 2) {
          const u = (x / W) * Math.PI * 2;
          const wave = Math.sin(u * freq + phase) * amp + Math.sin(u * (freq * 2.1) - phase * 0.7) * (amp * 0.42);
          const y0 = yBase + wave;
          const h = height * (0.65 + 0.45 * Math.sin(u * 3.0 + phase * 1.3));
          const intensity = 0.38 + 0.42 * Math.pow(0.5 + 0.5 * Math.sin(u * 2.0 + phase), 1.4);
          const g = ctx.createLinearGradient(0, y0 - h, 0, y0 + h * 0.25);
          g.addColorStop(0.0, 'rgba(0,0,0,0)');
          g.addColorStop(0.35, colTop.replace('A', (intensity * 0.55).toFixed(3)));
          g.addColorStop(0.75, colMid.replace('A', (intensity * 0.85).toFixed(3)));
          g.addColorStop(1.0, 'rgba(0,0,0,0)');
          ctx.fillStyle = g;
          ctx.fillRect(x - 2, y0 - h, 6, h * 1.25);
        }
      };
      drawAuroraRibbon(H * 0.36, 26, 0.4, 'rgba(150, 75, 255, A)', 'rgba(42, 245, 162, A)', 95, 2.0);
      drawAuroraRibbon(H * 0.29, 22, 2.1, 'rgba(175, 85, 255, A)', 'rgba(60, 235, 195, A)', 80, 3.0);
      drawAuroraRibbon(H * 0.41, 18, 4.0, 'rgba(48, 220, 150, A)', 'rgba(140, 80, 245, A)', 65, 2.0);
      ctx.restore();

      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.userData.shared = true;
      _skyTex = tex;
      return tex;
    }

    function mountAuroraSky(group) {
      if (group.getObjectByName('cs-aurora-sky')) return;
      const geo = new THREE.SphereGeometry(205, 32, 20);
      const mat = new THREE.MeshBasicMaterial({
        map: getAuroraSkyTex(),
        side: THREE.BackSide,
        fog: false,
        depthWrite: false,
      });
      mat.userData.shared = true;
      const sky = new THREE.Mesh(geo, mat);
      sky.name = 'cs-aurora-sky';
      sky.raycast = () => {};
      sky.userData.skipOutline = true;
      group.add(sky);
    }

    // --- 2) VELAS FLUTUANTES INSTANCIADAS (apenas 2 draw calls!) + VAPOR MAGICO DOS CALDEIROES (2 draw calls!) ---
    let _smokeTex = null;
    function getSmokeTex() {
      if (_smokeTex) return _smokeTex;
      const S = 128;
      const c = document.createElement('canvas'); c.width = S; c.height = S;
      const ctx = c.getContext('2d');
      const g = ctx.createRadialGradient(S * 0.5, S * 0.5, 4, S * 0.5, S * 0.5, S * 0.48);
      g.addColorStop(0.0, 'rgba(255,255,255,0.85)');
      g.addColorStop(0.45, 'rgba(255,255,255,0.40)');
      g.addColorStop(1.0, 'rgba(255,255,255,0.0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, S, S);
      const tex = new THREE.CanvasTexture(c);
      tex.userData.shared = true;
      _smokeTex = tex;
      return tex;
    }

    function mountMagicAtmosphere(group) {
      if (group.getObjectByName('cs-magic-fx')) return;
      const fx = new THREE.Group();
      fx.name = 'cs-magic-fx';

      // A) 16 Velas Flutuantes discretas (6 sobre a agua do lago fora das rotas + 10 nos tetos internos)
      const candles = [
        // 6 sobre o lago congelado (lado oeste/sul fora de rotas)
        [-13.5, groundH(-13.5, 29.0) + 2.0, 29.0, 0.72],
        [ -9.0, groundH( -9.0, 31.5) + 2.6, 31.5, 0.65],
        [ -4.5, groundH( -4.5, 33.0) + 1.9, 33.0, 0.78],
        [  0.5, groundH(  0.5, 34.5) + 2.4, 34.5, 0.68],
        [  5.0, groundH(  5.0, 35.5) + 2.1, 35.5, 0.70],
        [-11.0, groundH(-11.0, 26.5) + 2.8, 26.5, 0.62],
        // 6 no teto interno do Deposito
        [-8.0, 7.6, -15.0, 0.55], [-3.0, 7.4, -12.0, 0.60], [-6.5, 7.7, -6.5, 0.52],
        [-9.0, 7.5,   3.5, 0.58], [-4.5, 7.6,   7.5, 0.55], [-7.5, 7.4,  10.0, 0.54],
        // 4 no teto interno do Anexo
        [12.5, 7.8,  6.5, 0.54], [16.0, 7.9,  9.5, 0.56],
        [13.5, 7.7, 13.0, 0.52], [17.5, 7.8, 12.0, 0.55],
      ];

      const bodyGeo = new THREE.CylinderGeometry(0.06, 0.07, 0.48, 6);
      const bodyMat = new THREE.MeshBasicMaterial({ color: 0xf4e8ce });
      bodyMat.userData.shared = true;
      const bodyIM = new THREE.InstancedMesh(bodyGeo, bodyMat, candles.length);
      bodyIM.raycast = () => {}; bodyIM.userData.skipOutline = true;

      const flameGeo = new THREE.ConeGeometry(0.085, 0.30, 6);
      const flameMat = new THREE.MeshBasicMaterial({ color: 0xffd866, fog: false });
      flameMat.userData.shared = true;
      const flameIM = new THREE.InstancedMesh(flameGeo, flameMat, candles.length);
      flameIM.raycast = () => {}; flameIM.userData.skipOutline = true;

      const mtx = new THREE.Matrix4(), pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3();
      candles.forEach(([x, y, z, s], idx) => {
        pos.set(x, y, z); sc.set(1, s, 1);
        mtx.compose(pos, q, sc);
        bodyIM.setMatrixAt(idx, mtx);
        pos.set(x, y + 0.24 * s + 0.14, z); sc.set(1, 1, 1);
        mtx.compose(pos, q, sc);
        flameIM.setMatrixAt(idx, mtx);
      });
      bodyIM.instanceMatrix.needsUpdate = true;
      flameIM.instanceMatrix.needsUpdate = true;
      fx.add(bodyIM, flameIM);

      // B) Vapor Magico suave nos 3 caldeiroes discretos na borda externa do lago
      const cauldrons = [
        [-11.8, 22.8, 'p'], [-5.8, 24.2, 'g'], [0.2, 25.6, 'p'],
      ];
      const smokeGeo = new THREE.PlaneGeometry(1.25, 1.25);
      const mkVapor = (kind, hex) => {
        const list = cauldrons.filter((c) => c[2] === kind);
        const puffsPer = 6;
        const mat = new THREE.MeshBasicMaterial({
          map: getSmokeTex(), color: hex, transparent: true, opacity: 0.52,
          blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
        });
        mat.userData.shared = true;
        const im = new THREE.InstancedMesh(smokeGeo, mat, list.length * puffsPer);
        im.raycast = () => {}; im.userData.skipOutline = true;
        const eul = new THREE.Euler();
        let idx = 0;
        for (const [cx, cz] of list) {
          const gy = groundH(cx, cz);
          for (let h = 0; h < 3; h++) {
            const py = gy + 1.30 + h * 0.65;
            const s = 0.78 + h * 0.28;
            for (const ang of [0, Math.PI * 0.5]) {
              eul.set(0, ang + h * 0.4, 0); q.setFromEuler(eul);
              pos.set(cx + Math.sin(h * 1.9) * 0.10, py, cz + Math.cos(h * 2.1) * 0.10);
              sc.set(s, s * 1.15, 1); mtx.compose(pos, q, sc);
              im.setMatrixAt(idx++, mtx);
            }
          }
        }
        im.instanceMatrix.needsUpdate = true;
        fx.add(im);
      };
      mkVapor('p', 0xc652ff);
      mkVapor('g', 0x38ff8c);

      group.add(fx);
    }

    // --- 3) TERRENO 2048x2048 NOTURNO: NEVE AZULADA + LAGO CONGELADO ESCURO COM REFLEXO DA AURORA ---
    let _terrainMaps = null;
    function getTerrainMaps() {
      if (_terrainMaps) return _terrainMaps;
      const W = 1024, H = 1024;
      const X0 = -63, XW = 126, Z0 = -45, ZH = 90;
      const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d');

      const BW = 256, BH = 256;
      const baseC = document.createElement('canvas'); baseC.width = BW; baseC.height = BH;
      const bctx = baseC.getContext('2d');
      const img = bctx.createImageData(BW, BH);
      const data = img.data;

      const specC = document.createElement('canvas'); specC.width = BW; specC.height = BH;
      const sctx = specC.getContext('2d');
      const simg = sctx.createImageData(BW, BH);
      const sdata = simg.data;

      for (let py = 0; py < BH; py++) {
        const z = Z0 + (py / (BH - 1)) * ZH;
        for (let px = 0; px < BW; px++) {
          const x = X0 + (px / (BW - 1)) * XW;
          const h = groundH(x, z);
          const n1 = _vnoise(x * 0.16, z * 0.16);
          const n2 = _vnoise(x * 0.55 + 17.3, z * 0.55 - 9.1);
          const n3 = _vnoise(x * 1.65 - 4.7, z * 1.65 + 23.8);
          const idx = (py * BW + px) * 4;

          const inLakeZone = (x > -24 && x < 42 && z > 18 && z < 44);
          const lakeFactor = inLakeZone ? Math.max(0, Math.min(1, (1.68 - h) / 0.36)) : 0;

          if (lakeFactor > 0.02) {
            // Lago congelado escuro azul-marinho com reflexo suave verde/roxo da aurora e caldeiroes!
            const snowDrift = Math.max(0, Math.min(1, (n1 * 0.72 + n2 * 0.28 - 0.56) * 2.6));
            const depth = Math.max(0, Math.min(1, (1.55 - h) / 1.1));
            let r = 24 + (1 - depth) * 28 + n2 * 18;
            let g = 52 + (1 - depth) * 42 + n2 * 22;
            let b = 96 + (1 - depth) * 52 + n3 * 22;
            // Reflexo da aurora e dos caldeiroes sobre o gelo do lago (Arte 6!)
            const aurWave = _vnoise(x * 0.14 + 3.2, z * 0.20 - 1.5);
            const greenRef = Math.max(0, (aurWave - 0.44) * 1.6) * (1 - snowDrift * 0.7);
            const purpRef = Math.max(0, (0.56 - aurWave) * 1.5) * (1 - snowDrift * 0.7);
            r += purpRef * 58 + greenRef * 10;
            g += greenRef * 82 + purpRef * 16;
            b += purpRef * 78 + greenRef * 42;
            // Placas de neve azulada no gelo
            r = r * (1 - snowDrift * 0.72) + 178 * (snowDrift * 0.72);
            g = g * (1 - snowDrift * 0.72) + 198 * (snowDrift * 0.72);
            b = b * (1 - snowDrift * 0.72) + 225 * (snowDrift * 0.72);

            const bgShade = n1 * 0.62 + n2 * 0.26 + n3 * 0.12;
            const bgR = 148 + bgShade * 64, bgG = 168 + bgShade * 58, bgB = 198 + bgShade * 44;
            data[idx]     = Math.min(255, Math.max(0, bgR * (1 - lakeFactor) + r * lakeFactor));
            data[idx + 1] = Math.min(255, Math.max(0, bgG * (1 - lakeFactor) + g * lakeFactor));
            data[idx + 2] = Math.min(255, Math.max(0, bgB * (1 - lakeFactor) + b * lakeFactor));
            data[idx + 3] = 255;

            const sp = Math.round(lakeFactor * (1 - snowDrift * 0.85) * 210);
            sdata[idx] = sp; sdata[idx + 1] = Math.round(sp * 1.1); sdata[idx + 2] = Math.min(255, Math.round(sp * 1.25)); sdata[idx + 3] = 255;
          } else {
            // Neve noturna azulada-prateada (legivel para atirar, sem branco estourado)
            const shade = n1 * 0.62 + n2 * 0.26 + n3 * 0.12;
            data[idx]     = Math.min(255, 148 + shade * 64);
            data[idx + 1] = Math.min(255, 168 + shade * 58);
            data[idx + 2] = Math.min(255, 198 + shade * 44);
            data[idx + 3] = 255;
            sdata[idx + 3] = 255;
          }
        }
      }
      bctx.putImageData(img, 0, 0);
      sctx.putImageData(simg, 0, 0);
      ctx.drawImage(baseC, 0, 0, W, H);

      // Trincas sutis no gelo do lago (elegantes, sem teia pesada)
      const rng = _seedRng(20261230);
      const wx2px = (x) => ((x - X0) / XW) * W;
      const wz2py = (z) => ((z - Z0) / ZH) * H;
      for (let i = 0; i < 18; i++) {
        let cx = -12 + rng() * 38, cz = 22 + rng() * 16;
        if (groundH(cx, cz) > 1.50) continue;
        let a = rng() * Math.PI * 2;
        ctx.save();
        ctx.strokeStyle = 'rgba(175, 225, 255, 0.28)';
        ctx.lineWidth = 1.6;
        ctx.beginPath(); ctx.moveTo(wx2px(cx), wz2py(cz));
        for (let s = 0; s < 10; s++) {
          a += (rng() - 0.5) * 0.5;
          cx += Math.cos(a) * 0.85; cz += Math.sin(a) * 0.85;
          if (groundH(cx, cz) > 1.56) break;
          ctx.lineTo(wx2px(cx), wz2py(cz));
        }
        ctx.stroke();
        ctx.restore();
      }

      // Caminhos de pedra/neve pisada nas vias (substituindo lama militar!)
      const paintPath = (pts, halfW) => {
        ctx.save();
        ctx.lineCap = 'round'; ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(66, 78, 102, 0.42)';
        ctx.lineWidth = (halfW * 2 / XW) * W;
        ctx.beginPath();
        pts.forEach(([x, z], i) => { if (i === 0) ctx.moveTo(wx2px(x), wz2py(z)); else ctx.lineTo(wx2px(x), wz2py(z)); });
        ctx.stroke();
        ctx.restore();
      };
      paintPath([[-36, -24], [-18, -28], [0, -24], [16, -22], [32, -16]], 2.8);
      paintPath([[5.5, -18], [4.5, 0], [4.0, 14], [2.5, 22]], 2.6);
      paintPath([[-35, 28], [-22, 26], [-12, 23]], 2.4);

      const map = new THREE.CanvasTexture(canvas);
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      map.userData.shared = true;
      const specularMap = new THREE.CanvasTexture(specC);
      specularMap.userData.shared = true;
      _terrainMaps = { map, specularMap };
      return _terrainMaps;
    }

    // --- 4) MATERIAIS DE PROJECAO CAIXA PARA GLBs TEMATICOS + EMISSIVO SELETIVO ---
    let _glbMats = null;
    function getGlbMats() {
      if (_glbMats) return _glbMats;
      const mkMat = (drawFn, seed, emissiveBoost = false) => {
        const S = 256;
        const c = document.createElement('canvas'); c.width = S; c.height = S;
        const ctx = c.getContext('2d');
        drawFn(ctx, S, _seedRng(seed));
        const tex = new THREE.CanvasTexture(c);
        tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
        tex.colorSpace = THREE.SRGBColorSpace;
        tex.anisotropy = 4;
        tex.userData.shared = true;
        const mat = new THREE.MeshToonMaterial({ color: 0xffffff, vertexColors: true, map: tex });
        if (emissiveBoost) {
          mat.onBeforeCompile = (shader) => {
            shader.fragmentShader = shader.fragmentShader.replace(
              ['#include <emissivemap_fragment>','#ifdef USE_COLOR','float isGold = step(0.74, vColor.r) * step(0.54, vColor.g) * (1.0 - step(0.75, vColor.b));','float isGreen = step(0.75, vColor.g) * (1.0 - step(0.45, vColor.r));','float isPurp = step(0.55, vColor.r) * step(0.75, vColor.b) * (1.0 - step(0.48, vColor.g));','float glowMask = clamp(isGold + isGreen + isPurp, 0.0, 1.0);','totalEmissiveRadiance += vColor.rgb * glowMask * 1.85;','#endif'].join(String.fromCharCode(10))
            );
          };
        }
        mat.userData.shared = true;
        return mat;
      };

      // Pedra de castelo em blocos irregulares com argamassa escura
      const stoneDraw = (ctx, S, rng) => {
        ctx.fillStyle = '#c8cdd6'; ctx.fillRect(0, 0, S, S);
        const rows = 8, rh = S / rows;
        for (let r = 0; r < rows; r++) {
          const off = (r % 2) * 48;
          for (let x = -64; x < S + 64; x += 96) {
            const v = 186 + Math.floor((rng() - 0.5) * 42);
            ctx.fillStyle = 'rgb(' + v + ',' + (v + 3) + ',' + (v + 10) + ')';
            ctx.fillRect(x + off + 3, r * rh + 3, 90, rh - 6);
          }
          ctx.fillStyle = 'rgba(20, 24, 34, 0.55)';
          ctx.fillRect(0, r * rh, S, 3);
        }
        for (let i = 0; i < 60; i++) {
          const x = rng() * S, y = rng() * S, rad = 14 + rng() * 38;
          const g = ctx.createRadialGradient(x, y, 2, x, y, rad);
          g.addColorStop(0, rng() < 0.65 ? 'rgba(28,34,48,0.24)' : 'rgba(220,235,255,0.18)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, rad, 0, Math.PI * 2); ctx.fill();
        }
      };

      // Madeira rica de baus e carrocas
      const woodDraw = (ctx, S, rng) => {
        ctx.fillStyle = '#dfd6c8'; ctx.fillRect(0, 0, S, S);
        for (let y = 0; y < S; y += 64) {
          const sh = 206 + Math.floor((rng() - 0.5) * 34);
          ctx.fillStyle = 'rgb(' + sh + ',' + (sh - 10) + ',' + (sh - 20) + ')';
          ctx.fillRect(0, y, S, 64);
          for (let k = 0; k < 20; k++) {
            ctx.fillStyle = rng() < 0.6 ? 'rgba(50,30,15,0.22)' : 'rgba(255,245,225,0.14)';
            ctx.fillRect(0, y + rng() * 64, S, 1.5 + rng() * 2);
          }
          ctx.fillStyle = 'rgba(25,16,8,0.62)';
          ctx.fillRect(0, y, S, 3);
        }
      };

      // Rocha artica noturna
      const rockDraw = (ctx, S, rng) => {
        ctx.fillStyle = '#ced6e4'; ctx.fillRect(0, 0, S, S);
        for (let i = 0; i < 80; i++) {
          const x = rng() * S, y = rng() * S, r = 16 + rng() * 52;
          const g = ctx.createRadialGradient(x, y, 2, x, y, r);
          g.addColorStop(0, rng() < 0.65 ? 'rgba(30,38,54,0.28)' : 'rgba(220,236,255,0.20)');
          g.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        }
      };

      const stone = mkMat(stoneDraw, 11, false);
      const stoneGlow = mkMat(stoneDraw, 12, true);
      const wood = mkMat(woodDraw, 13, false);
      const woodGlow = mkMat(woodDraw, 14, true);
      const rock = mkMat(rockDraw, 15, false);
      const basicGlow = new THREE.MeshBasicMaterial({ vertexColors: true, fog: true });
      basicGlow.userData.shared = true;

      _glbMats = { stone, stoneGlow, wood, woodGlow, rock, basicGlow };
      return _glbMats;
    }

    function ensureBoxUV(geo, scaleMeters = 2.4) {
      if (!geo || geo.userData._csUvScale === scaleMeters) return;
      const pos = geo.attributes.position;
      if (!pos) return;
      if (!geo.attributes.normal) geo.computeVertexNormals();
      const nor = geo.attributes.normal;
      const n = pos.count;
      const uv = new Float32Array(n * 2);
      const inv = 1 / scaleMeters;
      for (let i = 0; i < n; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        const ax = Math.abs(nor.getX(i)), ay = Math.abs(nor.getY(i)), az = Math.abs(nor.getZ(i));
        if (ay >= ax && ay >= az) { uv[i * 2] = x * inv; uv[i * 2 + 1] = z * inv; }
        else if (ax >= az) { uv[i * 2] = z * inv; uv[i * 2 + 1] = y * inv; }
        else { uv[i * 2] = x * inv; uv[i * 2 + 1] = y * inv; }
      }
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      geo.userData._csUvScale = scaleMeters;
    }

    function applyTerrainEnhancement(mesh) {
      if (!mesh || !mesh.geometry || mesh.userData._csTexApplied) return;
      mesh.userData._csTexApplied = true;
      const geo = mesh.geometry;
      const pos = geo.attributes.position;
      if (!pos) return;
      const X0 = -63, XW = 126, Z0 = -45, ZH = 90;
      const uv = new Float32Array(pos.count * 2);
      for (let i = 0; i < pos.count; i++) {
        uv[i * 2] = (pos.getX(i) - X0) / XW;
        uv[i * 2 + 1] = 1 - (pos.getZ(i) - Z0) / ZH;
      }
      geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
      if (geo.attributes.color) {
        const col = geo.attributes.color;
        for (let i = 0; i < col.count; i++) col.setXYZ(i, 1, 1, 1);
        col.needsUpdate = true;
      }
      const { map, specularMap } = getTerrainMaps();
      const mat = new THREE.MeshPhongMaterial({
        color: 0xffffff,
        map,
        specularMap,
        specular: new THREE.Color('#7ec8ff'),
        shininess: 46,
      });
      mesh.material = mat;
      mesh.castShadow = false;
    }

    function applyModelsEnhancement(holder) {
      if (!holder) return;
      const mats = getGlbMats();
      holder.traverse((o) => {
        if (!o.isMesh || !o.name || o.userData._csGlbTex) return;
        const nm = o.name.toLowerCase();
        let pick = null, sc = 2.4;
        if (nm.includes('magic-window') || nm.includes('magic-greenhouse')) { pick = mats.basicGlow; sc = 2.0; }
        else if (nm.includes('magic-clocktower') || nm.includes('magic-tower') || nm.includes('skybridge') || nm.includes('red-gantry') || nm.includes('magic-cauldron')) { pick = mats.stoneGlow; sc = 2.6; }
        else if (nm.includes('burned-truck') || nm.includes('btr') || nm.includes('tarp-truck')) { pick = mats.woodGlow; sc = 2.0; }
        else if (nm.includes('shipping-container') || nm.includes('container-corrugated') || nm.includes('east-truck') || nm.includes('crate') || nm.includes('ammo-rack') || nm.includes('books-chest') || nm.includes('barrels') || nm.includes('tire') || nm.includes('locker') || nm.includes('shell-rack')) { pick = mats.wood; sc = 1.6; }
        else if (nm.includes('soviet-panel') || nm.includes('viaduct') || nm.includes('jersey') || nm.includes('sandbag') || nm.includes('battlements') || nm.includes('radar') || nm.includes('annex-gable')) { pick = mats.stone; sc = 2.4; }
        else if (nm.includes('rock') || nm.includes('cliff') || nm.includes('se-slope') || nm.includes('roads-area1')) { pick = mats.rock; sc = 3.2; }
        if (!pick) return;
        o.userData._csGlbTex = true;
        if (pick !== mats.basicGlow) ensureBoxUV(o.geometry, sc);
        if (o.geometry.attributes.color) {
          o.material = pick;
        } else if (pick.map) {
          const baseCol = o.material && o.material.color ? o.material.color.clone() : new THREE.Color(0xffffff);
          const m = new THREE.MeshToonMaterial({ color: baseCol, map: pick.map });
          m.userData.shared = true;
          o.material = m;
        }
      });
    }

    // --- 5) MERGE DOS 35 KEGS ESTATICOS (175 meshes/outlines com sombra -> ~4 meshes!) ---
    function mergeStaticKegs(group) {
      if (!group || group.userData._csKegsMerged) return;
      const kegGroups = [];
      for (const ch of group.children) {
        if (ch.isGroup && !ch.name && ch.children.length >= 3 && ch.children.every((c) => c.isMesh && c.geometry && c.geometry.type === 'CylinderGeometry')) {
          kegGroups.push(ch);
        }
      }
      if (kegGroups.length < 4) return;
      group.userData._csKegsMerged = true;
      group.updateMatrixWorld(true);

      const byHex = new Map();
      const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nMat = new THREE.Matrix3();
      for (const kg of kegGroups) {
        for (const m of kg.children) {
          if (!m.isMesh || !m.geometry || m.userData?.isOutline) continue;
          const hex = (m.material && m.material.color) ? m.material.color.getHexString() : 'ffffff';
          if (!byHex.has(hex)) byHex.set(hex, { mat: m.material, pos: [], nor: [] });
          const bucket = byHex.get(hex);
          const g = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry;
          const pAttr = g.attributes.position, nAttr = g.attributes.normal;
          _nMat.getNormalMatrix(m.matrixWorld);
          for (let i = 0; i < pAttr.count; i++) {
            _v.fromBufferAttribute(pAttr, i).applyMatrix4(m.matrixWorld);
            bucket.pos.push(_v.x, _v.y, _v.z);
            if (nAttr) {
              _n.fromBufferAttribute(nAttr, i).applyMatrix3(_nMat).normalize();
              bucket.nor.push(_n.x, _n.y, _n.z);
            }
          }
          if (g !== m.geometry) g.dispose();
        }
        group.remove(kg);
        kg.traverse((o) => { if (o.isMesh && o.geometry) o.geometry.dispose(); });
      }

      const kegHolder = new THREE.Group();
      kegHolder.name = 'cs-kegs-merged';
      for (const [hex, b] of byHex) {
        const geo = new THREE.BufferGeometry();
        geo.setAttribute('position', new THREE.Float32BufferAttribute(b.pos, 3));
        if (b.nor.length === b.pos.length) geo.setAttribute('normal', new THREE.Float32BufferAttribute(b.nor, 3));
        else geo.computeVertexNormals();
        const mesh = new THREE.Mesh(geo, b.mat);
        mesh.name = 'cs-keg:' + hex;
        mesh.castShadow = false;
        mesh.receiveShadow = true;
        mesh.raycast = () => {};
        mesh.userData.skipOutline = true;
        kegHolder.add(mesh);
      }
      group.add(kegHolder);
    }


    // --- 7) BARRIS: 4 cores viram 1 malha com cor por vertice ---
    function mergeKegColors(group) {
      const holder = group && group.getObjectByName('cs-kegs-merged');
      if (!holder || holder.userData._csKegColors) return;
      const meshes = holder.children.filter((o) => o.isMesh && o.visible && typeof o.name === 'string' && o.name.startsWith('cs-keg:'));
      if (meshes.length < 2) return;
      holder.userData._csKegColors = true;
      const pos = [], nor = [], col = [];
      const _c = new THREE.Color();
      for (const mesh of meshes) {
        const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry;
        const pAttr = g.attributes.position, nAttr = g.attributes.normal;
        _c.copy(mesh.material.color);
        for (let i = 0; i < pAttr.count; i++) {
          pos.push(pAttr.getX(i), pAttr.getY(i), pAttr.getZ(i));
          if (nAttr) nor.push(nAttr.getX(i), nAttr.getY(i), nAttr.getZ(i));
          col.push(_c.r, _c.g, _c.b);
        }
        if (g !== mesh.geometry) g.dispose();
        mesh.visible = false;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      if (nor.length === pos.length) geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      else geo.computeVertexNormals();
      geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
      const mat = meshes[0].material.clone();
      mat.color.set(0xffffff);
      mat.vertexColors = true;
      mat.userData.shared = false;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = 'cs-kegs-cores';
      mesh.castShadow = false;
      mesh.receiveShadow = true;
      mesh.raycast = () => {};
      mesh.userData.skipOutline = true;
      holder.add(mesh);
    }

    // --- 8) LETREIROS: 12 planos com textura propria viram 1 atlas ---
    function mergeLabels(group) {
      if (!group || group.userData._csLabelsMerged) return;
      const labels = group.children.filter((o) => o.isMesh && o.visible && o.name === 'cs_lbl' && o.material && o.material.map && o.material.map.image);
      if (labels.length < 2) return;
      group.userData._csLabelsMerged = true;
      group.updateMatrixWorld(true);
      const pad = 2;
      const W = Math.max(...labels.map((o) => o.material.map.image.width)) + pad * 2;
      let H = pad;
      const slots = labels.map((o) => {
        const img = o.material.map.image;
        const y = H;
        H += img.height + pad;
        return { o, img, y, w: img.width, h: img.height };
      });
      const canvas = document.createElement('canvas');
      canvas.width = W; canvas.height = H;
      const ctx = canvas.getContext('2d');
      for (const s of slots) ctx.drawImage(s.img, pad, s.y, s.w, s.h);
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = labels[0].material.map.colorSpace;
      tex.flipY = true;
      tex.userData.shared = false;
      const pos = [], nor = [], uv = [];
      const _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3();
      for (const s of slots) {
        const g = s.o.geometry.index ? s.o.geometry.toNonIndexed() : s.o.geometry;
        const pAttr = g.attributes.position, nAttr = g.attributes.normal, uvAttr = g.attributes.uv;
        _nm.getNormalMatrix(s.o.matrixWorld);
        const u0 = (pad + 0.5) / W, u1 = (pad + s.w - 0.5) / W;
        const vTop = 1 - (s.y + 0.5) / H;
        const vBot = 1 - (s.y + s.h - 0.5) / H;
        for (let i = 0; i < pAttr.count; i++) {
          _v.fromBufferAttribute(pAttr, i).applyMatrix4(s.o.matrixWorld);
          pos.push(_v.x, _v.y, _v.z);
          if (nAttr) {
            _n.fromBufferAttribute(nAttr, i).applyMatrix3(_nm).normalize();
            nor.push(_n.x, _n.y, _n.z);
          }
          const u = uvAttr ? uvAttr.getX(i) : 0;
          const v = uvAttr ? uvAttr.getY(i) : 0;
          uv.push(u0 + u * (u1 - u0), vBot + v * (vTop - vBot));
        }
        if (g !== s.o.geometry) g.dispose();
        s.o.visible = false;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
      if (nor.length === pos.length) geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
      geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
      const mat = labels[0].material.clone();
      mat.map = tex;
      mat.userData.shared = false;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.name = 'cs-lbl-atlas';
      mesh.raycast = () => {};
      mesh.userData.skipOutline = true;
      mesh.castShadow = false;
      group.add(mesh);
    }

    // --- 6) MESCLA VISUAL DAS CAIXAS POR LOOK + CONTORNOS NUMA MALHA SO ---
    // Nao mexe em map.boxes: so o desenho. O editor escolhe caixa por indice, nao pela malha.
    function mergeBoxLooks(group) {
      if (!group || group.userData._csBoxesMerged) return;
      const boxes = group.children.filter((o) => o.isMesh && typeof o.name === 'string' && o.name.startsWith('caixas:') && o.visible);
      if (boxes.length < 2) return;
      group.userData._csBoxesMerged = true;
      group.updateMatrixWorld(true);

      const byLook = new Map();
      const outlineGeos = [];
      const _c = new THREE.Color();
      for (const mesh of boxes) {
        const look = mesh.name.split('|')[1] || 'stone';
        const mapId = mesh.material && mesh.material.map ? mesh.material.map.uuid : '-';
        const key = look + '|' + mapId;
        if (!byLook.has(key)) byLook.set(key, { mat: mesh.material, geos: [], cast: mesh.castShadow, recv: mesh.receiveShadow });
        const bucket = byLook.get(key);
        const g = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
        for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal' && a !== 'uv' && a !== 'color') g.deleteAttribute(a);
        if (!g.attributes.normal) g.computeVertexNormals();
        const n = g.attributes.position.count;
        if (!g.attributes.uv) g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(n * 2), 2));
        let col = g.attributes.color;
        if (!col) {
          col = new THREE.BufferAttribute(new Float32Array(n * 3).fill(1), 3);
          g.setAttribute('color', col);
        }
        _c.copy(mesh.material.color);
        for (let i = 0; i < n; i++) col.setXYZ(i, col.getX(i) * _c.r, col.getY(i) * _c.g, col.getZ(i) * _c.b);
        g.applyMatrix4(mesh.matrixWorld);
        bucket.geos.push(g);

        for (const ch of mesh.children) {
          if (!ch.isMesh || !ch.userData || !ch.userData.isOutline) continue;
          const og = ch.geometry.index ? ch.geometry.toNonIndexed() : ch.geometry.clone();
          for (const a of Object.keys(og.attributes)) if (a !== 'position' && a !== 'normal') og.deleteAttribute(a);
          if (!og.attributes.normal) og.computeVertexNormals();
          og.applyMatrix4(ch.matrixWorld);
          outlineGeos.push({ geo: og, mat: ch.material });
        }
        mesh.visible = false;
      }

      const mergeAttrs = (geos, names) => {
        const counts = {};
        for (const name of names) counts[name] = 0;
        for (const g of geos) for (const name of names) counts[name] += g.attributes[name] ? g.attributes[name].count : 0;
        const out = new THREE.BufferGeometry();
        for (const name of names) {
          const item = name === 'uv' ? 2 : 3;
          const arr = new Float32Array(counts[name] * item);
          let o = 0;
          for (const g of geos) {
            const a = g.attributes[name];
            if (!a) { o += (g.attributes.position.count) * item; continue; }
            arr.set(a.array.subarray(0, a.count * item), o);
            o += a.count * item;
          }
          out.setAttribute(name, new THREE.BufferAttribute(arr, item));
        }
        return out;
      };

      for (const [key, bucket] of byLook) {
        const geo = mergeAttrs(bucket.geos, ['position', 'normal', 'uv', 'color']);
        bucket.geos.forEach((g) => g.dispose());
        const mat = bucket.mat.clone();
        if (mat.map) mat.map.userData.shared = true;
        mat.color.set(0xffffff);
        mat.vertexColors = true;
        mat.userData.shared = false;
        const m = new THREE.Mesh(geo, mat);
        m.name = 'cs-caixas:' + key;
        m.castShadow = false;
        m.receiveShadow = bucket.recv;
        m.raycast = () => {};
        group.add(m);
      }

      if (outlineGeos.length) {
        const geo = mergeAttrs(outlineGeos.map((e) => e.geo), ['position', 'normal']);
        outlineGeos.forEach((e) => e.geo.dispose());
        const om = new THREE.Mesh(geo, outlineGeos[0].mat);
        om.name = 'cs-caixas-contorno';
        om.raycast = () => {};
        om.userData.isOutline = true;
        om.userData.skipOutline = true;
        om.castShadow = false;
        group.add(om);
      }
    }

    const origAdd = THREE.Object3D.prototype.add;
    THREE.Object3D.prototype.add = function (...objs) {
      const res = origAdd.apply(this, objs);
      if (this && this.name === 'world:crossroads-strike') {
        try { mountAuroraSky(this); mountMagicAtmosphere(this); } catch (e) { console.warn('cs-magic-sky:', e); }
        for (const o of objs) {
          if (!o) continue;
          if (o.name === 'relevo' && o.isMesh) {
            try { applyTerrainEnhancement(o); } catch (e) { console.warn('cs-tex relevo:', e); } try { mergeStaticKegs(this); } catch (e) { console.warn('cs-kegs:', e); } const csGroup = this; queueMicrotask(() => { try { mergeBoxLooks(csGroup); } catch (e) { console.warn('cs-boxes:', e); } try { mergeKegColors(csGroup); } catch (e) { console.warn('cs-keg-cores:', e); } try { mergeLabels(csGroup); } catch (e) { console.warn('cs-lbl:', e); } });
          } else if (o.name === 'blockModels') {
            const group = this;
            queueMicrotask(() => {
              const p = group.userData && group.userData.modelsReady;
              if (p && typeof p.then === 'function') {
                p.then(() => { try { applyModelsEnhancement(o); } catch (e) { console.warn('cs-tex models:', e); } });
              } else {
                setTimeout(() => { try { applyModelsEnhancement(o); } catch (e) {} }, 500);
              }
            });
          }
        }
      }
      return res;
    };
  }).catch(() => {});
}
