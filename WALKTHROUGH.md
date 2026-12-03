# Excel-to-X Walkthrough

> [!NOTE]
> This is still a work in progress.

Once upon a time you're a software engineer named Alan, and one day at work you're approached by your coworker Doug.

"Hey Alan, glad I caught you. You see, I have this Excel spreadsheet and I was wondering if you could..."

You stop him right there. In the past a request like this, at an inopportune time, would be a headache. Not today. You have a useful project called Excel-to-X that makes tasks like this a breeze. All you have to do is figure out exactly what Doug is trying to achieve...

## Downloading Files

"Well, here's the thing. I put together a list of the short stories the client wants in an Excel file, but there's so many and I have no idea how to get all of them before their trip tomorrow. Can't you do something to automate downloading them somehow?"

You have just the project for this, it's called `Download-via-XLSX`. After Doug emails you his XLSX file you drag it into the project folder and rename it `in.xlsx`—to match the expected filename. Of course, you could also update `inputFile` at the top of [`index.js`](01-Download-via-XLSX/index.js) to match the original filename, but as a software engineer you prefer it this way in your app folder.

You do some research and find a great website for downloading short stories: https://www.jaredhettinger.io. You research how the website structures the URIs for the short stories and update the `baseUri` in the app to `https://www.jaredhettinger.io/lit/txt/`. Then you update the `buildDownload` function to return an object containing the remote URI to download the file from plus the filename to save the download as.

### Outline

- Doug wants to download a batch of files
- Excel file has the relevant details
    - First name
    - Last name
    - Work title
- Update URI based on info from Doug
- Run a fresh `npm install` and `npm start` => files in `out/`
- Some rows don't work
    - Tool reported errors: The Lottery doesn't exist
    - Human review errors: EPICAC returns faulty data, the call itself is sound
- Alan reports back to Doug
- Alan cleans up with `npm run clean`

## Inserting Data

Coming soon
