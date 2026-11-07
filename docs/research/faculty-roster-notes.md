# Faculty roster research notes

Sources are official VIT Bhopal pages only, swept on 2026-11-06. The output file is `data/faculty/raw-roster.json`.

## Result

- **291 people** in the roster.
- 228 appear on a department faculty page.
- 10 appear only on the university-wide `/faculty/` widget, and 12 on that widget plus another official page, but on no department page.
- 41 appear only on other official pages (see Confidence below).
- Missing values: school 43, department 55, designation 35, email 51.
- The missing schools break down as: 25 other pages only, 9 widget only, 9 widget and another page.

| School (first listed) | People |
|---|---:|
| School of Advanced Sciences and Languages (SASL) | 70 |
| School of Computing Science and Engineering (SCOPE) | 63 |
| School of Computing Science Engineering and Artificial Intelligence (SCAI) | 53 |
| (school not published) | 43 |
| School of Electrical and Electronics Engineering (SEEE) | 26 |
| School of Biosciences, Engineering and Technology (SBE) | 12 |
| VIT Business School (VITBS) | 10 |
| School of Mechanical Engineering (SMEC) | 7 |
| School of Architecture | 6 |
| School of Computing Science and Engineering (SCSE) | 1 |

7 people are listed under two schools. The table counts them once, under the first.

## How to read the file

- Each object has exactly these keys: `name`, `designation`, `department`, `school`, `email`, `source_url`. A missing value is `null`.
- `designation`, `department`, `school`, `email` and `source_url` can hold several values joined by `; `. Split on `; ` to get them back.
- Values are ordered department page first, then the `/faculty/` widget, then other pages. Emails list the personal institutional address first and role mailboxes after it.
- `name` is one published spelling. Only whitespace was changed (tabs and non-breaking spaces became a normal space), and a trailing colon was removed from one name. Where spellings differ, the choice prefers no doubled title, then mixed case over ALL CAPS.
- `department` uses readable labels written for this project from each page's title and slug, except in SASL, where it comes from the card. `school` comes from the programme lists on `/scope/`, `/scai/`, `/seee/`, `/smec/`, `/sbe/`, plus the role emails on each page. `/ds-contacts/` places Data Science under SCSE.

## How the sweep went

| Method | Result |
|---|---|
| `robots.txt`, `sitemap.xml`, `sitemap_index.xml`, `wp-sitemap.xml` | All reachable. The last three return the same index of 8 child sitemaps. |
| `page-sitemap.xml` | 358 URLs, 29 with `facult` in the slug. All 29 were downloaded. |
| WordPress REST API | Open. The first request failed with a connection error, then it worked. 357 of 358 pages read. |
| Guessed sibling URLs | 469 tried across 96 stems (law, design, civil, chemical, physics and so on) with `-faculty`, `faculty`, `_faculty`, `faculty-` and `-faculties`. **All 469 redirected to the homepage and returned 200**, so none is a real page. A 200 from this site proves nothing. |
| Web search limited to `vitbhopal.ac.in` | Found no faculty page beyond the sitemap. It did surface `admission.vitbhopal.ac.in/expert-details/`. |
| Email sweep of all 357 pages | Every non-student `@vitbhopal.ac.in` address was compared with the roster. This found the hostel table, the club pages and the hidden cards. |
| Name sweep of all pages | Titled names near a VIT marker were compared with the roster. This found the conference committee names. |

## Department and school pages

`Parsed` is the people found. `Photos` is the independent count of card photos. They differ on two pages only because one person is listed twice on each.

| Page | Parsed | Photos | Note |
|---|---:|---:|---|
| [cse-faculty](https://vitbhopal.ac.in/cse-faculty/) | 42 | 43 | Dr Moses Dian is listed twice |
| [gamingfaculty](https://vitbhopal.ac.in/gamingfaculty/) | 11 | 11 |  |
| [edu_tech-faculty](https://vitbhopal.ac.in/edu_tech-faculty/) | 3 | 3 |  |
| [mca-faculty](https://vitbhopal.ac.in/mca-faculty/) | 7 | 7 |  |
| [aifaculty](https://vitbhopal.ac.in/aifaculty/) | 16 | 16 |  |
| [b-tech-e-commerce-faculty](https://vitbhopal.ac.in/b-tech-e-commerce-faculty/) | 5 | 5 |  |
| [cyberfaculty](https://vitbhopal.ac.in/cyberfaculty/) | 9 | 10 | Dr. Ajay Kumar Phulre is listed twice |
| [health-informatics-i-faculty](https://vitbhopal.ac.in/health-informatics-i-faculty/) | 6 | 6 |  |
| [b-tech-cloud-faculty](https://vitbhopal.ac.in/b-tech-cloud-faculty/) | 6 | 6 |  |
| [m-tech-aids-faculty](https://vitbhopal.ac.in/m-tech-aids-faculty/) | 1 | 1 |  |
| [m-tech-cyber-faculty](https://vitbhopal.ac.in/m-tech-cyber-faculty/) | 3 | 3 |  |
| [m-tech-cyber-security-and-digital-forensics-faculty](https://vitbhopal.ac.in/m-tech-cyber-security-and-digital-forensics-faculty/) | 3 | 3 |  |
| [int-m-tech-ai-faculty](https://vitbhopal.ac.in/int-m-tech-ai-faculty/) | 5 | 5 |  |
| [int-m_tech-cds-faculty](https://vitbhopal.ac.in/int-m_tech-cds-faculty/) | 3 | 3 |  |
| [data_science-faculty](https://vitbhopal.ac.in/data_science-faculty/) | 3 | 3 | Publishes no emails |
| [ece-faculty](https://vitbhopal.ac.in/ece-faculty/) | 10 | 10 |  |
| [ece-ai-and-cybernetics-faculty](https://vitbhopal.ac.in/ece-ai-and-cybernetics-faculty/) | 10 | 10 |  |
| [ece-ai-vlsi-faculty](https://vitbhopal.ac.in/ece-ai-vlsi-faculty/) | 4 | 4 |  |
| [eee-faculty](https://vitbhopal.ac.in/eee-faculty/) | 0 | 0 | **Empty**: headings only, no people |
| [mech-faculty](https://vitbhopal.ac.in/mech-faculty/) | 3 | 3 |  |
| [aerofaculty](https://vitbhopal.ac.in/aerofaculty/) | 3 | 3 |  |
| [ai-robotics-faculty](https://vitbhopal.ac.in/ai-robotics-faculty/) | 3 | 3 |  |
| [biotechfaculty](https://vitbhopal.ac.in/biotechfaculty/) | 12 | 12 |  |
| [integrated-mtech-ai-bioinformatics-faculty](https://vitbhopal.ac.in/integrated-mtech-ai-bioinformatics-faculty/) | 5 | 5 |  |
| [bs-faculty](https://vitbhopal.ac.in/bs-faculty/) | 10 | 10 |  |
| [sasl-faculty](https://vitbhopal.ac.in/sasl-faculty/) | 63 | 63 | Card layout differs from the other pages |
| [architecture-faculty](https://vitbhopal.ac.in/architecture-faculty/) | 2 | 2 |  |
| [faculty](https://vitbhopal.ac.in/faculty/) | 232 | n/a | Elfsight widget, stored as encoded JSON in the page. Gives no department or school, and only 1 email. |

## Other official pages used

`People` counts roster rows that cite the page.

| Page | People | Used for |
|---|---:|---|
| hostel-fr-details | 40 | School and department, plus new names |
| dsw-technical-clubs | 45 | Faculty coordinators and their emails |
| dsw-non-technical-clubs | 19 | Faculty coordinators and their emails |
| dsw-celebratory-clubs | 14 | Faculty coordinators and their emails |
| dsw-chapters | 11 | Faculty coordinators and their emails |
| dsw-community | 5 | Faculty coordinators and their emails |
| committees | 45 | Faculty only, with emails and some designations |
| antiragging-committee | 20 | Faculty only |
| women-grievance-cell | 3 | Faculty only |
| expert-details | 15 | Names only, on admission.vitbhopal.ac.in |
| architecture | 5 | Four architecture faculty missing from the roster page |
| advitya-2023 | 9 | Faculty coordinators, 2023 event page |
| business-ideathon | 2 | Event page |
| industry-conclave-registration-2024 | 2 | Event page |
| industry-conclave-poster-presentation | 2 | Event page |
| panel-discussion | 2 | Event page |
| icmita2023_committees | 3 | Conference committee |
| icnact-committee | 1 | Conference committee |
| icnact-committee-2025 | 1 | Conference committee |
| istam-committee-2025 | 1 | Conference committee |

Contact pages checked:

- `aicontacts`: no named person (Program Chair, Artificial Intelligence and Machine)
- `aerospace-contacts`: no named person (Postal Address:)
- `bs-contacts`: Dr. Bhakti Parashar | Assistant Professor & Programme Chair
- `cse-contacts`: Dr. Sandip Mal | Assistant Professor & Programme Chair
- `cybercontacts`: no named person (Division Head)
- `ds-contacts`: no named person (Data Science, School of Computing Science and Engi)
- `ece-contacts`: Dr. Ribu Mathew | Assistant Professor
- `eee-contacts`: Dr Dhruv Sharma | Assistant Professor (Senior) & Programme Chair
- `gamingcontacts`: no named person (Program Chair)
- `health-informatics-contact-us`: Dr. Pandimurugan .V | Program Chair, Health Informatics
- `mca-contacts`: Dr Anjali Mathur | Associate Professor & Programme Chair
- `mechanical-contacts`: Dr. S Balaguru | Dean
- `bioengineeringcontacts`: no named person (Program Chair, Bioengineering)

School landing pages checked for the Dean's name: `scse`, `scope`, `scai`, `seee`, `smec`, `sbe`, `vitbs`, `sasl`. `/scai/` and `/sbe/` name no Dean in the page text.

## Pages that failed or were empty

- `/eee-faculty/` is live but lists nobody. EEE staff could only be found through other pages, so **EEE coverage is thin**: just one person is labelled with the EEE department (Dr Dhruv Sharma, from `/eee-contacts/`). The other SEEE people came from the ECE pages and the hostel table.
- `/dsw-physical-education/` returned HTTP 500 by direct request, by REST and by WebFetch. It could not be read. It is a student welfare page rather than a department page.
- 10 pages list 3 people or fewer. They do render, but they look incomplete: `edu_tech-faculty` (3), `m-tech-aids-faculty` (1), `m-tech-cyber-faculty` (3), `m-tech-cyber-security-and-digital-forensics-faculty` (3), `int-m_tech-cds-faculty` (3), `data_science-faculty` (3), `mech-faculty` (3), `aerofaculty` (3), `ai-robotics-faculty` (3), `architecture-faculty` (2).
- `/careers/` and `/phd/` name no faculty. `/leadership/` and the individual leadership pages were read but are not faculty lists.
- `/boe-faculty-achievements/` is an achievements page, not a roster, so nobody was added from it. These names on it match nobody in the roster, and I did not confirm whether they are VIT Bhopal staff: Dr. Ashish Verma, Dr. Mangala Shetty, Dr. Raj Narayan Tiwari, Dr. Ram Subbiah, Dr. Sangita M. Kasture, Dr. Sumit Srivastava, Dr. Venkatajalapathi Thiruppathi Raj.
- Posts, events and other non-page content in the remaining sitemaps were not swept.

## Schools with no page found

| School the brief asked about | Finding |
|---|---|
| Law | No school, faculty page or programme found. The only `LL.B.` hits are in biographies. |
| Design | No school found. The hits are `B.Des` mentions on architecture and fee pages. |
| Civil Engineering | No department found. The only hit is a fee-group list on `/b-tech-fees/`, which does not show the programme runs at Bhopal. |
| Chemical Engineering | No department found. Same fee-group list, plus biographies. |
| Mathematics, Physics, Chemistry, English | No separate school. They sit inside SASL. |

These are absences on the official site, not proof a school does not exist. No page lists these schools, and I could not confirm them.

## Confidence

Being listed here does not prove someone still teaches at VIT Bhopal. The site shows no dates for its faculty lists, and it holds conflicting versions of some people.

### Only on the /faculty/ widget (10)

These people are on the main faculty list but on no department page. A missing school means the bio does not state one. Subjects were not inferred from PhD topics.

- Dr. Anil Kumar Shukla: Assistant Professor; school not published
- Dr. Debraj Gogoi: Teaching Fellow; school not published
- Dr. Gobinda Ghosh: Assistant Professor; school not published
- Dr. Hemanta Kalita: Assistant Professor; school not published
- Dr. Kumar Abhishek: Senior Assistant Professor; school not published
- Dr. Manoj Acharya: Senior Assistant Professor; school not published
- Dr. Pradeep Kumar Kayshap: Assistant Professor; school not published
- Dr. Rakesh Srivastava: Assistant Professor; School of Computing Science Engineering and Artificial Intelligence (SCAI)
- Dr. Satyam Ravi: Assistant Professor; school not published
- Dr. Saurabh Mishra: Assistant Professor; school not published

### On the widget and another page, but no department page (12)

- Dr. Anita Yadav: Assistant Professor; school not published; also on committees, dsw-non-technical-clubs
- Dr. Chandrama Swain: Assistant Professor; school not published; also on dsw-non-technical-clubs
- Dr. Harish Chandra: Assistant Professor; School of Advanced Sciences and Languages (SASL); also on hostel-fr-details
- Dr. Jagriti Gupta: Assistant Professor; school not published; also on dsw-non-technical-clubs
- Dr. Juhi Yasmeen: Assistant Professor; school not published; also on antiragging-committee, committees
- Dr. Manisha Jain: Senior Associate Professor; school not published; also on advitya-2023, committees
- Dr. Md. Tauseef Qamar: Assistant Professor; school not published; also on dsw-non-technical-clubs
- Dr. Rajeev Saxena: Assistant Professor; school not published; also on dsw-celebratory-clubs
- Dr. Saurav Prasad: Assistant Professor; School of Advanced Sciences and Languages (SASL); also on dsw-non-technical-clubs, hostel-fr-details
- Dr. Shweta Mukherjee: Associate Professor; school not published; also on committees
- Dr. Vinod Bhatt: Senior Associate Professor; Associate Professor; School of Advanced Sciences and Languages (SASL); also on panel-discussion
- Dr. Yogesh Shukla: Senior Assistant Professor; school not published; also on dsw-non-technical-clubs

### Only on other official pages (41)

Treat these as lower confidence, especially the 2023 and 2024 event pages. Some may have left, and a few may not be teaching staff. Check them before giving them a public rating profile.

| Name | Designation | School | Seen on |
|---|---|---|---|
| Prof Ujjal Halder |  |  | advitya-2023 |
| Dr. M. Thangavel |  |  | advitya-2023 |
| Dr. Suchetana Sadhukhan |  |  | advitya-2023 |
| Dr. Sonali Srivastava |  |  | advitya-2023 |
| Dr. Pon Harshavardhanan | Dean & Professor; Dean & Senior Associate Professor; Senior Associate Professor, Division Head; Senior Associate Professor | School of Computing Science Engineering and Artificial Intelligence (SCAI) | aifaculty, committees, data_science-faculty, dsw-chapters, health-informatics-i-faculty, int-m-tech-ai-faculty, m-tech-aids-faculty |
| Ar. Mohd Aamir |  | School of Architecture | architecture |
| Dr. Abdur Raoof Khan | Assistant Professor (Grade–II) | School of Architecture | architecture |
| Ar. Adeeba Bilquees |  | School of Architecture | architecture |
| Ar. Usama Azizurrehman Khan |  | School of Architecture | architecture |
| Dr. Humaira Fatima |  |  | business-ideathon, dsw-technical-clubs |
| Dr. P. Gunasekaran |  |  | committees |
| Dr. Achu Govnd K. R |  |  | dsw-celebratory-clubs |
| Mr.C.S. Rajpoot |  |  | dsw-celebratory-clubs |
| Dr. Rahul Kumar |  |  | dsw-celebratory-clubs |
| Dr. Subhash Chandra Patel |  |  | dsw-chapters, dsw-technical-clubs |
| Prof Deeksha Singh |  |  | dsw-non-technical-clubs |
| Dr. Monica |  |  | dsw-non-technical-clubs |
| Dr. J Subash Chandra Bose |  |  | dsw-technical-clubs, icmita2023_committees |
| Dr. Javed Khan Sheikh |  |  | dsw-technical-clubs |
| Mr. M.Suresh |  |  | dsw-technical-clubs |
| Dr. Sayed Mohammed Zeeshan |  |  | dsw-technical-clubs |
| Dr. Sanjib Nayak |  |  | dsw-technical-clubs |
| Dr. Ribu Mathew | Assistant Professor | School of Electrical and Electronics Engineering (SEEE) | ece-contacts |
| Dr Dhruv Sharma | Assistant Professor (Senior) & Programme Chair | School of Electrical and Electronics Engineering (SEEE) | eee-contacts |
| Dr. Mayur Kumar |  |  | expert-details |
| Dr. Pandimurugan .V | Program Chair, Health Informatics | School of Computing Science Engineering and Artificial Intelligence (SCAI) | health-informatics-contact-us |
| Dr. Abdur Rahman |  | School of Advanced Sciences and Languages (SASL) | hostel-fr-details |
| Mrs. Vaishnavi S |  | School of Computing Science and Engineering (SCOPE) | hostel-fr-details |
| Dr. Sreevani Maddukuri |  | School of Computing Science and Engineering (SCSE) | hostel-fr-details |
| Dr. P. Ramesh Babu |  | School of Electrical and Electronics Engineering (SEEE) | hostel-fr-details |
| Dr. Hariharan R |  |  | hostel-fr-details |
| Dr. Prashant Pandey |  |  | hostel-fr-details |
| Dr.Ravina Topoo |  |  | hostel-fr-details |
| Dr. Gopal Singh Tandel |  |  | icmita2023_committees |
| Dr. Santosh Kumar Tripathy |  |  | icmita2023_committees |
| Dr. Sumit Som |  | School of Advanced Sciences and Languages (SASL) | icnact-committee |
| Dr. Sanay Naha |  | School of Advanced Sciences and Languages (SASL) | icnact-committee-2025 |
| Dr. Mahendran B | Associate Professor & Assistant Dean Research |  | industry-conclave-poster-presentation |
| Dr. SWAGAT KUMAR SAMANTARAY |  |  | industry-conclave-registration-2024 |
| Dr. Reena Jain | Associate Professor | School of Advanced Sciences and Languages (SASL) | istam-committee-2025 |
| Mr.Mayank Gupta | Sr.Teaching Fellow | School of Electrical and Electronics Engineering (SEEE) | women-grievance-cell |

## De-duplication

Rules, in order:

1. Known homonyms are paired first.
2. A personal email joins records.
3. A shared or role mailbox never joins records on its own.
4. The same photo file joins records when the names are compatible.
5. The same normalised name joins records, with titles, punctuation and word order ignored.
6. Spelling variants join only through the reviewed list below.

Two cards on the same faculty page are never joined unless they share a photo or personal email. That rule does not apply to club pages, which repeat a coordinator across clubs.

### Reviewed spelling merges

| Kept | Joined with | Evidence |
|---|---|---|
| Dr. Rizwan ur Rehman | Dr. Rizwan Ur Rahman | expert for Cyber Security, listed on cyberfaculty; spelling differs by one vowel |
| Dr. PALLABI SARKAR | Dr. Pallavi Sarkar | expert for M.Tech VLSI, listed on ece-ai-vlsi-faculty; b/v spelling variant |
| Dr. Pradeep Kumar Mishra | Dr. Pradeep Mishra | expert for AI/ML, Programme Chair on aifaculty |
| Dr. Hemraj Shobharam Lamkuche | Dr. Hemraj | only Hemraj on any official page |
| Dr. Sheerin Kayenat | Dr. Shireen Kaynat | committee spelling of the same SASL name |
| Dr. N. ANVESH KUMAR | Dr. Nella Anveshkumar | email nella.anveshkumar@ on ece-faculty; widget photo has the same stem |
| Dr. V. V. P. R. V. B. Suresh Dara | Dr.Suresh Dara | email suresh.dara@; widget bio opens with the full name |
| Dr. Pankaj Jha | Dr Pankaj Kumar Jha | email pankajkumarjha@; roster bio uses the longer name |
| Dr. Priyakumaran | Dr. M. Priyakumaran | both bios open with Dr. Priyakumaran M |
| Dr. Priyakumaran | Dr. Priyakumarn M | hostel table, SASL-English; one letter dropped |
| Dr. P. V. N. Kishore | Dr. P. Vayunandanakishore | widget bio names Dr. P. V. N. Kishore; both NIT Warangal physics |
| Dr Moses Dian | Dr. Moses Dian S | hostel table lists SCOPE; only Moses Dian on any page |
| Dr. PERIYANAYAGI | Dr. S. Periyanayagi | email periyanayagi.s@ |
| Dr. Pon Harshavardhanan | Dr. Pon Harshvardhan | committee spellings of one name |
| Dr. Pon Harshavardhanan | Dr. Pon Harshvardhana | email pon.harshavardhanan@ on dsw-chapters |
| Dr. Pon Harshavardhanan | Dr. PON HARSHAVARDHANAN | disabled card on health-informatics-i-faculty |
| Dr. Murugeswari .K | Dr. K Murugweshwari | dsw-chapters typo, same staff ID bracket as next line |
| Dr. Murugeswari .K | Dr. K. Murugeswar | email murugeswari.k@ |
| Dr. Mamta Agrawal | Dr. Mamta Agarwal | email mamta.agrawal@ |
| Dr. Pushpinder Singh Patheja | Dr. P.S. Patheja | email pushpinder.singh@ |
| Dr. R. Senthilkumar | Dr.Senthil Kumar | email senthilkumar.r@ on dsw-technical-clubs |
| Dr. Ashok Kumar Patel | Dr. Ashok Patel | identical bio text on both; email ashok.patel@ |
| Dr.Subash Chandra Bose | Dr. J Subash Chandra Bose | same name on a VIT Bhopal committee list |

### Mailboxes shared or tied to a role

Several people can publish the same address, so none of these identifies a person.

- `pc.aiml@vitbhopal.ac.in`: Dr. Jitendra Pratap Singh Mathur, Dr. Pradeep Kumar Mishra, Dr. Rajit Nair, Dr. Siddharth Singh Chouhan
- `pc.bce@vitbhopal.ac.in`: Dr. Dheresh Soni, Dr. Dr. E. Nirmala, Dr. Sasmita Padhy, Dr. Vikas Panthi
- `pc.bcg@vitbhopal.ac.in`: Dr. Gunjan Ansari, Dr. Murugeswari .K

### Kept as separate people

- **Two different Dr. Abhinav Kumar, both in SASL Physics.** One is the computational materials scientist with `Abhinav.kumar@vitbhopal.ac.in`. The other has no published email. Both rows are correct. The site lists each on both `/sasl-faculty/` and `/faculty/`, and they were paired by bio. The hostel row for this name was left out because it cannot say which one it means.
- **Mr. M.Suresh** (`suresh.m@`, Freelancing Club) and **Dr. M Suresh** (Dean SEEE). Nothing links them. They may be the same person.
- **Dr. Abdur Rahman** (SASL, hostel table) and **Dr. Abdul Rahman** (SCAI). Different school and spelling. They may be the same person.
- **Dr. Monica** (`monica@`) and **Dr. Monica Sankat** (`monicasankat@`). Different mailboxes. They may be the same person.

## Left out on purpose

- **Students.** The committee, club and event pages list students with roll numbers and student emails. None were collected.
- **University leadership and administrators:** Prof. T. B. Sridharan (Pro Vice Chancellor), Dr. A. Senthil Kumar (Vice Chancellor I/c), Dr. Gyan Prakash Mishra (Registrar), Dr. Debashish Adhikari (Registrar I/c, DFA), Mr. K K Nair (Acting Registrar).
- **Non-teaching staff:** Dr. Prashant Tiwari (Sports Officer), Ms. Premalatha V (Student Counselor), Ms. Swati Shrivastava (HR), Ms. Priya Mewada and Mr. Deependra Kaushik (Member, Staff).
- **Unconfirmed names:** Ms. Payal Saxena and Ms. K. Pallavi (club organisers), R. Sukumar (`advitya-2023`), and the four Ms. names on the committee list. Nothing shows they are faculty.
- **Phone numbers and bracketed numbers beside names.** The bracketed numbers look like staff IDs. Neither was collected.
- **Hostel and warden mailboxes** (`fr.*`, `bh.*`, `lh*`, `cw@`). They belong to the role and do not identify a person.

## Problems on the site worth knowing

- **Designations disagree.** 88 people have more than one published designation, and 16 of those differ in rank, for example Assistant versus Associate Professor. All are kept. The site gives no dates, so none can be called current.
- **SASL has several Deans.** `/sasl/` names Dr. Zaheer Kareem Ansari as Dean (I/c). `/sasl-faculty/` also shows a Dean line on the cards of Dr. Hemant Kumar Nashine, Dr. Feeroz Babu, Dr. Dondu. Harish Babu and Dr. Saurabh Kumar Maurya. All are kept, so do not present any of them as Dean without checking.
- **VITBS has conflicting roles.** Dr. Bhakti Parashar appears as Associate Professor and Dean I/c, as Assistant Dean, and as Assistant Professor and Programme Chair. IAS (Retd.) Dasharathi Satapathy is also shown as Dean I/c.
- **Hidden card.** Dr. Pon Harshavardhanan's card is stored in five faculty pages (`aifaculty`, `health-informatics-i-faculty`, `m-tech-aids-faculty`, `int-m-tech-ai-faculty`, `data_science-faculty`) but is not shown to visitors. On `health-informatics-i-faculty` the row is marked as disabled. `/committees/` names him as Dean SCAI, so he is included.
- **Wrong heading.** `/architecture/` uses the heading Ar. Mohd Aamir twice. The second bio is about Ar. Adeeba Bilquees, so both are listed.
- **Doubled title.** `/cse-faculty/` prints Dr. Dr. E. Nirmala. The roster uses the widget's Dr. E. Nirmala.
- **Truncated email.** `dean.vitbs@vitbhopal.ac.i` is published without the final letter. It is kept as published, so it will not work as an address.
- **Typing errors kept as published:** Associate Pofessor, Assitant Professor, Teaching Assistance.

## Before publishing this data

- **Personal email addresses.** 32 rows include a personal address, such as Gmail, that the university published. They are kept because this is the raw file, but they should be removed before anything reaches the public site.
- **Cabin numbers.** Some pages publish them, for example `/mech-faculty/` and `/bs-contacts/`. They were not collected, because the user said they will supply them.
