# Expert scorecard: features of training programmes

Online scorecard used to select attributes and levels for a discrete choice experiment on the training preferences of doctors, nurses and midwives in Ethiopia and Somaliland.

Study: *ECHO or In-Person? Health Professionals' Preferences for Scalable Training in Ethiopia and Somaliland: A Discrete Choice Experiment*. London School of Economics and Political Science, with partners in Ethiopia and Somaliland.

## What experts do

| Part | Task |
| --- | --- |
| A | Background questions |
| B | Rate 23 features on relevance, whether policy can change them, and realism (1 to 4), and say keep, change or drop |
| C | Share 100 points among the features |
| D | Check the options under each feature and the proposed money amounts |
| E | Flag combinations of options that should never appear together |
| F | Say which option they expect health professionals to prefer, for up to ten features |
| G | Other comments |

Answers are saved in the browser as the expert goes, so they can close the page and return on the same device.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Page shell |
| `style.css` | Layout and colours (light and dark) |
| `config.js` | Contact details, return date, and the optional submission address |
| `data.js` | Features, options, scales, amounts and combinations. Edit this file to change wording |
| `level-icons.js` | Drawn icons for every option (shared with the main survey site) |
| `app.js` | Page logic, checks, saving and export |
| `google-sheet-Code.gs` | Optional Google Apps Script to collect answers in a Google Sheet |

No build step and no external libraries. The only outside request is for the Google Fonts stylesheet.

## Publish on GitHub Pages

1. Create a new repository on GitHub (suggested name below). Public repositories can use GitHub Pages on a free account; private ones need a paid plan.
2. Upload all files in this folder to the root of the repository (Add file > Upload files).
3. Go to Settings > Pages. Under Build and deployment, choose Source: Deploy from a branch, Branch: `main`, folder `/ (root)`. Save.
4. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

## Collecting answers (recommended: Google Sheet)

Answers should go straight to a Google Sheet. Asking experts to save and email a file adds a step at the end, when people are most likely to stop, and returned files are easy to lose. While `endpoint` is empty, the site falls back to saving a file. With an endpoint set, experts still get a button to keep a copy for their records.

Each submission includes a `respondent_id`, the time taken in minutes, and one column per question code. If an expert submits twice, keep the later row with the same `respondent_id`.

To set it up:

1. Follow the steps at the top of `google-sheet-Code.gs`.
2. Paste the web app URL into `config.js`:

   ```js
   endpoint: "https://script.google.com/macros/s/XXXX/exec",
   ```

3. Commit the change. The last page then shows a Submit button instead of the save buttons.

Each submission is one row, with one column per question code (for example `B_rel_04` is the relevance score for feature 4, `C1_15` the points given to feature 15).

## Before sending to experts

- Set `contactEmail` in `config.js` (it is shown only when filled in). `contactName` and `returnBy` are already set.
- Check the money amounts in `data.js` (feature 15 and `amounts`) against local rates.
- Test the full form on a phone and a laptop, and clear your own answers on the last page.

## Analysis

For each feature, compute the share of experts scoring 3 or 4 on each scale (item content validity index) and the mean points from Part C. Features with relevance of at least 0.78 and high mean points go forward. Part E answers inform the constraints in the Ngene design, and Part F answers inform the signs of the design priors.

## Suggested timeline for each round

| Day | Step |
| --- | --- |
| 0 (Friday 9 January 2027) | Send the invitation with the link. This avoids Ethiopian Christmas (7 January) |
| 7 | First reminder to those who have not replied |
| 12 | Second, short reminder |
| 14 (Friday 23 January 2027) | Round closes |
| About 2 weeks later | Round 2, for features with relevance scores between 0.5 and 0.78 only |

Two reminders a week apart is standard practice in expert and Delphi surveys and usually lifts response more than a longer deadline.

## Checks built into the form

- Consent: answering No ends the form.
- Part A: Other needs a description; the email must look complete if given.
- Part B: all three scores are required for every feature; choosing Change requires a comment.
- Part C: points must total 100; points for another feature need a description in Part B; at most three features to drop.
- Part D: amount questions show Ethiopia, Somaliland or both, based on the country in Part A.
- Part F: pre-ticks the features with most points (leaving out any marked to drop); at most ten; an option and strength are required for each.
- Export: Part F answers are kept only for features still ticked.
