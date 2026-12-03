console.log('Running Download-via-XLSX...\n');

// Resolve relative paths from this script's folder.
process.chdir(__dirname);

// Job settings: edit these for each spreadsheet
const baseUri = 'https://www.jaredhettinger.io/lit/txt/';
const inputFile = 'in.xlsx';

// Build the download URL and the saved file name for one row. Row keys
// are the column headers from the first row of the sheet.
function buildDownload(row) {
	return {
		uri: `${baseUri}${row['Author Last Name']} - ${row['Work Title']}.txt`,
		saveAs: `${row['Author First Name']} ${row['Author Last Name']} x ${row['Work Title']}.txt`,
	};
}

// Set to true to log each row as it's processed. Useful for debugging,
// but will slow down the process.
const printRowLogs = false;

// Give up on a request if the server sends nothing for this many ms
const requestTimeoutMs = 30000;

// Setup objects for axios, file system, stream pipeline, and the file reader
const ax = require('axios');
const ex = require('exceljs');
const fs = require('fs');
const { pipeline } = require('stream/promises');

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

		const errMessage = `Error on sheet '${context.sheetName}', row '${context.row}' downloading file from '${uri}'`;
		errors.push({
			caughtError: err,
			message: errMessage,
			rowData: context.rowData,
		});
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
			const { uri, saveAs } = buildDownload(rowData);
			const context = {
				row: rowNumber,
				rowData,
				sheetName: sheet.name,
			};
			promises.push(download(uri, saveAs, context));
		});
	});

	// Once all promises have resolved, check for errors and close
	await Promise.all(promises);
	const total = promises.length;
	const failed = errors.length;
	if (failed > 0) {
		const summary = `${total - failed} of ${total} rows downloaded, ${failed} failed (see errors.json)`;
		console.log(`\n${summary}\n`);
		fs.writeFile('errors.json', JSON.stringify(errors), () => {});

		// Exit with a failure code
		process.exitCode = 1;
	} else {
		console.log(`\nAll ${total} rows downloaded, no errors found\n`);
	}
	console.log('Closing...\n');
}

main();
