console.log('Running Insert-via-CSV...\n');

// Resolve relative paths from this script's folder.
process.chdir(__dirname);

const dbFilename = 'music.db';

// Set to true to log each row as it's processed. Useful for debugging,
// but will slow down the process.
const printRowLogs = false;

// Setup objects for sqlite access, file system, csv parser, and the file reader
const sq = require('sqlite3');
const fs = require('fs');
const cp = require('csv-parse');
const fr = cp.parse({
	bom: true,
	columns: true,
	delimiter: ',',
	info: true,
	skip_empty_lines: true,
	trim: true,
});
const db = new sq.Database(dbFilename);

// Initialize empty errors array for logging any failed rows
const errors = [];

// Initialize empty promises array for tracking SQL inserts
const promises = [];

function insertSong(title, artist, album, year) {
	const sqlScript = `INSERT INTO Songs (Title, Artist, Album, Year) VALUES ('${sani(
		title,
	)}', '${sani(artist)}', '${sani(album)}', ${year})`;
	db.run(sqlScript, [], (err) => {
		if (err) {
			console.error(`Error running:\n${sqlScript}\n${err}`);
		}
	});
	console.log('▶️ ' + sqlScript);
}

function sani(st) {
	return st.replace(/\'/g, "''");
}

fs.createReadStream('in.csv')
	.pipe(fr)
	.on('data', ({ record: row, info }) => {
		// Row number as it appears in Excel: the header row, plus any blank
		// rows and data rows up to and including this one
		const rowNumber = info.records + info.empty_lines + 1;

		if (printRowLogs) console.log(`Row ${rowNumber}: `, row);
		insertSong(row.Title, row.Artist, row.Album, row.Year);
	})
	.on('end', () => {
		// Once all promises have resolved, check for errors and close
		Promise.all(promises).then(() => {
			if (errors.length > 0) {
				const errMessage = `\n${errors.length} error(s) found, logging to errors.json\n`;
				console.log(errMessage);
				fs.writeFile('errors.json', JSON.stringify(errors), () => {});
			} else {
				console.log('\nDownloads finished, no errors found\n');
			}
			db.close();
			console.log('Closing...\n');
		});
	});
