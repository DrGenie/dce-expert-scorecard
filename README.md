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
| `app.js` | Page logic, checks, saving and export |
| `apps-script/Code.gs` | Optional Google Apps Script to collect answers in a Google Sheet |

No build step and no external libraries. The only outside request is for the Google Fonts stylesheet.

## Publish on GitHub Pages

1. Create a new repository on GitHub (suggested name below). Public repositories can use GitHub Pages on a free account; private ones need a paid plan.
2. Upload all files in this folder to the root of the repository (Add file > Upload files), keeping the `apps-script` folder.
3. Go to Settings > Pages. Under Build and deployment, choose Source: Deploy from a branch, Branch: `main`, folder `/ (root)`. Save.
4. After a minute the site is live at `https://<your-username>.github.io/<repository-name>/`.

## Collecting answers

By default, experts save their answers as a CSV or JSON file at the end and email it to the contact in `config.js`.

To collect answers automatically in a Google Sheet:

1. Follow the steps at the top of `apps-script/Code.gs`.
2. Paste the web app URL into `config.js`:

   ```js
   endpoint: "https://script.google.com/macros/s/XXXX/exec",
   ```

3. Commit the change. The last page then shows a Submit button instead of the save buttons.

Each submission is one row, with one column per question code (for example `B_rel_04` is the relevance score for feature 4, `C1_15` the points given to feature 15).

## Before sending to experts

- Set `contactName`, `contactEmail` and `returnBy` in `config.js`.
- Check the money amounts in `data.js` (feature 15 and `amounts`) against local rates.
- Test the full form on a phone and a laptop, and clear your own answers on the last page.

## Analysis

For each feature, compute the share of experts scoring 3 or 4 on each scale (item content validity index) and the mean points from Part C. Features with relevance of at least 0.78 and high mean points go forward. Part E answers inform the constraints in the Ngene design, and Part F answers inform the signs of the design priors.
