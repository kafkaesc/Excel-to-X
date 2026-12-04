# Download via CSV

Built by Jared Hettinger

This unit contains a Node project that will parse data from the `in.csv` file and make calls to download those files.

## To Install

Requires [Node](https://nodejs.org) 18 or newer.

1. Navigate to the `/02-Download-via-CSV/` folder
2. Run `npm install`

## To Run

1. Navigate to the `/02-Download-via-CSV/` folder
2. Run `npm start`

## To Clean

Run `npm run clean`. This script deletes an existing `errors.json` file, deletes everything in the `/out/` folder, and leaves the `/out/.gitkeep` file in place.

## Technologies Used

1. [Node](https://nodejs.org)
2. [csv-parse](https://www.npmjs.com/package/csv-parse)
3. [Axios](https://www.npmjs.com/package/axios)
4. [CSV](https://datatracker.ietf.org/doc/html/rfc4180)
