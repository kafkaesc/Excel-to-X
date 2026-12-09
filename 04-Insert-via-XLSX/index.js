console.log('Running Insert-via-XLSX...\n');

// Resolve relative paths from this script's folder.
process.chdir(__dirname);

// Job settings: edit these for each spreadsheet
const dbFilename = 'music.db';
const inputFile = 'in.xlsx';

// Build the SQL and its values for one row. Row keys are the column
// headers from the first row of the sheet. Each ? in the SQL is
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

// Setup objects for sqlite access and the file reader
const ex = require('exceljs');
const { Database } = require('node:sqlite');
const db = new Database(dbFilename);

// Initialize empty errors array for logging any failed rows
const errors = [];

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

async function main() {
	const workbook = new ex.Workbook();
	await workbook.xlsx.readFile(inputFile);

	workbook.eachSheet((sheet) => {
		const headers = {};
		sheet.getRow(1).eachCell((cell, colNumber) => {
			headers[colNumber] = cell.value;
		});

		sheet.eachRow((row, rowNumber) => {
			if (rowNumber === 1) return;
			const rowData = {};
			row.eachCell((cell, colNumber) => {
				rowData[headers[colNumber]] = cell.value;
			});

			if (printRowLogs)
				console.log(`${sheet.name} Row ${rowNumber}: `, rowData);
			const { sql, params } = buildInsert(rowData);
			insert(sql, params);
		});
	});
}

main();
