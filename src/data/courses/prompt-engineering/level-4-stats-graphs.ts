export type GraphCategory =
  | "Comparisons"
  | "Distributions"
  | "Relationships & Trends"
  | "Clinical & Survival"
  | "Meta-Analysis & Patterns";

export type GraphIconKey =
  | "bar"
  | "stacked-bar"
  | "box"
  | "violin"
  | "histogram"
  | "line"
  | "scatter"
  | "bubble"
  | "kaplan-meier"
  | "forest"
  | "funnel"
  | "roc"
  | "bland-altman"
  | "heatmap"
  | "donut"
  | "lollipop"
  | "slope"
  | "waterfall"
  | "area"
  | "qq";

export interface DescriptiveStatPrompt {
  id: string;
  number: number;
  title: string;
  whenToUse: string;
  measures: string;
  prompt: string;
  sampleStaticOutput: string;
  quickCheck: string;
}

export interface StatisticalModelPrompt {
  id: string;
  number: number;
  taskTitle: string;
  models: string;
  dataType: string;
  assumptions: string;
  prompt: string;
  sampleStaticOutput: string;
  quickCheck: string;
}

export interface GraphVisualizationPrompt {
  number: number;
  id: string;
  name: string;
  category: GraphCategory;
  iconKey: GraphIconKey;
  bestUsedFor: string;
  dataNeeded: string;
  prompt: string;
  sampleStaticOutput: string;
  quickCheck: string;
}

export const GRAPH_CATEGORIES: readonly GraphCategory[] = [
  "Comparisons",
  "Distributions",
  "Relationships & Trends",
  "Clinical & Survival",
  "Meta-Analysis & Patterns",
] as const;

export const DESCRIPTIVE_STATS_PROMPTS: readonly DescriptiveStatPrompt[] = [
  {
    id: "desc-01",
    number: 1,
    title: "Baseline Demographics Table (Table 1)",
    whenToUse:
      "Opening the Results section of a thesis, trial, or cohort study.",
    measures: "n (%), Mean ± SD (normal data), Median [IQR] (skewed data)",
    prompt:
      "Using ONLY the verified summary counts I paste below, format a publication-ready Table 1 comparing Group A and Group B. Show categorical variables as n (%) and continuous variables as Mean ± SD if roughly normal or Median [IQR] if skewed. Do not calculate missing rows, invent p-values, or guess denominators. Mark any blank entry as [Missing].",
    sampleStaticOutput:
      "Table 1 (Fictional Preview)\n| Characteristic | Group A (n=100) | Group B (n=100) |\n|---|---|---|\n| Age, years (Mean ± SD) | 52.4 ± 9.8 | 51.9 ± 10.2 |\n| Female sex, n (%) | 48 (48.0%) | 51 (51.0%) |\n| Hospital stay, days (Median [IQR]) | 4 [3–6] | 5 [3–8] |\n| Missing baseline weight, n (%) | [Missing] | [Missing] |",
    quickCheck:
      "Confirm column totals (N) and percentages match your SPSS/R/Jamovi output exactly.",
  },
  {
    id: "desc-02",
    number: 2,
    title: "Categorical Counts, Proportions & 95% CI",
    whenToUse:
      "Reporting binary or multi-category outcomes such as complications, cure rates, or survey choices.",
    measures: "Count (n), Denominator (N), Percentage (%), Wilson 95% CI",
    prompt:
      "Using ONLY these verified numerator/denominator counts, compute exact percentages to one decimal place and draft a clean summary sentence stating n/N (%). Remind me to verify exact 95% confidence intervals (Wilson score or Clopper–Pearson) in statistical software. Do not interpret clinical importance or causation.",
    sampleStaticOutput:
      "Event Summary (Fictional Example)\n• Complication present: 18/120 (15.0%)\n• Complication absent: 102/120 (85.0%)\nNote: Compute exact 95% CI (e.g., Wilson method) directly in R, SPSS, Stata, or Jamovi before adding CI brackets to the Results text.",
    quickCheck:
      "Double-check that every percentage adds up to 100% (or explain rounding/missing rows).",
  },
  {
    id: "desc-03",
    number: 3,
    title: "Normality & Distribution Check Guide",
    whenToUse:
      "Deciding whether to report Mean ± SD or Median [IQR] and picking parametric vs. non-parametric tests.",
    measures: "Histogram, Q–Q plot, Skewness, Kurtosis, Shapiro–Wilk test",
    prompt:
      "I have a continuous variable [name] with sample size n = [number]. List the exact steps to check whether it follows a normal distribution using visual plots (histogram, Q–Q plot) plus skewness/kurtosis and Shapiro–Wilk guidance. Recommend Mean ± SD vs. Median [IQR] for each outcome, without inventing test numbers.",
    sampleStaticOutput:
      "Normality Checklist:\n1. Inspect a histogram and Q–Q plot first (visual spread matters more than p-values in large samples).\n2. Check skewness (values near 0 suggest symmetry) and extreme outliers.\n3. Run Shapiro–Wilk in software (note: large n flags tiny non-clinical deviations as p < 0.05).\n4. Report Mean ± SD when symmetric; Median [IQR] when skewed or ordinal.",
    quickCheck:
      "Verify the actual histogram and Q–Q plot visually — do not rely on a single p-value alone.",
  },
  {
    id: "desc-04",
    number: 4,
    title: "Outlier & Missing-Data Audit",
    whenToUse:
      "Cleaning a research dataset before running any statistical model or creating charts.",
    measures: "Missing counts per variable, impossible values, MCAR / MAR / MNAR",
    prompt:
      "Given this list of variable names and missing-value counts (NO patient names or IDs), draft a short data-quality audit table showing % missing per column, likely impossible clinical ranges to verify against source records, and a note on distinguishing MCAR, MAR, and MNAR missingness. Do not suggest deleting outliers automatically.",
    sampleStaticOutput:
      "Data Quality Audit Outline:\n• Variable: Systolic BP — Missing: 4/200 (2.0%) — Check any values <50 or >280 mmHg against raw source sheets.\n• Missingness check: Compare baseline characteristics of participants with vs. without missing data.\n• Action rule: Never delete outliers without documented clinical/data-entry verification.",
    quickCheck:
      "Document every corrected or excluded value transparently in a CONSORT/STROBE flow log.",
  },
  {
    id: "desc-05",
    number: 5,
    title: "Subgroup & Stratified Descriptive Summary",
    whenToUse:
      "Breaking down results by age band, sex, disease stage, or hospital site.",
    measures: "Stratum n, subgroup %, mean/median spread, small-cell caution",
    prompt:
      "Using ONLY the verified stratified table pasted below, summarise key descriptive differences across subgroups neutrally without claiming statistical significance. Flag any subgroup with fewer than 15 observations as small-sample / unstable for subgroup inference.",
    sampleStaticOutput:
      "Stratified Summary (Fictional Preview)\n• Age <50 y (n=62): event rate 6/62 (9.7%).\n• Age ≥50 y (n=88): event rate 18/88 (20.5%).\n• Small-cell warning: Subgroup ≥80 y (n=9) is too small for reliable rate comparison — report raw counts only.",
    quickCheck:
      "Remember subgroup comparisons are usually exploratory unless pre-specified in the protocol.",
  },
  {
    id: "desc-06",
    number: 6,
    title: "Neutral Results Paragraph From Descriptive Table",
    whenToUse:
      "Converting a finished, verified Table 1 or outcome table into clean Results prose.",
    measures: "Exact values, units, denominators, zero causal exaggeration",
    prompt:
      "Using ONLY the verified descriptive table below, write one concise Results paragraph (maximum 110 words) in neutral past-tense scientific English. Preserve every number, unit, denominator, and percentage verbatim. Do NOT add p-values, clinical recommendations, literature comparisons, or speculation.",
    sampleStaticOutput:
      "Sample Results Text (Fictional):\n\"A total of 200 participants were included (100 in Group A and 100 in Group B). Mean age was 52.4 ± 9.8 years in Group A and 51.9 ± 10.2 years in Group B, with female participants comprising 48 (48.0%) and 51 (51.0%) respectively. Median hospital stay was 4 days [IQR 3–6] in Group A compared with 5 days [IQR 3–8] in Group B.\"",
    quickCheck:
      "Read every digit side by side against your original verified table before submission.",
  },
];

export const STATISTICAL_MODEL_PROMPTS: readonly StatisticalModelPrompt[] = [
  {
    id: "mod-01",
    number: 1,
    taskTitle: "Compare Two Independent Groups (Continuous Outcome)",
    models: "Independent t-test (Welch's) vs. Mann–Whitney U Test",
    dataType: "2 unrelated groups × 1 numeric outcome (e.g., BP, HbA1c, pain score)",
    assumptions: "Independence, approximate normality (t-test); Welch's handles unequal variances.",
    prompt:
      "I want to compare a continuous outcome [variable, unit] between two independent groups [Group A vs Group B], sample sizes n1=[x], n2=[y]. Help me choose between Welch's independent t-test and the Mann–Whitney U test, list the exact assumptions to check, tell me which effect size + 95% CI to report, and write clean software steps (R or Jamovi). Do not invent p-values.",
    sampleStaticOutput:
      "Selection Guide:\n• Use Welch's t-test if data are roughly symmetric / normal (report Mean diff, 95% CI, Cohen's d, p-value).\n• Use Mann–Whitney U if heavily skewed or ordinal (report Median [IQR] for each group, Hodges–Lehmann shift, r effect size, p-value).\n• Prefer Welch's t-test over Student's t-test when group variances differ.",
    quickCheck:
      "Report the effect size and 95% CI alongside the p-value — never report p-value alone.",
  },
  {
    id: "mod-02",
    number: 2,
    taskTitle: "Compare Paired / Before–After Measurements",
    models: "Paired t-test vs. Wilcoxon Signed-Rank Test",
    dataType: "Same participant measured twice (pre vs. post) × numeric outcome",
    assumptions: "Paired differences (post − pre) should be symmetric/normal for paired t-test.",
    prompt:
      "I measured [variable, unit] before and after [intervention] in the same [n] participants. Compare when to use a paired t-test versus the Wilcoxon signed-rank test, explain why checking the distribution of DIFFERENCE scores matters, and list what exact columns to enter in R/SPSS/Jamovi.",
    sampleStaticOutput:
      "Paired Comparison Note:\n• Compute difference = Post − Pre for each participant first.\n• Roughly normal differences → Paired t-test (report mean change ± SD, 95% CI).\n• Skewed/ordinal differences → Wilcoxon signed-rank (report median change [IQR]).",
    quickCheck:
      "Never run an independent t-test on before–after data from the same patients.",
  },
  {
    id: "mod-03",
    number: 3,
    taskTitle: "Compare 3 or More Independent Groups (Continuous)",
    models: "One-Way ANOVA (+ Tukey / Games–Howell) vs. Kruskal–Wallis (+ Dunn's)",
    dataType: "3+ unrelated groups × 1 continuous outcome",
    assumptions: "Independence, residual normality, homogeneity of variance (Levene's test).",
    prompt:
      "I am comparing [numeric outcome] across [k] independent groups. Give me a concise workflow covering One-Way ANOVA (with Tukey or Games–Howell post-hoc) versus Kruskal–Wallis (with Dunn's adjusted post-hoc). State how to handle multiple-comparison correction so Type I error is controlled.",
    sampleStaticOutput:
      "Multi-Group Roadmap:\n• Normal + equal variance → One-Way ANOVA → Tukey HSD post-hoc.\n• Normal + unequal variance → Welch's ANOVA → Games–Howell post-hoc.\n• Skewed/ordinal → Kruskal–Wallis → Dunn's test with Bonferroni/Holm adjustment.",
    quickCheck:
      "Avoid running repeated pairwise t-tests without post-hoc correction.",
  },
  {
    id: "mod-04",
    number: 4,
    taskTitle: "Compare Categorical Proportions (2×2 or R×C Table)",
    models: "Chi-Square Test vs. Fisher's Exact Test vs. McNemar's Test",
    dataType: "Categorical exposure × categorical outcome (e.g., Yes/No complication)",
    assumptions: "Expected cell count ≥5 for Chi-Square; use Fisher's Exact for small counts; McNemar for paired binary.",
    prompt:
      "My table compares [categorical exposure] with [categorical outcome] across [number] participants. Explain when to use Pearson's Chi-Square, Fisher's Exact test, or McNemar's test (if paired). Include which clinically meaningful metric (risk difference, risk ratio, or odds ratio + 95% CI) should accompany the test.",
    sampleStaticOutput:
      "Categorical Selection:\n• Independent, all expected cells ≥5 → Chi-Square.\n• Independent, any expected cell <5 → Fisher's Exact (exact p-value).\n• Paired binary (same patient pre/post) → McNemar's test.\n• Pair p-value with Absolute Risk Difference and Risk Ratio (95% CI).",
    quickCheck:
      "Check expected cell counts — not just observed counts — before picking Chi-Square.",
  },
  {
    id: "mod-05",
    number: 5,
    taskTitle: "Measure Strength of Correlation (Two Numeric Variables)",
    models: "Pearson r vs. Spearman Rank ρ (rho)",
    dataType: "2 continuous (or ordinal) variables measured on same participants",
    assumptions: "Linearity + normality + no extreme outliers for Pearson r; monotonic trend for Spearman ρ.",
    prompt:
      "I want to examine the association between [Variable X] and [Variable Y]. Explain when to select Pearson r versus Spearman ρ, why inspecting a scatter plot first is mandatory, and provide one cautious interpretation sentence that avoids implying causation.",
    sampleStaticOutput:
      "Correlation Guide:\n• Linear + symmetric + no outliers → Pearson r (95% CI).\n• Curved monotonic, skewed, or ordinal → Spearman ρ.\n• Always visualise with a scatter plot first — non-linear U-shapes can show r ≈ 0.\n• Safe phrasing: 'was positively associated with' (never 'caused').",
    quickCheck:
      "Correlation never proves causation; report r/ρ with 95% CI and scatter plot.",
  },
  {
    id: "mod-06",
    number: 6,
    taskTitle: "Predict a Continuous Outcome (Multivariable)",
    models: "Multiple Linear Regression (β, 95% CI, R², VIF)",
    dataType: "Continuous outcome + multiple predictor / confounder variables",
    assumptions: "Linearity, independent residuals, normality of residuals, homoscedasticity, low multicollinearity (VIF < 5).",
    prompt:
      "I want to build a multiple linear regression model predicting [continuous outcome] from [list predictors]. Give me a short checklist covering: (1) sample size per predictor, (2) residual diagnostics, (3) multicollinearity check (VIF), and (4) a clean journal table format showing adjusted β, 95% CI, p-value, and adjusted R².",
    sampleStaticOutput:
      "Regression Reporting Plan:\n• Table columns: Predictor | Adjusted β | 95% CI | p-value | VIF.\n• Diagnostics: Residuals vs Fitted plot (variance), Q–Q plot (normality), Cook's distance (influential points).\n• Overall fit: Report Adjusted R² and state missing-data handling clearly.",
    quickCheck:
      "Include confounders chosen by clinical logic (DAG/literature), not solely stepwise p-values.",
  },
  {
    id: "mod-07",
    number: 7,
    taskTitle: "Predict a Binary Clinical Outcome (Yes / No)",
    models: "Binary Logistic Regression (Adjusted Odds Ratio, 95% CI, AUC)",
    dataType: "Binary outcome (e.g., readmission, mortality) + multiple predictors",
    assumptions: "Independence, linearity of continuous predictors with log-odds, adequate events per variable (EPV ≥10–15).",
    prompt:
      "I want to model a binary outcome [outcome] using [predictors] with [events] total events. Help me check whether sample size supports multivariable logistic regression (events per variable), list calibration/discrimination checks (AUC, Hosmer–Lemeshow / calibration curve), and format a table for Crude OR vs. Adjusted OR (95% CI).",
    sampleStaticOutput:
      "Logistic Regression Checklist:\n• Rule of thumb: Check events per predictor parameter (~10–15+ events to prevent overfitting).\n• Report table: Predictor | Crude OR (95% CI) | Adjusted OR (95% CI) | p-value.\n• Caution: Odds ratios overestimate Risk Ratios when the outcome is common (>10%).",
    quickCheck:
      "Check total outcome EVENTS (not just total N) before adding many predictors.",
  },
  {
    id: "mod-08",
    number: 8,
    taskTitle: "Time-to-Event / Survival Modelling",
    models: "Kaplan–Meier Curve, Log-Rank Test & Cox Proportional Hazards (HR)",
    dataType: "Follow-up duration + binary event indicator + censoring flag",
    assumptions: "Non-informative censoring; proportional hazards assumption for Cox model (Schoenfeld residuals).",
    prompt:
      "My dataset records time to [event] in [days/months] with censored observations. Outline how to run Kaplan–Meier estimates, a Log-Rank group comparison, and a Cox Proportional Hazards model. List the exact proportional hazards diagnostic and what numbers must appear in a survival table + risk table.",
    sampleStaticOutput:
      "Survival Analysis Checklist:\n• Define Time = 0, event definition, and censoring rule unambiguously.\n• Univariable: Median survival (95% CI), Kaplan–Meier curve with number-at-risk table, Log-Rank p.\n• Multivariable: Cox HR (95% CI); verify proportional hazards via Schoenfeld residuals.",
    quickCheck:
      "Confirm whether censoring is unrelated to outcome risk; avoid treating time-to-event as simple binary %.",
  },
  {
    id: "mod-09",
    number: 9,
    taskTitle: "Repeated Measures / Longitudinal Follow-Up (3+ Timepoints)",
    models: "Repeated-Measures ANOVA vs. Linear Mixed-Effects Model (LMM)",
    dataType: "Same participants measured at Baseline, 1m, 3m, 6m (often with missing visits)",
    assumptions: "Sphericity for RM-ANOVA (Mauchly's / Greenhouse–Geisser); LMM handles missing visits & random intercepts.",
    prompt:
      "Patients were measured at [timepoints] across [groups], with some missed follow-up visits. Explain why a Linear Mixed-Effects Model is usually preferred over Repeated-Measures ANOVA when data are missing, and outline the fixed effects (group × time interaction) and random effects to specify with a biostatistician.",
    sampleStaticOutput:
      "Longitudinal Modelling Summary:\n• Complete balanced visits + sphericity checked → RM-ANOVA (Greenhouse–Geisser correction if needed).\n• Missed visits or irregular spacing → Linear Mixed-Effects Model (Group + Time + Group×Time + random participant intercept).\n• Focus on the Group×Time interaction to ask whether trajectories differ.",
    quickCheck:
      "Consult a biostatistician on random slopes and covariance structure for complex trials.",
  },
  {
    id: "mod-10",
    number: 10,
    taskTitle: "Diagnostic Accuracy & Method Agreement",
    models: "ROC / AUC, Sensitivity, Specificity, Cohen's Kappa & Bland–Altman",
    dataType: "Index test vs. reference standard OR two devices measuring same patients",
    assumptions: "Independent blinded reference standard; avoid dichotomising continuous scores prematurely.",
    prompt:
      "I am evaluating a new test [Test A] against [Reference / Device B]. Outline which metric fits: (1) binary test accuracy (Sensitivity, Specificity, PPV, NPV, LR+/LR−), (2) continuous test cut-off (ROC curve + AUC + 95% CI), (3) categorical agreement (Cohen's Kappa), or (4) continuous device agreement (Bland–Altman limits of agreement).",
    sampleStaticOutput:
      "Diagnostic / Agreement Map:\n• Binary vs gold standard → 2×2 table + Sens/Spec/PPV/NPV (mention prevalence!).\n• Continuous score vs binary outcome → ROC/AUC + DeLong 95% CI.\n• Two raters (categorical) → Weighted/unweighted Cohen's Kappa.\n• Two numeric devices → Bland–Altman bias & 95% Limits of Agreement (NOT correlation alone!).",
    quickCheck:
      "Never use Pearson correlation r to claim two measurement devices agree.",
  },
];

export const GRAPH_VISUALIZATION_PROMPTS: readonly GraphVisualizationPrompt[] = [
  {
    number: 1,
    id: "graph-01",
    name: "Bar Chart (Grouped & Error Bars)",
    category: "Comparisons",
    iconKey: "bar",
    bestUsedFor: "Comparing discrete group means or event counts side by side.",
    dataNeeded: "Group category, numeric summary (mean or %), exact SD / 95% CI values.",
    prompt:
      "Write clean R (ggplot2) or Python (matplotlib) code to generate a publication-ready grouped bar chart from my verified summary table below. Start y-axis strictly at 0, display 95% CI error bars (label whether SD, SEM, or 95% CI), use colorblind-safe colors, remove clutter, and add a descriptive figure caption. Do not invent numbers.",
    sampleStaticOutput:
      "Static Design Spec:\n• Y-axis starts at 0 with explicit unit label (e.g., 'Mean HbA1c, %').\n• Error bars labelled clearly ('Error bars show 95% CI').\n• Include sample size (n=) directly under each group label.\n• Export at 300 DPI PNG/TIFF for journal submission.",
    quickCheck:
      "Avoid hiding skewed distributions behind bars — prefer a box or violin plot for small numeric samples.",
  },
  {
    number: 2,
    id: "graph-02",
    name: "Stacked Bar Chart (100% Proportional)",
    category: "Comparisons",
    iconKey: "stacked-bar",
    bestUsedFor: "Showing category shares (e.g., severity grades or Likert survey responses) across groups.",
    dataNeeded: "Group labels, subcategory counts n, exact percentages summing to 100%.",
    prompt:
      "Generate a 100% horizontal stacked bar chart from the verified counts below (e.g., Mild / Moderate / Severe across cohorts). Print both n and % inside segments large enough to read, use a sequential colorblind-safe palette, and include exact group totals (N=) on the axis.",
    sampleStaticOutput:
      "Static Design Spec:\n• Horizontal layout gives long survey labels room to read easily.\n• Direct labels inside bars eliminate eye-bouncing to legends.\n• Print exact total denominator N next to every bar.",
    quickCheck:
      "Verify each bar sums to 100% (or explicitly label rounded decimals).",
  },
  {
    number: 3,
    id: "graph-03",
    name: "Box Plot (Box-and-Whisker)",
    category: "Distributions",
    iconKey: "box",
    bestUsedFor: "Comparing medians, quartiles (IQR), skew, and outliers across 2+ groups.",
    dataNeeded: "Raw continuous values per group (synthetic or approved de-identified data).",
    prompt:
      "Write R (ggplot2) or Python (seaborn) code for a clean box plot comparing [outcome, unit] across [groups]. Overlay subtle jittered raw data points (when n ≤ 100 per group), label n beneath each group, and note in the caption what the box (IQR), line (median), and whiskers (1.5×IQR) represent.",
    sampleStaticOutput:
      "Static Design Spec:\n• Clearly shows median, 25th–75th percentile box, and outliers.\n• Jittered points reveal bimodal patterns or small-sample gaps.\n• Caption states exact test used and n per group.",
    quickCheck:
      "Always state whether whiskers show 1.5×IQR, 5th–95th percentile, or min–max.",
  },
  {
    number: 4,
    id: "graph-04",
    name: "Violin Plot (Distribution + Data)",
    category: "Distributions",
    iconKey: "violin",
    bestUsedFor: "Revealing distribution shape, peaks (bimodality), and group spread simultaneously.",
    dataNeeded: "Continuous numeric measurements per group (preferably n ≥ 30/group).",
    prompt:
      "Create a publication-style violin plot with a slim embedded box plot inside each violin for [outcome, unit] across [groups]. Use muted colorblind-safe fills, clear axis units, and n labels beneath each category. Remind readers if any group has very small sample size.",
    sampleStaticOutput:
      "Static Design Spec:\n• Violin width mirrors kernel density (reveals double-peaked data).\n• Inner mini box plot anchors exact median and IQR.\n• Pair caption with smoothing bandwidth note.",
    quickCheck:
      "Avoid violin plots when n < 15 per group — show raw dot plots instead.",
  },
  {
    number: 5,
    id: "graph-05",
    name: "Histogram (with Optional Density Curve)",
    category: "Distributions",
    iconKey: "histogram",
    bestUsedFor: "Inspecting normality, skew, floor/ceiling effects, and range of a single numeric variable.",
    dataNeeded: "Single column of continuous verified measurements.",
    prompt:
      "Generate a crisp histogram for [variable, unit] with sensible bin width, optional smooth density curve, vertical dashed line for median (or mean), and clear y-axis labelled 'Number of participants (n)'. Include a caption reporting n, mean ± SD or median [IQR], and min–max.",
    sampleStaticOutput:
      "Static Design Spec:\n• Test 2–3 bin widths so skew/outliers are neither hidden nor noisy.\n• Annotate exact n, spread, and missing count in subtitle/caption.",
    quickCheck:
      "Ensure y-axis units are clear (frequency count vs. density) and start at 0.",
  },
  {
    number: 6,
    id: "graph-06",
    name: "Line Graph (Longitudinal / Time-Series)",
    category: "Relationships & Trends",
    iconKey: "line",
    bestUsedFor: "Tracking group averages, hospital rates, or biomarker trajectories across timepoints.",
    dataNeeded: "Timepoint labels, group names, summary mean/median and 95% CI / IQR at each visit.",
    prompt:
      "Write code for a clean multi-line longitudinal graph tracking [outcome, unit] across [timepoints] for [Group A vs Group B]. Dodge x-axis points slightly so error bars do not overlap, label lines directly at the right end, and display numbers observed (n=) at each visit beneath the x-axis.",
    sampleStaticOutput:
      "Static Design Spec:\n• Direct end-of-line labels replace cluttered floating legends.\n• Slight horizontal dodge keeps overlapping error bars legible.\n• Footnote states n completing each follow-up visit.",
    quickCheck:
      "Show uneven calendar spacing proportionally on the x-axis (e.g., 0, 1, 3, 12 months).",
  },
  {
    number: 7,
    id: "graph-07",
    name: "Scatter Plot (with Regression Line & 95% CI)",
    category: "Relationships & Trends",
    iconKey: "scatter",
    bestUsedFor: "Visualising association, linearity, clusters, and outliers between two continuous variables.",
    dataNeeded: "Paired numeric columns (X and Y) with group label optional.",
    prompt:
      "Generate a scatter plot of [Variable X, unit] vs. [Variable Y, unit] with semi-transparent points, a fitted linear regression line with shaded 95% CI band, and color-coded groups if provided. Do not print invented r or p-values — leave placeholders [r = __, 95% CI __, p = __] for my verified stats output.",
    sampleStaticOutput:
      "Static Design Spec:\n• Semi-transparent markers reveal overlapping dense points.\n• Shaded ribbon reflects uncertainty of the regression mean.\n• Caption states linear fit assumption and exact verified r/ρ.",
    quickCheck:
      "Verify visually that the trend is truly linear before adding a straight regression line.",
  },
  {
    number: 8,
    id: "graph-08",
    name: "Bubble Chart (3-Variable Weighted)",
    category: "Relationships & Trends",
    iconKey: "bubble",
    bestUsedFor: "Showing X vs. Y relationship weighted by a 3rd numeric size variable (e.g., hospital sample size).",
    dataNeeded: "Label, X value, Y value, and positive size metric (n or budget/volume).",
    prompt:
      "Create a bubble chart mapping [X metric] against [Y metric], scaling bubble AREA (not radius!) proportionally to [sample size n]. Use soft opacity to prevent overlap, label key bubbles clearly, and include a clear bubble-size legend showing 3 reference sizes.",
    sampleStaticOutput:
      "Static Design Spec:\n• Area scaling ensures a 4× larger cohort looks 4× larger (not 16×!).\n• Size legend lists concrete values (e.g., n=50, 200, 500).",
    quickCheck:
      "Never map bubble size to radius — always scale strictly by area.",
  },
  {
    number: 9,
    id: "graph-09",
    name: "Kaplan–Meier Survival Curve (with Risk Table)",
    category: "Clinical & Survival",
    iconKey: "kaplan-meier",
    bestUsedFor: "Presenting time-to-event survival, remission, or event-free follow-up.",
    dataNeeded: "Time variable, binary event flag (0/1), group variable, censoring tick marks.",
    prompt:
      "Write R (survminer / ggsurvplot) or Python (lifelines) code for a publication-ready Kaplan–Meier curve comparing [Group A vs Group B]. Show censoring tick marks, optional 95% CI shading, step lines, a synchronized number-at-risk table beneath the x-axis, and placeholder text for verified Log-Rank p and Cox HR (95% CI).",
    sampleStaticOutput:
      "Static Design Spec:\n• Step-function curves (never diagonally smoothed).\n• Number-at-risk table aligned directly under time ticks.\n• Axis clearly labelled 'Survival probability' (0 to 1.0 or 0–100%).",
    quickCheck:
      "Truncate the right tail cleanly when very few participants remain at risk (<10%).",
  },
  {
    number: 10,
    id: "graph-10",
    name: "Forest Plot (Meta-Analysis / Subgroup Effects)",
    category: "Meta-Analysis & Patterns",
    iconKey: "forest",
    bestUsedFor: "Displaying study-level or subgroup effect sizes (OR, RR, HR, MD) with 95% CIs side by side.",
    dataNeeded: "Study/Subgroup name, point estimate, lower 95% CI, upper 95% CI, weight %, overall pooled estimate.",
    prompt:
      "Generate a clean journal-style forest plot from my verified summary table (Study/Subgroup, Estimate, Lower CI, Upper CI, Weight%). Plot a vertical dashed null line (1.0 for OR/RR/HR; 0 for mean difference), use a log scale for ratio measures, show text columns aligned left/right, and include a diamond marker for the pooled estimate only if supplied.",
    sampleStaticOutput:
      "Static Design Spec:\n• Log x-axis makes OR=0.5 and OR=2.0 equidistant from null line 1.0.\n• Left text block: Study/Subgroup & sample size.\n• Right text block: Estimate [95% CI] & % weight.\n• Label bottom arrows ('Favours Intervention' / 'Favours Control').",
    quickCheck:
      "Verify null reference line is 1.0 for ratios (OR/RR/HR) and 0 for differences (MD/ARD).",
  },
  {
    number: 11,
    id: "graph-11",
    name: "Funnel Plot (Publication Bias Check)",
    category: "Meta-Analysis & Patterns",
    iconKey: "funnel",
    bestUsedFor: "Assessing small-study effects and potential asymmetry in a systematic review (≥10 studies).",
    dataNeeded: "Per-study effect estimate (log OR/RR/HR or MD) and standard error (SE).",
    prompt:
      "Create a contour-enhanced funnel plot from my verified meta-analysis table (effect estimate and standard error per study). Invert the y-axis so precision (smaller SE) is at the top, draw the vertical pooled reference line, and add a caption noting that visual asymmetry can reflect heterogeneity or chance — not only publication bias.",
    sampleStaticOutput:
      "Static Design Spec:\n• Most precise (largest) studies cluster near the top apex.\n• Note caution when <10 studies included (low power for asymmetry tests).",
    quickCheck:
      "Do not diagnose publication bias from fewer than 10 included studies.",
  },
  {
    number: 12,
    id: "graph-12",
    name: "ROC Curve (Diagnostic Accuracy & AUC)",
    category: "Clinical & Survival",
    iconKey: "roc",
    bestUsedFor: "Evaluating how well a continuous biomarker or risk score separates diseased vs. non-diseased.",
    dataNeeded: "Continuous test scores and verified binary reference-standard diagnosis (0/1).",
    prompt:
      "Write code to plot an ROC curve (Sensitivity on y-axis vs. 1 − Specificity on x-axis) with a diagonal dashed chance line (AUC = 0.50). Support overlaying 2 tests for comparison with a clear legend placeholder for verified AUC (95% CI). Do not invent AUC numbers or cut-offs.",
    sampleStaticOutput:
      "Static Design Spec:\n• Square 1:1 aspect ratio so visual curve area matches true AUC.\n• Diagonal dashed line marks random guessing (0.50).\n• Report prevalence & reference standard inside caption.",
    quickCheck:
      "Always pair ROC/AUC with a calibration check if evaluating a prediction model.",
  },
  {
    number: 13,
    id: "graph-13",
    name: "Bland–Altman Plot (Method Agreement)",
    category: "Clinical & Survival",
    iconKey: "bland-altman",
    bestUsedFor: "Comparing agreement and systematic bias between two continuous measurement devices/methods.",
    dataNeeded: "Paired readings from Method A and Method B for every participant.",
    prompt:
      "Generate a Bland–Altman plot with Mean of Methods A & B on the x-axis and Difference (A − B) on the y-axis. Draw horizontal lines for mean bias and 95% Limits of Agreement (bias ± 1.96 × SD of differences) using my verified stats, and label the exact subtraction direction (A minus B).",
    sampleStaticOutput:
      "Static Design Spec:\n• Clearly exposes constant bias, proportional drift, and widening variance.\n• Always annotate 'Mean bias' and '+1.96 SD / −1.96 SD' directly on the right.",
    quickCheck:
      "Confirm whether the width of Limits of Agreement is clinically acceptable before concluding agreement.",
  },
  {
    number: 14,
    id: "graph-14",
    name: "Heatmap (Correlation or Biomarker Matrix)",
    category: "Meta-Analysis & Patterns",
    iconKey: "heatmap",
    bestUsedFor: "Scanning correlations across many clinical labs, questionnaire items, or gene markers.",
    dataNeeded: "Square correlation matrix (or normalised table) computed in R/Python/SPSS.",
    prompt:
      "Write code to create a clean lower-triangle correlation heatmap with a diverging colorblind-safe palette centered strictly at 0 (range −1 to +1). Display verified correlation values inside each cell rounded to 2 decimals, avoid redundant mirrored upper cells, and label variable names clearly.",
    sampleStaticOutput:
      "Static Design Spec:\n• Diverging palette centered at 0 makes positive vs negative ties obvious.\n• Lower-triangle mask cuts visual clutter in half.\n• Caption states Pearson r vs Spearman ρ and missing-data rule.",
    quickCheck:
      "Highlight whether p-values were adjusted for multiple testing across matrix cells.",
  },
  {
    number: 15,
    id: "graph-15",
    name: "Pie / Donut Chart (Simple Proportions)",
    category: "Comparisons",
    iconKey: "donut",
    bestUsedFor: "Rare simple 2–4 category whole-to-part snapshots (e.g., sex split or single binary outcome).",
    dataNeeded: "2–4 mutually exclusive categories with exact counts summing to 100%.",
    prompt:
      "Generate a clean minimalist donut chart showing at most 4 mutually exclusive categories from my verified counts below. Display exact n (%) directly beside each slice, place total N= inside the centre ring, and warn me if >4 categories would read better as a horizontal bar chart.",
    sampleStaticOutput:
      "Static Design Spec:\n• Strictly ≤4 mutually exclusive slices.\n• Total N printed clearly inside center ring.\n• Never use 3D tilted pie charts in medical papers.",
    quickCheck:
      "Switch to a horizontal bar chart whenever categories exceed 4 or shares look close.",
  },
  {
    number: 16,
    id: "graph-16",
    name: "Cleveland Dot / Lollipop Plot (Ranked Rates)",
    category: "Comparisons",
    iconKey: "lollipop",
    bestUsedFor: "Ranking 8–25 categories cleanly (e.g., complication rates across departments or states).",
    dataNeeded: "Category name and single verified rate/count sorted highest to lowest.",
    prompt:
      "Generate a horizontal sorted lollipop (or Cleveland dot) plot ranking [categories] by [metric, unit] from highest to lowest. Print exact values beside each dot, add a subtle dashed line for the overall cohort mean/median, and keep typography ultra-crisp for thesis slides.",
    sampleStaticOutput:
      "Static Design Spec:\n• Much less ink clutter than 20 thick vertical bars.\n• Sorted order highlights top/bottom performers instantly.\n• Subtle vertical reference line anchors overall average.",
    quickCheck:
      "Include denominator n for every ranked unit so tiny sites do not look misleading.",
  },
  {
    number: 17,
    id: "graph-17",
    name: "Paired Slope Chart (Individual Pre vs. Post)",
    category: "Relationships & Trends",
    iconKey: "slope",
    bestUsedFor: "Visualising how each individual participant changed from baseline to follow-up.",
    dataNeeded: "Paired participant ID (de-identified), Pre value, Post value.",
    prompt:
      "Create a paired slope chart linking each participant's baseline (Pre) value to their follow-up (Post) value with thin grey lines. Overlay bold group median/mean trend line and subtle color coding for improved vs. worsened directions. Report exact n pairs.",
    sampleStaticOutput:
      "Static Design Spec:\n• Instantly reveals whether 'average improvement' helped everyone or hid non-responders.\n• Works best for ~10–60 paired participants.",
    quickCheck:
      "Ensure only complete matched pairs are connected (label excluded unmatched records).",
  },
  {
    number: 18,
    id: "graph-18",
    name: "Waterfall Plot (Individual % Response)",
    category: "Clinical & Survival",
    iconKey: "waterfall",
    bestUsedFor: "Oncology / clinical trials showing individual % change from baseline (e.g., tumour size).",
    dataNeeded: "De-identified participant index sorted by % change from baseline, optional subgroup color.",
    prompt:
      "Write code for a clinical trial waterfall plot displaying individual percentage change from baseline sorted from largest increase (left) to largest decrease (right). Add optional clinical threshold dashed lines (e.g., −30% / +20% only if justified by protocol criteria like RECIST) and color bars by verified treatment arm.",
    sampleStaticOutput:
      "Static Design Spec:\n• Sorted bars reveal responder proportion at a single glance.\n• Horizontal 0% baseline cleanly separates decrease vs increase.",
    quickCheck:
      "Specify exact response threshold definition (e.g., protocol/RECIST version) in caption.",
  },
  {
    number: 19,
    id: "graph-19",
    name: "Area Chart (Cumulative Incidence / Trend)",
    category: "Relationships & Trends",
    iconKey: "area",
    bestUsedFor: "Showing cumulative enrolment over months, cumulative case counts, or stacked volume over time.",
    dataNeeded: "Sequential time index + non-negative cumulative counts or category counts.",
    prompt:
      "Generate a clean area chart tracking cumulative [enrolment / confirmed cases] over [months/weeks] from my verified table below. Start y-axis strictly at 0, add a subtle translucent fill under the crisp top line, and mark any protocol milestone date only if supplied.",
    sampleStaticOutput:
      "Static Design Spec:\n• Emphasises running total growth (ideal for thesis recruitment progress).\n• Y-axis must begin at 0 so area size remains honest.",
    quickCheck:
      "Clearly label whether values are monthly counts or cumulative totals.",
  },
  {
    number: 20,
    id: "graph-20",
    name: "Q–Q Plot (Normality Diagnostic Visual)",
    category: "Distributions",
    iconKey: "qq",
    bestUsedFor: "Checking whether a variable or regression residuals follow a normal distribution.",
    dataNeeded: "Single column of continuous data OR model residuals from regression software.",
    prompt:
      "Write R or Python code to generate a normal Q–Q plot (observed quantiles vs. theoretical normal quantiles) with a 45° reference line and 95% confidence band. Label the axes clearly and explain briefly how S-shaped or heavy-tail curves guide switching to non-parametric methods.",
    sampleStaticOutput:
      "Static Design Spec:\n• Points hugging the diagonal line suggest approximate normality.\n• Curved tails indicate skewness or heavy outliers worth inspecting.",
    quickCheck:
      "Check regression RESIDUALS (not raw X predictors) on Q–Q plots for linear regression assumptions.",
  },
];
