# Insert via CSV

Built by Jared Hettinger

This unit contains a Node project that can set up a local SQLite database. Once the database is ready, running the program will parse data from the `in.csv` file and insert values into the database.

## To Install

Requires [Node](https://nodejs.org) 26.11 or newer.

1. Navigate to the `/05-Insert-via-CSV/` folder
2. Run `npm install`

## To Set Up the Database

1. Navigate to the `/05-Insert-via-CSV/` folder
2. Run `npm run setup-db`

This script creates the `music.db` database if it doesn't exist, creates the `Songs` table, empties it, and adds two sample rows.

Each `npm start` inserts every row again, so run `npm run setup-db` first to start fresh.

## To Run

1. Navigate to the `/05-Insert-via-CSV/` folder
2. Run `npm start`

## To Clean

Run `npm run clean`. This script deletes an existing `errors.json` file and the `music.db` database.

## Technologies Used

1. [Node](https://nodejs.org)
2. [csv-parse](https://www.npmjs.com/package/csv-parse)
3. [SQLite](https://sqlite.org)
4. [CSV](https://datatracker.ietf.org/doc/html/rfc4180)
