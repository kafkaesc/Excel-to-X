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

// Initialize empty errors array for logging any failed rows
const errors = [];

// Initialize empty jobs array for tracking all inserts
const jobs = [];

// Remove errors from a previous run
fs.rmSync('errors.json', { force: true });

function insert(db, context) {
	try {
		const { sql, params } = buildInsert(context.rowData);

		// node:sqlite stores a JavaScript number as a decimal, so a text column
		// would get '1989.0' for 1989. Pass whole numbers as BigInt instead,
		// which get stored as an INTEGER.
		const values = params.map((v) =>
			Number.isSafeInteger(v) ? BigInt(v) : v,
		);

		// The {} argument means "no named parameters", so every value
		// fills a ? in order, even if the first one is an object
		db.prepare(sql).run({}, ...values);
		console.log(`▶️ ${sql} ${JSON.stringify(params)}`);
	} catch (err) {
		const errMessage = `Error on row '${context.row}' inserting into '${dbFilename}'`;
		errors.push({
			// Copy the message, which JSON.stringify would otherwise leave out
			caughtError: { ...err, message: err.message },
			message: errMessage,
			rowData: context.rowData,
		});
	}
}

// Insert every job in one transaction, then report the results
function insertAll() {
	// Opening a missing database would create an empty one, so stop instead
	if (!fs.existsSync(dbFilename)) {
		console.log(
			`Could not find ${dbFilename}. Run "npm run setup-db" first.\n`,
		);
		process.exitCode = 1;
		return;
	}

	const db = new Database(dbFilename);
	let rolledBack = false;
	try {
		// One transaction is much faster than saving each row on its own,
		// and a failed row only undoes itself, not the rows around it
		db.exec('BEGIN');
		for (const context of jobs) {
			insert(db, context);

			// A severe error (e.g. a full disk) rolls back the whole run
			if (!db.isTransaction) {
				rolledBack = true;
				break;
			}
		}
		if (!rolledBack) db.exec('COMMIT');
	} finally {
		db.close();
	}

	const total = jobs.length;
	const failed = errors.length;
	if (failed > 0) {
		fs.writeFile('errors.json', JSON.stringify(errors), () => {});
	}
	if (rolledBack) {
		console.log(
			`\nThe database rolled back the run, no rows were inserted (see errors.json)\n`,
		);
		process.exitCode = 1;
	} else if (failed > 0) {
		const summary = `${total - failed} of ${total} rows inserted, ${failed} failed (see errors.json)`;
		console.log(`\n${summary}\n`);

		// Exit with a failure code
		process.exitCode = 1;
	} else {
		console.log(`\nAll ${total} rows inserted, no errors found\n`);
	}
	console.log('Closing...\n');
}

fs.createReadStream(inputFile)
	.pipe(fr)
	.on('data', ({ record: row, info }) => {
		// Row number as it appears in Excel: the header row, plus any blank
		// rows and data rows up to and including this one
		const rowNumber = info.records + info.empty_lines + 1;

		if (printRowLogs) console.log(`Row ${rowNumber}: `, row);
		const context = { row: rowNumber, rowData: row };
		jobs.push(context);
	})
	.on('end', () => {
		// Once every row has been read, insert them and report
		insertAll();
	});
