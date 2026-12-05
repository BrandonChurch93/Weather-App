// Reads a set's folder from the disk for the tests: the same files, unchanged.
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { readSet, type RawSet } from '../src/data/load';

export const RECORDED = join(__dirname, '..', 'data', 'recorded', '20261205T0639Z');
export const SHOWCASE = join(__dirname, '..', 'data', 'showcase', 'day');
export const fromDisk = async (address: string): Promise<unknown | null> => (existsSync(address) ? JSON.parse(readFileSync(address, 'utf8')) : null);
export const diskSet = (folder: string): Promise<RawSet> => readSet(folder, fromDisk);
