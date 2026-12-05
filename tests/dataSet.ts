// Reads a set's folder from the disk for the tests: the same files, unchanged.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { readSet, type RawSet } from '../src/data/load';

export const RECORDED = join(__dirname, '..', 'data', 'recorded', '20261205T0639Z');
// The showcase day's folder; a trial copy may be named while the folder has not reached this branch.
export const SHOWCASE = process.env.WEATHER_SHOWCASE_DAY ?? join(__dirname, '..', 'data', 'showcase', 'day');
export const fromDisk = async (address: string): Promise<unknown | null> => (existsSync(address) ? JSON.parse(readFileSync(address, 'utf8')) : null);
export const diskSet = (folder: string): Promise<RawSet> => readSet(folder, fromDisk);
