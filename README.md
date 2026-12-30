# B2B Lead Pipeline CRM

A lightweight mini CRM for business development, built with plain HTML, CSS, and JavaScript. It presents your sales pipeline as a kanban board so you can see every lead, its stage, and its deal value in BDT at a glance. There is no build step, no framework, and no backend. Open one file and start working.

![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)
![Built with](https://img.shields.io/badge/Built%20with-HTML%20%7C%20CSS%20%7C%20JavaScript-orange.svg)
![Dependencies](https://img.shields.io/badge/Dependencies-None-green.svg)

## Features

- **Kanban pipeline board** with seven stages: New, Contacted, Qualified, Proposal, Negotiation, Won, and Lost.
- **Add, edit, and delete leads** with company, contact person, email, deal value in BDT, source, stage, and notes.
- **Drag and drop** cards between stage columns, or move a lead one stage at a time with the arrow buttons on each card.
- **Search and filters** to find leads quickly by company, contact, email, or notes, and to filter by source or stage.
- **Pipeline value totals** per stage in every column header, plus an overall summary showing total pipeline value, active leads, won value, and win rate.
- **Seeded sample leads** across all stages, so the board is useful the moment you open it. A reset button restores the sample data at any time.
- **localStorage persistence** so your leads, edits, and stage moves are saved automatically in the browser and survive page reloads.
- **Polished, responsive UI** with colour coded stages, source badges, form validation, toast confirmations, and a layout that works on desktop and mobile.
- **Safe rendering** with escaped user input, so lead details cannot inject markup into the page.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Markup | HTML5 (`index.html`) |
| Styling | CSS3 with custom properties, Grid, and Flexbox (`style.css`) |
| Logic | Vanilla JavaScript, ES6 (`app.js`) |
| Storage | Browser `localStorage` |
| Dependencies | None |

## Getting Started

### Option 1: Open the file directly

1. Clone or download this repository.
2. Open `index.html` in any modern browser.
3. That is it. The sample pipeline loads automatically.

```bash
git clone https://github.com/<your-username>/b2b-lead-pipeline-crm.git
cd b2b-lead-pipeline-crm
open index.html
```

On Windows, double click `index.html` or run `start index.html`. On Linux, run `xdg-open index.html`.

### Option 2: Serve it locally (optional)

Any static file server works. For example, with Python:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000` in your browser.

## How to Use

1. **Review the pipeline.** Each column is a stage. The header of every column shows how many leads it holds and their combined value in BDT. The summary cards at the top show the overall pipeline value (all stages except Lost), active leads, won value, and win rate.
2. **Add a lead.** Click **Add Lead**, fill in the company, contact, email, and deal value, then pick a source and stage. Notes are optional but useful for the next step and timeline.
3. **Move leads forward.** Drag a card into another column as the deal progresses, or use the left and right arrow buttons on the card.
4. **Edit or delete.** Use the Edit and Delete buttons on any card. Deleting asks for confirmation first.
5. **Search and filter.** Type in the search box to match company, contact, email, or notes. Combine it with the source and stage filters, and clear everything with one click.
6. **Reset the demo.** Click **Reset sample data** to replace the current pipeline with the original sample leads.

All changes save automatically to `localStorage` under the key `b2b-lead-pipeline-crm-leads-v1`. Clearing your browser site data will remove your leads, so export anything important before doing that.

## Project Structure

```text
b2b-lead-pipeline-crm/
├── index.html    # Page structure: header, stats, toolbar, board, modal form
├── style.css     # All styling: layout, kanban board, cards, modal, responsive rules
├── app.js        # All logic: state, rendering, drag and drop, search, localStorage
├── README.md     # This file
├── LICENSE       # MIT License
└── .gitignore
```

## Customisation

- **Stages:** edit the `STAGES` array at the top of `app.js` to rename stages or change their colours.
- **Lead sources:** edit the `SOURCES` array in `app.js`.
- **Sample data:** edit the `SAMPLE_LEADS` array in `app.js`, then use the reset button in the app to load the new set.
- **Currency label:** deal values are formatted as BDT in the `formatBDT` function in `app.js`.

## Roadmap Ideas

- Export and import leads as CSV or JSON.
- Follow up date reminders and overdue highlighting.
- Activity history per lead.
- Optional backend sync for team use.

## Author

**Md Sazzad Hossain Bhuiyan**
Tech Business Development | B2B Client Acquisition

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
