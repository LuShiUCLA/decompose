// Briefing and quiz content for "The Daily Brief: Evidence Edition".
// Every factual sentence is backed by the quotes in `ev` (verbatim from the cited
// paper's PubMed abstract or PubMed Central full text) or, for "our manuscript"
// slides, by the R4.1 manuscript text. tests/check_content.mjs checks that every
// number spoken or asked appears in that slide's or stage's evidence.
// Each slide lasts SLIDE_SECONDS; 8 slides x 30 s = 4 minutes per briefing.

export const SLIDE_SECONDS = 30;
export const QUESTION_SECONDS = 30;

export const STAGES = [
  {
    id: "morgan-hu-2023",
    short: "Who gets diagnosed?",
    color: "#ff8fab",
    cite: "Morgan PL, Hu EH. Sociodemographic disparities in ADHD diagnosis and treatment among U.S. elementary schoolchildren. Psychiatry Res. 2023;327:115393.",
    doi: "10.1016/j.psychres.2023.115393",
    pmid: "37595343",
    pmcid: "PMC10662107",
    usedIn: "Introduction, paragraph 1, and Discussion, paragraph 1 (reference 3)",
    why: "The most direct earlier test of our question: a recent school-age cohort in which children from non-English-speaking homes were less often diagnosed even after independently measured symptoms and impairment were accounted for.",
    slides: [
      {
        h: "Who gets diagnosed?",
        vis: { type: "title", kicker: "Briefing 1 of 5", sub: "Morgan & Hu · Psychiatry Research · 2023" },
        say: "Good morning, President. Today's file is by Morgan and Hu, published in Psychiatry Research in 2023. Their question sounds simple. Among American elementary schoolchildren who look alike on many measured traits, are some groups less likely to be diagnosed with ADHD, or treated for it? Our manuscript cites this paper in its very first paragraph, so it is worth knowing well.",
        ev: ["We examined whether some groups of U.S. elementary schoolchildren are less likely to be diagnosed and treated for ADHD"]
      },
      {
        h: "The kids: a national cohort",
        vis: { type: "stat", big: "10,920", label: "children, kindergarten to 5th grade", sub: "Early Childhood Longitudinal Study, Kindergarten Class of 2010–2011" },
        say: "The data come from the Early Childhood Longitudinal Study, Kindergarten Class of 2010 to 2011. It followed a population-based cohort of U.S. children from kindergarten to the end of fifth grade, with information from the children, their parents, and their teachers. The weighted sample was 10,920 children. Because a cohort follows the same kids over time, traits measured in kindergarten can be lined up with diagnoses that came later.",
        ev: ["a population-based cohort of U.S. elementary schoolchildren who entered kindergarten in 2010 to 2011", "Data were collected from children, parents, and teachers", "(N=10,920)", "followed from the beginning of kindergarten to the end of fifth grade"]
      },
      {
        h: "Measured in kindergarten",
        vis: { type: "list", items: ["Reading & math tests", "Cognitive flexibility & working memory tests", "Teacher-rated inhibitory control & behavior", "Home language, family income & education", "Health insurance & region"], foot: "Then, grades 1–5: parents report any ADHD diagnosis and medication" },
        say: "In the spring of kindergarten, the team gathered reading and math scores, tests of cognitive flexibility and working memory, and teacher ratings of inhibitory control and problem behaviors. They also recorded the family's home language, income and education, health insurance, and region. Then, from first to fifth grade, parents reported whether a professional had diagnosed ADHD, and whether a diagnosed child used prescription medication.",
        ev: ["Explanatory variables were measured during the spring of kindergarten", "Children's reading and mathematics achievement was individually assessed", "Cognitive flexibility and working memory abilities were individually assessed", "Teachers individually rated children's inhibitory control", "Parents reported their children's ADHD diagnosis and prescription medication use in the spring of each wave from first to fifth grade", "diagnosed with ADHD or attention-deficit disorder (ADD) from a professional"]
      },
      {
        h: "The trick: compare look-alikes",
        vis: { type: "flow", steps: ["Kids differ in many ways", "Model holds measured factors equal", "Adjusted odds ratio (aOR)"], foot: "aOR = 1 → no difference · below 1 → lower odds" },
        say: "The study's main tool was logistic regression, a model that estimates the odds of an outcome while holding other measured factors constant. That lets them compare children who are observationally similar, with similar test scores, behavior ratings, family income, and so on. Results come as adjusted odds ratios. An odds ratio of 1 means no difference between groups. Below 1 means lower odds of a diagnosis.",
        ev: ["We used logistic regression to predict children's odds of being diagnosed with ADHD", "less likely to have an ADHD diagnosis than observationally similar White children, boys, or those from English-speaking households"]
      },
      {
        h: "The headline number",
        vis: { type: "stat", big: "aOR 0.29", label: "primary home language not English", sub: "95% CI 0.19–0.44 · comparison: English, or English and another language equally" },
        say: "About 8 percent of all the children were diagnosed between first and fifth grade. Children from households whose primary language was not English had an adjusted odds ratio of 0.29, with a 95 percent confidence interval from 0.19 to 0.44. The comparison group was homes where English was regularly spoken, or used equally with another language. So their odds were about 71 percent lower than similar children's.",
        ev: ["About 8% of children in the full sample were diagnosed with ADHD between first and fifth grade", "Children from households whose primary language was not English were less likely to be diagnosed with ADHD (aOR, 0.29; 95% CI, 0.19–0.44)", "PMC FULL TEXT: We used English regularly spoken or English and another language was equally used in the home as the reference group"],
        calc: "1 − 0.29 = 0.71 → about 71% lower odds"
      },
      {
        h: "Other groups, and boys vs girls",
        vis: { type: "ors", items: [["Non-English home (all)", 0.29], ["Non-English home, boys", 0.27], ["Non-English home, girls", 0.33], ["Girls vs boys", 0.55], ["Black vs White children", 0.60]] },
        say: "Two other groups also had lower adjusted odds: girls, at 0.55 compared with boys, and Black children, at 0.60 compared with White children. When the team split the sample by sex, the language gap showed up in both: 0.27 among boys and 0.33 among girls. For Black children, the lower odds appeared among boys but not among girls.",
        ev: ["Black children (aOR, 0.60), girls (aOR, 0.55), and emergent bilinguals (aOR, 0.29)", "primary use of a language other than English in the household (boys aOR, 0.27; 95% CI, 0.17–0.43; girls aOR, 0.33; 95% CI, 0.15–0.73)", "Black children's lower likelihood of ADHD diagnosis occurred among boys (aOR, 0.45; 95% CI, 0.32–0.64) but not girls"]
      },
      {
        h: "Diagnosed, but treated?",
        vis: { type: "stat", big: "aOR 0.24", label: "medication use among diagnosed children, non-English home", sub: "81% of all diagnosed children used prescription medication" },
        say: "Next, the team looked only at diagnosed children, and 81 percent of them used prescription medication. Among diagnosed children, those from non-English-speaking homes had lower odds of medication use, an adjusted odds ratio of 0.24. The authors' main point: measured confounds, including kindergarten test scores and teacher ratings of behavior, did not explain these gaps. They call for more cultural, linguistic, and biological sensitivity in diagnosis and treatment.",
        ev: ["Among children with ADHD, 81% were using prescription medication", "Girls (aOR, 0.52) and emergent bilinguals (aOR, 0.24) with ADHD were less likely to use prescription medication", "Measured confounds including independently assessed ADHD symptomatology and impairment do not explain the disparities", "cultural, linguistic, and biological sensitivity in the ADHD diagnostic and treatment procedures"]
      },
      {
        h: "Limits, and why we cite it",
        vis: { type: "two", left: { t: "Limits", items: ["Parent-reported diagnosis & medication", "Could not verify diagnoses", "Stopped at 5th grade"] }, right: { t: "In our manuscript", items: ["Shows the gap in a recent school-age cohort", "Our cohort follows children into adolescence & young adulthood"] } },
        say: "Limits matter too. Diagnoses and medication use came from parents and could not be verified, and the study stopped at fifth grade. The authors suggest standardized screening, actively asking families about developmental concerns, and access to translators. Our manuscript uses this paper to show the language gap in a recent school-age cohort, then extends the evidence to a national cohort followed into adolescence and young adulthood.",
        ev: ["we were unable to independently verify the children's diagnoses and medication use", "The ECLS-K: 2011's data collection ended when children completed elementary school", "Use of standardized screening instruments, proactively soliciting developmental concerns, and ensuring access to translators may help to address these disparities", "MANUSCRIPT: These findings extend cross-sectional1 and school-age cohort2,3 evidence to a recent national cohort followed into adolescence and young adulthood"]
      }
    ],
    questions: [
      {
        q: "In Morgan and Hu's study, what did the adjusted odds ratio of 0.29 for children from non-English-speaking homes mean?",
        a: ["Their odds of an ADHD diagnosis were about 71% lower than similar children's from homes where English was regularly spoken", "29% of them had ADHD", "They had 0.29 more diagnoses per child", "Their odds of a diagnosis were 29% higher"],
        c: 0,
        why: "An odds ratio below 1 means lower odds. 0.29 means the odds were 0.29 times as large, which is about 71% lower (1 − 0.29 = 0.71), after accounting for the other measured factors. The comparison group was homes where English was regularly spoken or used equally with another language. It is not a percentage of children with ADHD."
      },
      {
        q: "Where did Morgan and Hu's data come from?",
        a: ["Swedish national school and health registers", "A cohort followed from kindergarten to fifth grade (ECLS-K:2011)", "Hospital insurance claims", "A one-time telephone survey of adults"],
        c: 1,
        why: "They analyzed the Early Childhood Longitudinal Study, Kindergarten Class of 2010–2011: a population-based cohort followed from kindergarten to the end of fifth grade, with data from children, parents, and teachers."
      },
      {
        q: "What did the authors conclude about independently assessed ADHD symptoms and impairment?",
        a: ["They fully explained the language gap", "They were never measured", "They did not explain the disparities", "They showed children from non-English-speaking homes had more symptoms"],
        c: 2,
        why: "The abstract states that measured confounds, including independently assessed ADHD symptoms and impairment, do not explain the disparities. That is why the gap is described as occurring among observationally similar children."
      },
      {
        q: "Among children already diagnosed with ADHD, what did the study find about medication in non-English-speaking homes?",
        a: ["Higher odds of medication use", "No information on medication was collected", "Exactly the same odds as English-speaking homes", "Lower odds of medication use (aOR 0.24)"],
        c: 3,
        why: "Among diagnosed children, those from households where a language other than English was primarily used had lower odds of using prescription medication (aOR 0.24)."
      }
    ]
  },
  {
    id: "flores-2008",
    short: "Language at home and health care",
    color: "#7cc6fe",
    cite: "Flores G, Tomany-Korman SC. The language spoken at home and disparities in medical and dental health, access to care, and use of services in US children. Pediatrics. 2008;121(6):e1703-e1714.",
    doi: "10.1542/peds.2007-2906",
    pmid: "18519474",
    note: "PubMed links an erratum (Pediatrics. 2009;124(4):1265). Its publisher page sits behind a bot check, and we have not read its text. To stay safe whatever it corrects, this briefing teaches only the overall non-English vs English comparison from the PubMed abstract and leaves out the abstract's racial and ethnic subgroup findings. The percentages are side-by-side (bivariate) figures from 2003–2004; the abstract reports that almost all disparities persisted after adjustment.",
    usedIn: "Introduction, paragraph 2 (reference 5)",
    why: "A large national study showing that children in non-English-primary-language households more often lack a usual source of medical care, the route through which ADHD concerns usually reach a clinician.",
    slides: [
      {
        h: "Language at home & health care",
        vis: { type: "title", kicker: "Briefing 2 of 5", sub: "Flores & Tomany-Korman · Pediatrics · 2008" },
        say: "Good morning, President. Today's paper is by Glenn Flores and Sandra Tomany-Korman, in Pediatrics, 2008. They start from a big number: at the time, 55 million Americans spoke a language other than English as their primary language at home. Yet, they wrote, little was known about health gaps for the children in those households. So they went looking across medical care, dental care, and insurance.",
        calc: "Fifty-five million = 55 million",
        ev: ["Fifty-five million Americans speak a non-English primary language at home, but little is known about health disparities for children in non-English-primary-language households"]
      },
      {
        h: "The survey",
        vis: { type: "stat", big: "102,353", label: "children aged 0 to 17", sub: "National telephone survey of parents, 2003–2004" },
        say: "The data come from a national telephone survey in 2003 and 2004 of a nationwide sample of parents of 102,353 children, from newborns to 17-year-olds. The researchers compared children in non-English-primary-language households with children in English-primary-language households. With a sample that size, even modest differences between the two groups can be estimated precisely.",
        ev: ["a telephone survey in 2003-2004 of a nationwide sample of parents of 102 353 children 0 to 17 years old"]
      },
      {
        h: "Two ways to compare",
        vis: { type: "two", left: { t: "Bivariate", items: ["Side-by-side percentages", "Group A vs group B"] }, right: { t: "Multivariable", items: ["Adjusts for 8 factors:", "age · race/ethnicity · insurance", "caregiver education & job", "household size · poverty"] } },
        say: "They compared groups two ways. First, simple side-by-side percentages, called bivariate analyses. Second, multivariable analyses that adjusted for 8 factors: the child's age, race or ethnicity, and insurance coverage; the caregiver's education and employment; the number of children and adults at home; and poverty status. If a gap survives that adjustment, it is not just a side effect of those 8 measured differences.",
        ev: ["both in bivariate analyses and in multivariable analyses that adjusted for 8 covariates (child's age, race/ethnicity, and medical or dental insurance coverage, caregiver's highest educational attainment and employment status, number of children and adults in the household, and poverty status)"]
      },
      {
        h: "Different families, different health",
        vis: { type: "pairs", foot: "Side-by-side percentages, 2003–2004, before adjustment", legend: ["Non-English primary language", "English primary language"], items: [["Poor", 42, 13], ["Not in excellent/very good health", 43, 12], ["Teeth in fair/poor condition", 27, 7]] },
        say: "These are side-by-side percentages from 2003 and 2004, before any adjustment. Children in non-English-primary-language households were more likely to be poor, 42 percent versus 13 percent. Their health differed too. 43 percent were not in excellent or very good health, compared with 12 percent. And 27 percent had teeth in fair or poor condition, versus 7 percent.",
        ev: ["significantly more likely than children in English-primary-language households to be poor (42% vs 13%)", "both in bivariate analyses and in multivariable analyses", "a telephone survey in 2003-2004", "not in excellent/very good health (43% vs 12%)", "had teeth in fair/poor condition (27% vs 7%)"]
      },
      {
        h: "Insurance gaps",
        vis: { type: "pairs", foot: "Side-by-side percentages, 2003–2004, before adjustment", legend: ["Non-English primary language", "English primary language"], items: [["Uninsured", 27, 6], ["Sporadically insured", 20, 10], ["No dental insurance", 39, 20], ["Overweight / at risk", 48, 39]] },
        say: "In non-English-primary-language households, 27 percent of children were uninsured, compared with 6 percent. Another 20 percent were sporadically insured, versus 10 percent, so their coverage came and went. And 39 percent lacked dental insurance, versus 20 percent. Weight showed a smaller gap: 48 percent versus 39 percent were overweight or at risk for overweight.",
        ev: ["were uninsured (27% vs 6%), sporadically insured (20% vs 10%), and lacked dental insurance (39% vs 20%)", "were overweight/at risk for overweight (48% vs 39%)"]
      },
      {
        h: "The number our manuscript uses",
        vis: { type: "pairs", foot: "Side-by-side percentages, 2003–2004, before adjustment", legend: ["Non-English primary language", "English primary language"], items: [["No usual source of medical care", 38, 13], ["No medical visit in past year", 27, 12], ["No preventive dental visit", 14, 6]], star: 0 },
        say: "Our manuscript uses this finding: before adjustment, 38 percent of children in non-English-primary-language households had no usual source of medical care, compared with 13 percent. A usual source of care is a regular place or clinician the family goes to. These children were also more likely to have had no medical visit in the previous year, 27 versus 12 percent, and no preventive dental visit, 14 versus 6 percent.",
        ev: ["more often had no usual source of medical care (38% vs 13%), made no medical (27% vs 12%) or preventive dental (14% vs 6%) visits in the previous year"]
      },
      {
        h: "Did the gaps survive adjustment?",
        vis: { type: "stat", big: "Almost all", label: "disparities persisted in multivariable analyses", sub: "Problems obtaining specialty care: 40% vs 23%" },
        say: "Problems obtaining specialty care showed the same pattern: 40 percent versus 23 percent. Those percentages were all side by side. The key test came next. In the multivariable analyses, after the 8 factors were taken into account, almost all of the disparities persisted. So the language gap was not just a stand-in for poverty, insurance, or the other measured factors.",
        ev: ["had problems obtaining specialty care (40% vs 23%)", "Almost all disparities persisted in multivariable analyses", "multivariable analyses that adjusted for 8 covariates"]
      },
      {
        h: "Why this matters for ADHD",
        vis: { type: "flow", steps: ["Concern noticed at home or school", "Reports from parents, teachers, clinicians", "Diagnosis"], foot: "A regular source of care is one route from concern to diagnosis" },
        say: "Why does this matter for ADHD? Clinical guidelines say diagnosis should document symptoms and impairment in more than one setting, using reports from parents, teachers, and clinicians. Our manuscript cites this paper to show that children in non-English-speaking households more often lack a usual source of medical care. One note: the journal published a correction in 2009, so this briefing sticks to the overall language comparison.",
        ev: ["MANUSCRIPT: Clinical guidelines recommend documenting symptoms and impairment in more than 1 major setting, using reports primarily from parents or guardians, teachers, other school personnel, and mental health clinicians involved in the child's care.", "MANUSCRIPT: Children in non-English-speaking households more often lack a usual source of medical care,5", "PUBMED: Erratum in Pediatrics. 2009 Oct;124(4):1265"]
      }
    ],
    questions: [
      {
        q: "In Flores and Tomany-Korman's data, how often did children have no usual source of medical care?",
        a: ["13% in non-English vs 38% in English-primary-language households", "38% in non-English vs 13% in English-primary-language households", "27% vs 6%", "42% vs 13%"],
        c: 1,
        why: "Before adjustment, 38% of children in non-English-primary-language households had no usual source of medical care, versus 13% in English-primary-language households (2003–2004 data). (27% vs 6% was being uninsured; 42% vs 13% was poverty.)"
      },
      {
        q: "What does it mean that \"almost all disparities persisted in multivariable analyses\"?",
        a: ["The gaps disappeared once income was considered", "The study only used side-by-side percentages", "The gaps remained after adjusting for 8 factors such as poverty, insurance, and caregiver education", "The gaps were caused by the survey being in English"],
        c: 2,
        why: "Multivariable analyses adjusted for 8 covariates, including poverty status, insurance coverage, and caregiver education. Almost all gaps were still there afterward, so they were not just side effects of those measured differences."
      },
      {
        q: "Which data did this study analyze?",
        a: ["A 2003–2004 national telephone survey of parents of 102,353 children", "Hospital records from a single state", "A kindergarten cohort followed to fifth grade", "Swedish national registers"],
        c: 0,
        why: "The study used a 2003–2004 telephone survey of a nationwide sample of parents of 102,353 children aged 0 to 17 years."
      },
      {
        q: "Why does our ADHD manuscript cite this paper?",
        a: ["To prove that ADHD itself is rarer in non-English-speaking homes", "To supply the 2022 national ADHD prevalence", "To justify the choice of statistical model", "To show that children in non-English-speaking households more often lack a usual source of care, a route to diagnosis"],
        c: 3,
        why: "The manuscript notes that guidelines rely on reports from parents, teachers, and clinicians, and cites Flores and Tomany-Korman for the fact that children in non-English-speaking households more often lack a usual source of medical care. The paper did not study ADHD."
      }
    ]
  },
  {
    id: "blumberg-2010",
    short: "Not one group",
    color: "#b8e986",
    cite: "Blumberg SJ, Read D, Avila RM, Bethell CD. Hispanic children with special health care needs from Spanish-language households. Pediatrics. 2010;126(suppl 3):S120-S128.",
    doi: "10.1542/peds.2010-1466E",
    pmid: "21123474",
    usedIn: "Discussion, paragraph 3 (reference 19)",
    why: "Earlier national evidence that, among Hispanic children with special health care needs, those in Spanish-language households had more speech and communication difficulty but less ADHD, which frames our finding that several diagnoses, not only ADHD, were less often reported.",
    slides: [
      {
        h: "Not one group",
        vis: { type: "title", kicker: "Briefing 3 of 5", sub: "Blumberg, Read, Avila & Bethell · Pediatrics · 2010" },
        say: "Good morning, President. Today's authors are Stephen Blumberg, Debra Read, Rosa Avila, and Christina Bethell, writing in a 2010 supplement of Pediatrics. Their focus is Hispanic children with special health care needs. Their argument: splitting Hispanic children by the primary language spoken at home reveals differences that a single Hispanic label can hide. Hold on to that idea, because it carries into our own study.",
        ev: ["stratifying the Hispanic population by using primary household language can reveal important differences in the health and functioning characteristics of Hispanic CSHCN"]
      },
      {
        h: "Two national surveys",
        vis: { type: "list", items: ["2001 survey", "2005–2006 survey", "Parent-reported needs, conditions & functioning"], foot: "Hispanic, Spanish-language home · Hispanic, English-language home · non-Hispanic white, English-language home" },
        say: "They used the 2001 and the 2005 to 2006 rounds of the National Survey of Children With Special Health Care Needs. Parents reported their children's health care needs, health conditions, and day-to-day functioning. The team compared three groups: Hispanic children from Spanish-language households, Hispanic children from English-language households, and non-Hispanic white children from English-language households.",
        ev: ["using data from the 2001 and 2005-2006 National Survey of Children With Special Health Care Needs", "We estimated the prevalence of parent-reported health care needs, health conditions, and functional characteristics", "compared the needs for children in this group to those for Hispanic and non-Hispanic white CSHCN from English-language households"]
      },
      {
        h: "How they compared",
        vis: { type: "two", left: { t: "Bivariate", items: ["Two things at a time"] }, right: { t: "Multivariate", items: ["Many factors at once"] } },
        say: "They used bivariate methods, which compare two things at a time, and multivariate methods, which look at many factors at once. Together, those described how ethnicity and language related to demographic, socioeconomic, and health characteristics. Every condition in this study was reported by parents. So each number tells us what parents reported, and that can differ from what a clinician would find.",
        ev: ["We used bivariate and multivariate methods to describe the relationship between ethnicity, language, and the demographic, socioeconomic, and health characteristics of CSHCN", "parent-reported health care needs, health conditions, and functional characteristics"]
      },
      {
        h: "Same label, different trend",
        vis: { type: "trend", items: [["Hispanic, English-language home", "up"], ["Non-Hispanic white, English-language home", "up"], ["Hispanic, Spanish-language home", "flat"]], foot: "Prevalence of special health care needs, 2001 → 2005–2006" },
        say: "First finding, about change over time. Between 2001 and 2005 to 2006, the share of children with special health care needs rose significantly among Hispanic and non-Hispanic white children from English-language households. It did not rise significantly among Hispanic children from Spanish-language households. Same ethnic label, different trend, depending on the language spoken at home.",
        ev: ["Between 2001 and 2005-2006, the prevalence of special health care needs increased significantly among Hispanic and non-Hispanic white children from English-language households but not among Hispanic children from Spanish-language households"]
      },
      {
        h: "One-third as likely",
        vis: { type: "stat", big: "⅓", label: "as likely to be identified as having special health care needs", sub: "Hispanic children from Spanish-language households, 2005–2006, vs other children" },
        say: "Second finding. In 2005 to 2006, Hispanic children from Spanish-language households were only one-third as likely as other children to be identified as having special health care needs. Notice the word identified. Being counted depends on a need being recognized and reported, so this number describes identification, which is not quite the same thing as need.",
        ev: ["In 2005-2006, Hispanic children from Spanish-language households were only one-third as likely as other children to be identified as CSHCN"]
      },
      {
        h: "More of some things, less ADHD",
        vis: { type: "two", left: { t: "Higher prevalence", items: ["Several developmental conditions", "Gross & fine motor difficulty", "Self-care difficulty", "Speech & communication difficulty"] }, right: { t: "Lower prevalence", items: ["ADHD"] } },
        say: "Third finding, the one our manuscript uses. Among children with special health care needs, those from Spanish-language households had a higher prevalence of several developmentally related conditions, and of difficulties with gross and fine motor coordination, self-care, speech, and communication. But they had a lower prevalence of ADHD than both comparison groups.",
        ev: ["Relative to both Hispanic and non-Hispanic white CSHCN from English-language households, Hispanic CSHCN from Spanish-language households had a higher prevalence of several developmentally related conditions and of functional difficulties related to gross and fine motor coordination, self-care, speech, and communication but had a lower prevalence of attention-deficit/hyperactivity disorder"]
      },
      {
        h: "Medication and the conclusion",
        vis: { type: "list", items: ["Lower prescription medication use: linked to Hispanic ethnicity", "…in Spanish- and English-language homes alike", "…after controlling for demographic & socioeconomic differences"], foot: "Conclusion: Spanish-language-household Hispanic CSHCN are distinct" },
        say: "One more finding. Lower use of prescription medications was significantly associated with Hispanic ethnicity, whatever the household language, even after the researchers controlled for demographic and socioeconomic differences. The authors conclude that Hispanic children with special health care needs from Spanish-language households are distinct from other children with special health care needs.",
        ev: ["Lower use of prescription medications was significantly associated with Hispanic ethnicity (regardless of household language) even after we controlled for demographic and socioeconomic differences", "Hispanic CSHCN from Spanish-language households are distinct from other CSHCN"]
      },
      {
        h: "Where it fits in our study",
        vis: { type: "ors", items: [["Depression, anxiety, autism, learning disability (range)", 0.24, 0.39], ["Speech or language disorder", 0.79]], foot: "Adjusted prevalence ratios at follow-up, non-English vs English households (our manuscript)" },
        say: "In our national cohort, children in non-English-speaking households were less often reported to have depression, anxiety, autism, and learning disability, with adjusted prevalence ratios from 0.24 to 0.39. Speech or language disorder was not significantly lower, at 0.79, with a confidence interval from 0.50 to 1.25. Our Discussion sets that result beside Blumberg's earlier pattern of more speech and communication difficulty but less ADHD.",
        ev: ["MANUSCRIPT: Depression, anxiety, autism, and learning disability diagnoses were also less common at follow-up (adjusted prevalence ratios, 0.24–0.39; all 95% CIs excluded 1); speech or language disorder was not (0.79; 95% CI=0.50, 1.25).", "MANUSCRIPT: In earlier national data on Hispanic children with special health care needs, those in Spanish-language households had more speech and communication difficulty but less ADHD than those in English-language households.19"]
      }
    ],
    questions: [
      {
        q: "In 2005–2006, how likely were Hispanic children from Spanish-language households to be identified as having special health care needs, compared with other children?",
        a: ["About three times as likely", "Equally likely", "About one-third as likely", "About half as likely"],
        c: 2,
        why: "The abstract states they were only one-third as likely as other children to be identified as children with special health care needs."
      },
      {
        q: "Among children with special health care needs, what did those from Spanish-language households have LESS of?",
        a: ["ADHD", "Speech difficulty", "Communication difficulty", "Fine motor difficulty"],
        c: 0,
        why: "They had a higher prevalence of speech, communication, motor, and self-care difficulties, but a lower prevalence of ADHD than both comparison groups."
      },
      {
        q: "What is the main lesson Blumberg and colleagues draw?",
        a: ["Household language should be ignored in health surveys", "Splitting Hispanic children by household language reveals important differences", "Only clinician exams are valid", "Hispanic children form one uniform group"],
        c: 1,
        why: "They conclude that stratifying the Hispanic population by primary household language can reveal important differences in health and functioning."
      },
      {
        q: "Between 2001 and 2005–2006, the prevalence of special health care needs rose significantly for which groups?",
        a: ["Only Hispanic children from Spanish-language households", "All three groups equally", "None of the groups", "Hispanic and non-Hispanic white children from English-language households"],
        c: 3,
        why: "It increased significantly among Hispanic and non-Hispanic white children from English-language households, but not among Hispanic children from Spanish-language households."
      }
    ]
  },
  {
    id: "gordon-2006",
    short: "Symptoms vs impairment",
    color: "#ffd166",
    cite: "Gordon M, Antshel K, Faraone S, Barkley R, Lewandowski L, Hudziak JJ, Biederman J, Cunningham C. Symptoms versus impairment: the case for respecting DSM-IV's Criterion D. J Atten Disord. 2006;9(3):465-475.",
    doi: "10.1177/1087054705283881",
    pmid: "16481663",
    usedIn: "Discussion, paragraph 4 (reference 21)",
    why: "Shows that symptom counts explain only a modest share of impairment, which is why our manuscript compared undiagnosed and diagnosed youth on school and peer outcomes instead of attention scores alone.",
    slides: [
      {
        h: "Symptoms vs impairment",
        vis: { type: "title", kicker: "Briefing 4 of 5", sub: "Gordon, Antshel, Faraone, Barkley, et al. · J Atten Disord · 2006" },
        say: "Good morning, President. Today's paper is short but sharp: Symptoms Versus Impairment, The Case for Respecting DSM-IV's Criterion D. It was written by Michael Gordon and a team of eight that includes Russell Barkley, Stephen Faraone, and Joseph Biederman, and it appeared in the Journal of Attention Disorders in 2006. It asks whether counting symptoms tells you how much someone is struggling.",
        ev: ["Symptoms versus impairment: the case for respecting DSM-IV's Criterion D", "AUTHORS: Gordon M, Antshel K, Faraone S, Barkley R, Lewandowski L, Hudziak JJ, Biederman J, Cunningham C"]
      },
      {
        h: "The rulebook",
        vis: { type: "two", left: { t: "Symptom list", items: ["Inattention", "Hyperactivity / impulsivity"] }, right: { t: "Criterion D", items: ["Evidence of real impairment", "school · work · social life"] } },
        say: "The DSM is the manual clinicians use to define mental health conditions, and DSM-IV was the edition of that era. For ADHD it has symptom lists, plus Criterion D, which requires clear evidence that the symptoms impair social, school, or work functioning. Today's edition, DSM-5, still requires that symptoms interfere with functioning. The authors worried that diagnosis leaned on counting symptoms and assumed the count told you how impaired a person was.",
        ev: ["Diagnosing ADHD based primarily on symptom reports assumes that the number/frequency of symptoms is tied closely to the impairment imposed on an individual's functioning", "That presumed linkage encourages diagnosis more by Diagnostic and Statistical Manual of Mental Disorders (4th ed.) style symptom lists than well-defined, psychometrically sound assessments of impairment", "DSM-IV CRITERION D (American Psychiatric Association, 1994): clear evidence of clinically significant impairment in social, academic, or occupational functioning", "DSM-5 CRITERION D (American Psychiatric Association, 2013): clear evidence that the symptoms interfere with, or reduce the quality of, social, academic, or occupational functioning"]
      },
      {
        h: "The test",
        vis: { type: "list", items: ["4 separate, large-scale ADHD research samples", "Measure symptoms", "Measure impairment", "Correlate the two"], foot: "If counts tracked impairment, the correlation would be strong" },
        say: "So they tested the assumption. In four separate, large-scale ADHD research samples, they took measures of symptoms and measures of impairment, then calculated how strongly the two were correlated. These were ADHD research samples, not a random slice of all children. If symptom counts really tracked impairment, the correlation would be strong, and knowing someone's symptoms would let you predict most of their impairment.",
        ev: ["The current study correlated measures reflecting each construct in four separate, large-scale ADHD research samples"]
      },
      {
        h: "A quick math tool",
        vis: { type: "rsq", items: [[0.3, 9], [0.5, 25]] },
        say: "A quick math tool. Square a correlation and you get the share of variance explained: the share of the differences in one measure that the other measure accounts for. A correlation of 0.3 explains 9 percent. A correlation of 0.5 explains 25 percent. So even a correlation of 0.5, which sounds respectable, leaves three quarters of the differences unexplained.",
        ev: ["MATH: r² = share of variance explained; 0.3² = 0.09 (9%); 0.5² = 0.25 (25%); 1 − 0.25 = 0.75"]
      },
      {
        h: "The results",
        vis: { type: "stat", big: "< 10%", label: "of variance in impairment, on average", sub: "Never more than 25% in any sample" },
        say: "On average, the correlation between symptoms and impairment accounted for less than 10 percent of the variance. Symptoms never predicted more than 25 percent of the variance in impairment. Put simply, two children with similar symptom counts can function very differently at school, at home, or with friends.",
        ev: ["Average correlation between symptoms and impairment accounted for less than 10% of variance", "Symptoms never predicted more than 25% of the variance in impairment"]
      },
      {
        h: "The 77% shrink",
        vis: { type: "shrink", pct: 77 },
        say: "Next, they formed an ADHD group using a measure of current symptoms. When they also required impairment, using a criterion-based measure, the group shrank by 77 percent. In other words, most children who cleared the symptom bar in that sample did not also clear the impairment bar.",
        ev: ["When an ADHD group was formed according to a measure of current symptoms, the sample size shrunk by 77% when a criterion-based measure of impairment was added"]
      },
      {
        h: "Why it matters",
        vis: { type: "list", items: ["How diagnosis is done", "Who enters research studies", "Prevalence estimates & gender ratios", "Judging treatment effects", "Service delivery"], foot: "Their title says it: respect Criterion D" },
        say: "The authors list what this partial unlinking of symptoms and impairment affects: decisions about the diagnostic process, who gets into research studies, prevalence estimates, gender ratios, how treatment effects are judged, and service delivery. Their message is in the title: respect Criterion D, and assess impairment with sound measures instead of assuming symptom lists stand in for it.",
        ev: ["The partial unlinking of symptoms and impairment has implications for decisions about the diagnostic process, research criteria for participant inclusion, prevalence estimates, gender ratios, evaluation of treatment effects, service delivery, and many other issues", "well-defined, psychometrically sound assessments of impairment"]
      },
      {
        h: "How our manuscript used it",
        vis: { type: "pairs", legend: ["Undiagnosed, non-English home (n=59)", "Diagnosed, English home"], items: [["Mostly B's & C's or lower", 55.8, 55.0], ["Concern about being behind", 56.4, 58.1], ["Multi-domain impairment", 63.2, 71.2]], foot: "Youth aged 6–17 with attention scores of 5 or higher · differences not significant" },
        say: "Our manuscript borrowed this lesson. Because symptom counts explain only a modest share of impairment, our authors also compared school and peer outcomes. Among youth aged 6 to 17 with attention scores of 5 or higher, the 59 undiagnosed youth in non-English-speaking households did not differ significantly from diagnosed peers in English-speaking homes in grades, school worries, or overall impairment. With only 59 youth, that is a clue, not proof.",
        ev: ["MANUSCRIPT: Because symptom counts explain only a modest share of functional impairment,21 the comparison of undiagnosed and diagnosed youth used school and peer outcomes.", "MANUSCRIPT: Among youth aged 6–17 years with attention scores of 5 or higher, undiagnosed youth in non-English-speaking households (n=59) and diagnosed youth in English-speaking households (n=1,385) did not differ significantly in mostly B's and C's or lower grades (55.8% vs 55.0%; prevalence ratio, 1.04 (0.57, 1.90)), concern about being behind in school (56.4% vs 58.1%; 0.97 (0.61, 1.54)), and multi-domain impairment (63.2% vs 71.2%; 0.91 (0.62, 1.36))", "MANUSCRIPT: but it rests on 59 youth"]
      }
    ],
    questions: [
      {
        q: "In Gordon and colleagues' four samples, how much of the variance in impairment did symptoms predict?",
        a: ["Usually about 90%", "Under 10% on average, and never more than 25%", "Exactly 50% in every sample", "Impairment was not measured"],
        c: 1,
        why: "The average symptom–impairment correlation accounted for less than 10% of the variance, and symptoms never predicted more than 25% of the variance in impairment."
      },
      {
        q: "A correlation of 0.5 explains what share of the variance?",
        a: ["50%", "5%", "0.5%", "25%"],
        c: 3,
        why: "Square the correlation: 0.5 × 0.5 = 0.25, or 25%. That leaves 75% of the differences unexplained."
      },
      {
        q: "When a criterion-based impairment measure was added to a symptom-defined ADHD group, what happened?",
        a: ["The group shrank by 77%", "The group doubled in size", "Nothing changed", "The group shrank by 7.7%"],
        c: 0,
        why: "The sample size shrank by 77% once impairment was required in addition to current symptoms."
      },
      {
        q: "How did this paper shape our manuscript's analysis?",
        a: ["It replaced household language as the main exposure", "It led to using Swedish register data", "It led the authors to compare school and peer outcomes, not only attention scores", "It showed no youth were undiagnosed"],
        c: 2,
        why: "Because symptom counts explain only a modest share of impairment, the manuscript compared undiagnosed and diagnosed youth on grades, school concerns, school contacts, and peer difficulty."
      }
    ]
  },
  {
    id: "jangmo-2019",
    short: "What's at stake at school",
    color: "#c3a6ff",
    cite: "Jangmo A, Stålhandske A, Chang Z, et al. Attention-deficit/hyperactivity disorder, school performance, and effect of medication. J Am Acad Child Adolesc Psychiatry. 2019;58(4):423-432.",
    doi: "10.1016/j.jaac.2018.11.014",
    pmid: "30768391",
    pmcid: "PMC6541488",
    usedIn: "Discussion, paragraph 4 (reference 23)",
    why: "A national register study of 657,720 students linking ADHD to much lower school performance and ADHD medication to better school results, which gives the prevention reason why under-recognition would matter.",
    slides: [
      {
        h: "What's at stake at school",
        vis: { type: "title", kicker: "Briefing 5 of 5", sub: "Jangmo, Stålhandske, Chang, et al. · JAACAP · 2019" },
        say: "Good morning, President. Our last file asks what's at stake. Jangmo and colleagues, writing in the Journal of the American Academy of Child and Adolescent Psychiatry in 2019, studied ADHD, school performance, and ADHD medication across Sweden. It shows how ADHD and its treatment relate to school results, which is why it matters if some children go unrecognized.",
        ev: ["The current study analyzed school performance in students with ADHD compared to students without ADHD, and the association between pharmacological treatment of ADHD and school performance"]
      },
      {
        h: "A whole country of students",
        vis: { type: "stat", big: "657,720", label: "students finishing year 9, 2008–2013", sub: "29,128 (4.4%) had an ADHD diagnosis or ADHD medication" },
        say: "Sweden keeps national registers of school, health, and population records. The team linked them for all 657,720 students who graduated from year 9 of compulsory school between 2008 and 2013. The registers supplied grades, dispensed ADHD medication, diagnoses, and family background such as parental education and income. 29,128 students, or 4.4 percent, counted as having ADHD because they had a diagnosis or had been dispensed ADHD medication.",
        ev: ["for all 657,720 students graduating from year 9 of compulsory school between 2008 and 2013", "Of the 657,720 students graduating in 2008 to 2013, 29,128 (4.4%) students had either received a diagnosis of ADHD and/or dispensation of ADHD medication", "Parents were identified through the Multi Generation Register, linked to the TPR for information on immigration status, and linked to LISA for information on disposable income and highest educational attainment"]
      },
      {
        h: "What counted as doing well",
        vis: { type: "two", left: { t: "Eligibility", items: ["For upper secondary school", "Requires passing Swedish, English & math"] }, right: { t: "Grade point sum", items: ["16 best subjects", "0 to 320 points"] } },
        say: "Two main outcomes. First, eligibility for upper secondary school, the stage after year 9, which requires passing the core subjects of Swedish, English, and mathematics. Second, the grade point sum, which adds up a student's 16 best subjects and ranges from 0 to 320 points. When a program has more applicants than places, the highest grade point sums get in.",
        ev: ["Primary outcomes of school performance included eligibility for USS and the grade point sum", "eligibility to any of the national programs in USS requires the student to pass all \u201ccore subjects\u201d (Swedish, English and mathematics)", "If the number of applicants to a program exceeds the available slots, these are distributed to the highest achievers using a grade point sum, the merit value, constructed by scoring the alphabetical grade in each subject (0-20 points) and summing the student's 16 best-performing subjects (range 0-320)"]
      },
      {
        h: "The ADHD gap",
        vis: { type: "pairs", legend: ["Students with ADHD", "Students without ADHD"], items: [["Not eligible for upper secondary", 37.6, 10.7]], foot: "Adjusted odds ratio 4.70 · grade point sum 136.8 vs 211.0 (adjusted gap −56.40)" },
        say: "Students with ADHD were far more often not eligible for upper secondary school: 37.6 percent, compared with 10.7 percent of other students. After adjustment for background factors, the odds ratio was 4.70. Their grade point sum averaged 136.8 points, compared with 211.0, an adjusted gap of about 56 points. The gap held up independent of socioeconomic background.",
        ev: ["Students with ADHD were at increased risk of not being eligible to USS, 37.6% compared to 10.7% in the student population unaffected by ADHD; adjusted odds ratio (AOR) 4.70", "The ADHD group received a lower grade point sum (max=320), 136.8 compared to 211.0 points among students unaffected by ADHD; adjusted grade point difference (\u03b2A) \u221256.40", "ADHD was associated with substantially lower school performance independent of socioeconomic background factors"]
      },
      {
        h: "Medication and grades",
        vis: { type: "pairs2", items: [["3 months · 95% CI 0.76–0.84", "OR 0.80", "+9.35 points"], ["29 months, projected · CI 0.39–0.63", "OR 0.50", "+40.84 points"]], foot: "Odds of NOT being eligible · grade point sum (0–320) · gains per month shrink over time" },
        say: "Each 3 months of medication was linked to lower odds of not being eligible, an odds ratio of 0.80, from 0.76 to 0.84, and about 9.35 more points. Scaled to the maximum, 29 months, the model gave an odds ratio of 0.50, from 0.39 to 0.63, and about 41 points: a model projection, not a separate group of students. The gain per extra month of treatment got smaller as treatment went on.",
        ev: ["One treatment period (i.e., three months) significantly decreased the odds of not being eligible to USS, AOR=0.80 (0.76; 0.84), RD=\u22121.9%, and was associated with a higher grade point sum of \u03b2A=9.35", "Scaling the adjusted estimates to the maximum treatment length (29 months) amounted to a lower likelihood of not being eligible for USS of AOR=0.50 (0.39; 0.63), RD=\u22126.0%, and a grade point sum \u03b2A=40.84", "indicates that the effect of medication is diminishing over treatment length", "the estimated difference in grade sum between, for instance, 18 and 21 months of treatment is smaller than the corresponding difference between 3 and 6 months"]
      },
      {
        h: "Grades vs tests",
        vis: { type: "two", left: { t: "Final grades", items: ["Positive in ALL subjects"] }, right: { t: "Standardized tests", items: ["Only math & Swedish"] } },
        say: "Which kind of school performance moved? Medication was positively associated with final grades in every subject, but with standardized test results only in mathematics and Swedish. The authors read this as gains that are mostly outside the subject knowledge tests measure. Teacher-set grades also reflect things like productivity and classroom behavior.",
        ev: ["Statistically significant, positive associations between ADHD medication and FGs (\u03b2A range 0.09 to 0.58) were observed for all subjects while the only significant association with tests was found for mathematics and Swedish", "suggest that the main treatment related improvements are not in terms of subject knowledge as measured by standardized tests", "school grades, in addition, incorporate broader aspects of school performance such as productivity and classroom behavior"]
      },
      {
        h: "Big caution",
        vis: { type: "list", items: ["Not a randomized trial", "No data on extra school support", "Weigh side effects: disturbed sleep, appetite loss", "Watch for misuse & diversion"], foot: "Authors: detect early; start school support early, with medication when clinicians judge it appropriate" },
        say: "This was not a randomized trial, and the authors state that the non-randomized design precludes a causal interpretation. The registers also had no information on extra school support. Their advice: detect ADHD early, start school-focused support early, with medication when clinicians consider it appropriate, and weigh benefits against side effects such as disturbed sleep and appetite loss, and against misuse and diversion.",
        ev: ["the non-randomized design with regards to pharmacological treatment initiation is an inherent limitation of our results that precludes a causal interpretation", "It is not possible to determine whether students received concurrent non-pharmacological treatment or supportive measures", "interventions targeting school performance should be initiated early, in conjunction with medication when considered appropriate by clinicians", "including side-effects (e.g., disturbed sleep, appetite loss), and problems with misuse and diversion", "Our findings thus highlight the need to detect ADHD at an early stage"]
      },
      {
        h: "Why recognition matters",
        vis: { type: "flow", steps: ["Confirm under-recognition (language-matched, multi-informant studies)", "Support family–school–clinician communication", "Evaluate approaches like bilingual family navigation"] },
        say: "Our manuscript uses this paper for its prevention argument. Under-recognition would matter, because children with ADHD symptoms have poor academic outcomes with or without a diagnosis, and Swedish medication data showed better school performance. If studies with language-matched, multi-informant assessment confirm under-recognition, ways to support communication among families, schools, and clinicians, such as bilingual family navigation, are candidates to evaluate.",
        ev: ["MANUSCRIPT: Under-recognition would matter for prevention: children with inattentive, hyperactive, or impulsive symptoms have poor academic outcomes with or without a formal diagnosis,22 and in Swedish national registers, ADHD medication was associated with better school performance.23", "MANUSCRIPT: If studies with language-concordant, multi-informant assessment confirm under-recognition, approaches that support communication among families, schools, and clinicians, such as bilingual family navigation,24 are candidates for evaluation."]
      }
    ],
    questions: [
      {
        q: "In the Swedish data, what share of students with ADHD were not eligible for upper secondary school?",
        a: ["10.7%, versus 37.6% of other students", "4.4%", "37.6%, versus 10.7% of other students", "80%"],
        c: 2,
        why: "37.6% of students with ADHD were not eligible, compared with 10.7% of students without ADHD (adjusted odds ratio 4.70). 4.4% was the share of all students with ADHD."
      },
      {
        q: "Why can't this study prove that medication causes better grades?",
        a: ["Medication was not randomly assigned, so the design precludes a causal interpretation", "The sample was too small", "No grade data were available", "Only adults were studied"],
        c: 0,
        why: "Students were not randomized to medication. The authors say the non-randomized design is an inherent limitation that precludes a causal interpretation, even after controlling for many confounders."
      },
      {
        q: "How did the grade gain change with longer treatment?",
        a: ["It grew faster each month", "It turned negative after 3 months", "There was no relation", "The gain per extra month got smaller"],
        c: 3,
        why: "The model showed a diminishing effect over treatment length: the difference between 18 and 21 months was smaller than between 3 and 6 months."
      },
      {
        q: "Where were medication associations seen more consistently?",
        a: ["Standardized tests in every subject, but not final grades", "Final grades in all subjects; standardized tests only in math and Swedish", "Neither grades nor tests", "Only English tests"],
        c: 1,
        why: "Positive associations appeared for final grades in all subjects, while the only significant associations with standardized tests were for mathematics and Swedish."
      }
    ]
  }
];
