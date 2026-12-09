console.log('Setting up the database...\n');

// Resolve relative paths from this script's folder.
process.chdir(__dirname);

// Setup settings: dbFilename should match the one in index.js
const dbFilename = 'music.db';
const setupFile = 'setup.sql';

// Setup objects for sqlite access and file system
const fs = require('node:fs');
const { Database } = require('node:sqlite');

// Create the database if it doesn't exist, then run setup.sql against it
const db = new Database(dbFilename);
try {
	db.exec(fs.readFileSync(setupFile, 'utf8'));
} finally {
	db.close();
}

console.log(`${dbFilename} is ready\n`);
