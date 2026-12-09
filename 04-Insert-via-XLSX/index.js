console.log('Running Insert-via-XLSX...\n');

// Resolve relative paths from this script's folder.
process.chdir(__dirname);

const dbFilename = 'music.db';

// Set to true to log each row as it's processed. Useful for debugging,
// but will slow down the process.
const printRowLogs = false;

// Setup objects for sqlite access and the file reader
const ex = require('exceljs');
const sq = require('sqlite3');
const db = new sq.Database(dbFilename);

// Initialize empty errors array for logging any failed rows
const errors = [];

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

async function main() {
	const workbook = new ex.Workbook();
	await workbook.xlsx.readFile('./in.xlsx');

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
				console.log(`${sheet.name} Row ${rowNumber - 1}: `, rowData);
			insertSong(
				rowData.Title,
				rowData.Artist,
				rowData.Album,
				rowData.Year,
			);
		});
	});
}

main();
