import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadAndValidateDataset } from './csvParser.js';
import { buildMLEngine } from './mlEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const csvPath = path.resolve(__dirname, '..', 'data', 'final_dataset.csv');
const dataset = loadAndValidateDataset(csvPath);
const engine = buildMLEngine(dataset.rows);

const profiles = {
  low: {
    G1: 16, failures: 0, absences: 1, studytime: 3, health: 4, famrel: 5,
    alcohol: 1, social: 2, schoolsup: false, famsup: true, paid: true,
    activities: false, higher: true, internet: true,
  },
  medium: {
    G1: 10, failures: 0, absences: 4, studytime: 2, health: 4, famrel: 4,
    alcohol: 1.5, social: 3, schoolsup: false, famsup: true, paid: false,
    activities: true, higher: true, internet: true,
  },
  high: {
    G1: 6, failures: 2, absences: 16, studytime: 1, health: 3, famrel: 2,
    alcohol: 3.5, social: 4.5, schoolsup: false, famsup: false, paid: false,
    activities: true, higher: false, internet: true,
  },
};

for (const [name, input] of Object.entries(profiles)) {
  const result = engine.predictStudent(input);
  const expected = name === 'low' ? 'LOW' : name === 'medium' ? 'MEDIUM' : 'HIGH';
  if (result.riskLevel !== expected) {
    throw new Error(`${name} profile mismatch: expected ${expected}, received ${result.riskLevel}`);
  }
  if (result.allContributions.length !== 14 || result.topReasons.length !== 3) {
    throw new Error(`${name} profile returned an incomplete contribution breakdown`);
  }
  const probabilityLevel = result.riskPercent < 30 ? 'LOW' : result.riskPercent < 60 ? 'MEDIUM' : 'HIGH';
  if (probabilityLevel !== result.riskLevel) {
    throw new Error(`${name} profile has inconsistent probability and risk level`);
  }
  console.log(`${name.toUpperCase()}: ${result.riskPercent}% ${result.riskLevel}`);
}

console.log('PASS: Live model profiles and 14-feature contribution checks verified.');
