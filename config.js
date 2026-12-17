/* Settings for the expert scorecard.
   endpoint: the Google Apps Script web app URL that stores answers in a Google Sheet
             (see README.md, "Collecting answers"). While it is empty, experts save
             their answers as a file and email it.
   contactName / contactEmail: shown on the first and last pages for questions.
   returnBy: shown on the first page. Two weeks per round, with reminders on days 7 and 12. */
window.SCORECARD_CONFIG = {
  endpoint: "",
  contactName: "Mesfin Genie, London School of Economics and Political Science",
  contactEmail: "",
  returnBy: "Friday 23 January 2027",
  version: "2.5"
};
