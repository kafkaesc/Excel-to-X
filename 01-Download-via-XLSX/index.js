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

// Setup objects for axios, file system, and the file reader
const ax = require('axios');
const ex = require('exceljs');
const fs = require('fs');

// Initialize empty errors array for logging any failed rows
const errors = [];

// Initialize empty promises array for tracking all downloads
const promises = [];

async function download(uri, saveAs, context) {
	await ax
		.get(uri, { responseType: 'stream', timeout: requestTimeoutMs })
		.then((res) => {
			console.log(`Downloading file from ${uri}`);
			const newFile = fs.createWriteStream(`./out/${saveAs}`);
			res.data.pipe(newFile);
		})
		.catch((err) => {
			const errMessage = `Error on sheet '${context.sheetName}', row '${context.row}' downloading file from '${uri}'`;
			errors.push({
				caughtError: err,
				message: errMessage,
				rowData: context.rowData,
			});
		});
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
	if (errors.length > 0) {
		const errMessage = `\n${errors.length} error(s) found, logging to errors.json\n`;
		console.log(errMessage);
		fs.writeFile('errors.json', JSON.stringify(errors), () => {});
	} else {
		console.log('\nDownloads finished, no errors found\n');
	}
	console.log('Closing...\n');
}

main();
