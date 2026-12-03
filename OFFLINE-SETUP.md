# Offline setup

The quiz uses only local HTML, CSS, and JavaScript. It does not load fonts, icons,
images, libraries, APIs, or quiz data from the internet.

## Run it from this folder

For service-worker caching and installable PWA support, serve the folder from
localhost instead of opening `index.html` directly:

1. Open PowerShell in this project folder.
2. Run `py -m http.server 8000`.
3. Open `http://localhost:8000` in the classroom browser.
4. Leave the page open until the header says **OFFLINE READY · Local cache**.
5. To verify offline operation, disconnect the network and refresh the page.

The quiz also runs directly from `index.html`, but browsers do not allow service
workers on `file://` URLs. Local progress is stored in that browser's localStorage
and is specific to the browser profile and device.

## Edit rounds and questions

Edit `js/questions.js` to update round titles, timer durations, and question
objects. Round 5 uses the same host-controlled question flow as the other rounds,
with a 5-second timer. Add or remove questions there; the selection grid adapts
to the number of valid question objects.

Use **Download Questions (.doc)** in the header to create an offline,
print-ready Word-compatible document containing all configured rounds,
categories, questions, and answers.
