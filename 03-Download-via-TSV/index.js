console.log('Running Download-via-TSV...\n');

const baseUri = 'https://www.jaredhettinger.io/lit/txt/';

// Give up on a request if the server sends nothing for this many ms
const requestTimeoutMs = 30000;

// Setup objects for axios, file system, csv parser, and the file reader
const ax = require('axios');
const fs = require('fs');
const cp = require('csv-parse');
const fr = cp.parse({
    bom: true,
    columns: true,
    delimiter: '\t',
    info: true,
    skip_empty_lines: true,
    trim: true,
});

// Initiate empty errors array for logging any failed rows
const errors = [];

// Initiate empty promises array for tracking all downloads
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
            const errMessage = `Error on row '${context.row}' downloading file from '${uri}'`;
            errors.push({
                caughtError: err,
                message: errMessage,
                rowData: context.rowData,
            });
        });
}

fs.createReadStream('in.tsv')
    .pipe(fr)
    .on('data', ({ record: row, info }) => {
        // Row number as it appears in Excel: the header row, plus any blank
        // rows and data rows up to and including this one
        const rowNumber = info.records + info.empty_lines + 1;

        // Uncomment below to log the data on each row
        // console.log(`Row ${rowNumber}: `, row);
        const downloadSlug = `${row['Author Last Name']} - ${row['Work Title']}.txt`;
        const downloadUri = `${baseUri}${downloadSlug}`;
        const saveAs = `${row['Work Title']} by ${row['Author First Name']} ${row['Author Last Name']}.txt`;
        const context = { row: rowNumber, rowData: row };
        const promise = download(downloadUri, saveAs, context);
        promises.push(promise);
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
            console.log('Closing...\n');
        });
    });
