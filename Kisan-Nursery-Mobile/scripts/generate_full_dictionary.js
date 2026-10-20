const fs = require('fs');
const path = require('path');

const strings = require('./all_strings.json');
console.log('Processing', strings.length, 'strings...');

// Load existing translator dictionary
const { DICTIONARY, DEVANAGARI_MAP } = require('../src/services/translator.ts');
console.log('Existing DICTIONARY keys:', Object.keys(DICTIONARY).length);
console.log('Existing DEVANAGARI_MAP keys:', Object.keys(DEVANAGARI_MAP).length);
