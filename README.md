# Call Coaching Tracker

A lightweight single-page site for tracking feedback and coaching from calls.

## What it does

- Log customer call feedback by teammate, call type, score, focus area, and status.
- Capture what went well, coaching notes, next actions, and follow-up due dates.
- Review dashboard metrics for total calls, open coaching items, average score, and top focus area.
- Search and filter the coaching log by status.
- Mark coaching items done, delete records, export JSON, and import JSON.

Data is stored in the browser's local storage. Export your JSON file if you
want a backup or need to move records to another browser.

## Run locally

Because this is a static site, you can open `index.html` directly in a browser.
For a local server, run:

```bash
python3 -m http.server 8080
```

Then visit:

```text
http://localhost:8080
```
