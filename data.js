/* Features (attributes) and options (levels) shown to experts. */
window.SCORECARD_DATA = {
  domains: [
    { id: "time", name: "Time and scheduling", features: [
      { n: 4,  name: "Session length", desc: "How long each session lasts.", levels: ["45 minutes", "60 minutes", "90 minutes"] },
      { n: 5,  name: "Session timing", desc: "When sessions take place.", levels: ["During working hours", "Weekday evening, after work", "Weekend"] },
      { n: 6,  name: "Session frequency", desc: "How often you need to attend.", levels: ["Weekly", "Every two weeks", "Monthly"] },
      { n: 7,  name: "Programme length", desc: "How long the programme runs in total.", levels: ["1 month", "3 months", "6 months"] },
      { n: 14, name: "Protected time", desc: "Whether your workplace frees you to attend.", levels: ["No protected time", "Time agreed with your supervisor", "Time agreed, and another staff member covers your patients"] },
      { n: 18, name: "Travel required", desc: "How far you must travel to take part.", levels: ["No travel", "Local venue in your town", "Travel to the regional or national capital"] }
    ]},
    { id: "access", name: "Delivery and access", features: [
      { n: 1,  name: "Delivery mode", desc: "How the training is delivered.", levels: ["In-person workshop", "Blended: in-person start, then online sessions", "Fully online, live video sessions"] },
      { n: 2,  name: "How you join online sessions", desc: "The tool used to join.", levels: ["One-click link sent by WhatsApp", "Video app that needs an account and login", "Audio dial-in available if video fails"] },
      { n: 3,  name: "Live or recorded", desc: "Whether you must attend live or can watch later.", levels: ["Live only", "Live, with recordings you can download and watch offline", "Recorded only, self-paced"] },
      { n: 16, name: "Where you join from", desc: "The place you take part from.", levels: ["Your own phone, from anywhere", "A shared room at your facility, with colleagues", "A regional training centre"] },
      { n: 17, name: "Internet data support", desc: "Help with the cost of being online.", levels: ["None", "Monthly data bundle provided (about 4 GB)", "Data bundle and a loaned device"] },
      { n: 19, name: "Language of sessions", desc: "The language used for teaching and discussion.", levels: ["English", "Local language (Amharic or Afaan Oromo in Ethiopia; Somali in Somaliland)", "English teaching with local-language discussion"] }
    ]},
    { id: "content", name: "Content, interaction and support", features: [
      { n: 8,  name: "What happens in sessions", desc: "The teaching format.", levels: ["Lecture with short Q&A", "Short lecture, then case discussion", "Case discussion only, based on participants' own cases"] },
      { n: 9,  name: "Mentoring between sessions", desc: "Access to expert advice outside sessions.", levels: ["None", "Questions answered at the next session", "Case advice from a specialist within 48 hours by message"] },
      { n: 10, name: "Peer network", desc: "Contact with other participants.", levels: ["None", "Informal WhatsApp group", "Moderated group with a named facilitator"] },
      { n: 11, name: "Who leads the sessions", desc: "Where the specialists come from.", levels: ["Specialists from your own country", "Specialists from your country and from abroad", "Specialists from abroad"] },
      { n: 20, name: "Who chooses the topics", desc: "How the content is set.", levels: ["Set by the programme", "Set after a needs survey of participants", "Participants bring their own cases and topics"] },
      { n: 21, name: "Hands-on skills practice", desc: "Practical skills training.", levels: ["None", "Video demonstrations", "One in-person skills day"] },
      { n: 22, name: "Group mix", desc: "Who learns together.", levels: ["Your own profession only", "Doctors, nurses and midwives together"] }
    ]},
    { id: "money", name: "Recognition, career and money", features: [
      { n: 12, name: "Certificate and CPD credit", desc: "What you receive at the end.", levels: ["No certificate", "Certificate of completion", "CPD credits accepted for licence renewal"] },
      { n: 13, name: "Assessment", desc: "What you must do to complete.", levels: ["None", "Attendance only", "Short quiz or assignment"] },
      { n: 23, name: "Career benefit", desc: "Effect on your career.", levels: ["None beyond the certificate", "Counts toward promotion", "Priority for further training or specialist places"] },
      { n: 15, name: "Money paid or received", desc: "What you pay, or receive, to take part.", levels: ["You pay a fee (ETB 1,000 or USD 20 for the course)", "Free, no payment either way", "You receive an allowance of ETB 500 or USD 10 per day", "You receive an allowance of ETB 1,000 or USD 20 per day"] }
    ]}
  ],
  scales: [
    { key: "rel", label: "Relevance", help: ["Would not affect whether a health professional takes part", "Would affect the decision a little", "Would affect the decision quite a lot", "Would strongly affect the decision"] },
    { key: "pol", label: "Can be changed by policy", help: ["Ministries, employers or programmes cannot change it", "Could be changed, but only with great difficulty", "Could be changed with moderate effort", "Could easily be changed by programme design"] },
    { key: "rea", label: "Realistic where you work", help: ["Could not happen in my country", "Could happen, but rarely", "Happens in some programmes now", "Is common now, or could easily happen"] }
  ],
  amounts: {
    ETH: { name: "Ethiopia", rows: ["A course fee of ETB 1,000 for a 3-month programme", "A daily allowance of ETB 500", "A daily allowance of ETB 1,000", "A monthly data bundle of about 4 GB (about ETB 210)"] },
    SOM: { name: "Somaliland", rows: ["A course fee of USD 20 for a 3-month programme", "A daily allowance of USD 10", "A daily allowance of USD 20", "A monthly data bundle worth about USD 5"] }
  },
  combos: [
    "In-person workshop with a WhatsApp link, recordings, or a data bundle",
    "Fully online with travel to the regional or national capital",
    "In-person workshop with \"join from your own phone, from anywhere\"",
    "Recorded only, self-paced, with case discussion in sessions",
    "Weekly sessions for 6 months, each 90 minutes, at weekends",
    "Receiving an allowance for a fully online course",
    "Paying a fee with no certificate",
    "Specialists from abroad with teaching in a local language",
    "One in-person skills day with a fully online course"
  ],
  about: [
    { id: "A1", q: "Which country do you mainly work in?", opts: ["Ethiopia", "Somaliland", "Both Ethiopia and Somaliland", "Other"], other: true, req: true },
    { id: "A2", q: "What is your current main role?", opts: ["Clinician", "Educator or trainer", "Researcher", "Ministry of health or regulator", "NGO or programme manager", "Other"], other: true, req: true },
    { id: "A3", q: "What is your profession?", opts: ["Doctor", "Nurse", "Midwife", "Health officer", "Other"], other: true, req: true },
    { id: "A4", q: "How many years of experience do you have in your field?", opts: ["Under 5", "5 to 10", "11 to 20", "Over 20"], req: true },
    { id: "A5", q: "What is your experience with online training or tele-mentoring?", opts: ["I have led or run such training", "I have taken part in such training", "Neither"], req: true },
    { id: "A6", q: "Have you taken part in SPACES-ECHO or another Project ECHO programme?", opts: ["Yes, as a participant", "Yes, as a presenter or organiser", "No"], req: true },
    { id: "A7", q: "What is your experience with discrete choice experiments?", opts: ["I have designed one", "I know the method", "None"], req: true }
  ]
};
