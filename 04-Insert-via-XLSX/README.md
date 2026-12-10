# Insert via XLSX

Built by Jared Hettinger

This unit contains a Node project that can set up a local SQLite database. Once the database is ready, running the program will parse data from the `in.xlsx` file and insert values into the database.

## To Install

Requires [Node](https://nodejs.org) 26.11 or newer.

1. Navigate to the `/04-Insert-via-XLSX/` folder
2. Run `npm install`

## To Set Up the Database

1. Navigate to the `/04-Insert-via-XLSX/` folder
2. Run `npm run setup-db`

This script creates the `music.db` database if it doesn't exist, creates the `Songs` table, empties it, and adds two sample rows.

Each `npm start` inserts every row again, so run `npm run setup-db` first to start fresh.

## To Run

1. Navigate to the `/04-Insert-via-XLSX/` folder
2. Run `npm start`

## To Clean

Run `npm run clean`. This script deletes an existing `errors.json` file and the `music.db` database.

## Technologies Used

1. [Node](https://nodejs.org)
2. [ExcelJS](https://www.npmjs.com/package/exceljs)
3. [SQLite](https://sqlite.org)
4. [XLSX/Office Open XML Workbook](https://learn.microsoft.com/en-us/openspecs/office_standards/ms-xlsx/)
