console.log('Running Download-via-TSV...\n');

// Resolve relative paths from this script's folder.
process.chdir(__dirname);

// Job settings: edit these for each spreadsheet
const baseUri = 'https://www.jaredhettinger.io/lit/txt/';
const inputFile = 'in.tsv';

// Build the download URL and the saved file name for one row. Row keys
// are the column headers from the first row of the file.
function buildDownload(row) {
	return {
		uri: `${baseUri}${row['Author Last Name']} - ${row['Work Title']}.txt`,
		saveAs: `${row['Work Title']} by ${row['Author First Name']} ${row['Author Last Name']}.txt`,
	};
}

// Set to true to log each row as it's processed. Useful for debugging,
// but will slow down the process.
const printRowLogs = false;

// Give up on a request if the server sends nothing for this many ms
const requestTimeoutMs = 30000;

// Setup objects for axios, file system, stream pipeline, csv parser, and the
// file reader
const ax = require('axios');
const fs = require('fs');
const { pipeline } = require('stream/promises');
const cp = require('csv-parse');
const fr = cp.parse({
	bom: true,
	columns: true,
	delimiter: '\t',
	info: true,
	skip_empty_lines: true,
	trim: true,
});

// Initialize empty errors array for logging any failed rows
const errors = [];

// Initialize empty promises array for tracking all downloads
const promises = [];

// Remove errors from a previous run
fs.rmSync('errors.json', { force: true });

async function download(uri, saveAs, context) {
	const filePath = `./out/${saveAs}`;
	try {
		const res = await ax.get(uri, {
			responseType: 'stream',
			timeout: requestTimeoutMs,
		});
		console.log(`Downloading file from ${uri}`);

		// Wait for the whole file to be written, so failures partway
		// through are caught below
		await pipeline(res.data, fs.createWriteStream(filePath));
	} catch (err) {
		// Don't leave a partial file behind
		fs.rmSync(filePath, { force: true });

		const errMessage = `Error on row '${context.row}' downloading file from '${uri}'`;
		errors.push({
			caughtError: err,
			message: errMessage,
			rowData: context.rowData,
		});
	}
}

fs.createReadStream(inputFile)
	.pipe(fr)
	.on('data', ({ record: row, info }) => {
		// Row number as it appears in Excel: the header row, plus any blank
		// rows and data rows up to and including this one
		const rowNumber = info.records + info.empty_lines + 1;

		if (printRowLogs) console.log(`Row ${rowNumber}: `, row);
		const { uri, saveAs } = buildDownload(row);
		const context = { row: rowNumber, rowData: row };
		const promise = download(uri, saveAs, context);
		promises.push(promise);
	})
	.on('end', () => {
		// Once all promises have resolved, check for errors and close
		Promise.all(promises).then(() => {
			const total = promises.length;
			const failed = errors.length;
			if (failed > 0) {
				const summary = `${total - failed} of ${total} rows downloaded, ${failed} failed (see errors.json)`;
				console.log(`\n${summary}\n`);
				fs.writeFile('errors.json', JSON.stringify(errors), () => {});

				// Exit with a failure code
				process.exitCode = 1;
			} else {
				console.log(
					`\nAll ${total} rows downloaded, no errors found\n`,
				);
			}
			console.log('Closing...\n');
		});
	});
