# Excel-to-X Walkthrough

> [!NOTE]
> This is still a work in progress.

Once upon a time you're a software engineer named Alan, and one day at work you're approached by your coworker Doug.

"Hey Alan, glad I caught you. You see, I have this Excel spreadsheet and I was wondering if you could..."

You stop him right there. In the past a request like this, at an inopportune time, would be a headache. Not today. You have a useful project called Excel-to-X that makes tasks like this a breeze. All you have to do is figure out exactly what Doug is trying to achieve...

## Downloading Files

Outline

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
