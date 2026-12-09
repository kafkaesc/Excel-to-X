console.log('Running Insert-via-CSV...\n');

// Resolve relative paths from this script's folder.
process.chdir(__dirname);

// Job settings: edit these for each spreadsheet
const dbFilename = 'music.db';
const inputFile = 'in.csv';

// Build the SQL and its values for one row. Row keys are the column
// headers from the first row of the file. Each ? in the SQL is
// filled in, in order, with the matching value from params.
function buildInsert(row) {
	return {
		sql: 'INSERT INTO Songs (Title, Artist, Album, Year) VALUES (?, ?, ?, ?)',
		params: [row['Title'], row['Artist'], row['Album'], row['Year']],
	};
}

// Set to true to log each row as it's processed. Useful for debugging,
// but will slow down the process.
const printRowLogs = false;

// Setup objects for sqlite access, file system, csv parser, and the file reader
const { Database } = require('node:sqlite');
const fs = require('node:fs');
const cp = require('csv-parse');
const fr = cp.parse({
	bom: true,
	columns: true,
	delimiter: ',',
	info: true,
	skip_empty_lines: true,
	trim: true,
});
const db = new Database(dbFilename);

// Initialize empty errors array for logging any failed rows
const errors = [];

// Initialize empty promises array for tracking SQL inserts
const promises = [];

function insert(sql, params) {
	const statement = `${sql} ${JSON.stringify(params)}`;
	// node:sqlite stores a JavaScript number as a decimal, so a text column
	// would get '1989.0' for 1989. Pass whole numbers as BigInt instead,
	// which get stored as an INTEGER.
	const values = params.map((v) => (Number.isSafeInteger(v) ? BigInt(v) : v));
	try {
		// The {} argument means "no named parameters", so every value
		// fills a ? in order, even if the first one is an object
		db.prepare(sql).run({}, ...values);
		console.log('▶️ ' + statement);
	} catch (err) {
		console.error(`Error running:\n${statement}\n${err}`);
	}
}

fs.createReadStream(inputFile)
	.pipe(fr)
	.on('data', ({ record: row, info }) => {
		// Row number as it appears in Excel: the header row, plus any blank
		// rows and data rows up to and including this one
		const rowNumber = info.records + info.empty_lines + 1;

		if (printRowLogs) console.log(`Row ${rowNumber}: `, row);
		const { sql, params } = buildInsert(row);
		insert(sql, params);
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
