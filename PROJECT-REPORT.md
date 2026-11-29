# CloudGuard — Mini Project Report

## 1. Abstract
CloudGuard is a browser-based educational tool that checks cloud-resource configuration data for common security weaknesses. It identifies risks such as public storage, internet-exposed remote administration ports, publicly accessible databases, disabled encryption, missing logging, and excessive IAM permissions. The tool assigns severity levels and provides practical remediation recommendations.

## 2. Problem statement
Cloud environments are configurable and a small configuration mistake can expose data or services. Reviewing resource settings manually can be error-prone. A lightweight audit tool can help learners understand common cloud security risks and recommended defensive controls.

## 3. Objectives
- Identify common cloud configuration weaknesses from structured JSON input.
- Categorize findings by severity.
- Explain why each finding matters.
- Recommend a defensive remediation.
- Generate a machine-readable audit report.

## 4. Methodology
The user supplies a JSON document containing a `resources` array. JavaScript parses the document and evaluates each resource against a set of local security rules. Matching rules create findings containing a title, severity, affected resource, explanation, and recommendation. The interface displays a summary and detailed results.

## 5. Modules
1. Input module — loads the bundled demo or a user-selected JSON file.
2. Rule engine — evaluates resource properties against security checks.
3. Severity module — classifies findings as Critical, High, Medium, or Low.
4. Dashboard — displays scan counts and findings, with severity filtering.
5. Report module — exports findings as JSON.

## 6. Expected outcome
The sample configuration intentionally contains several weaknesses. A successful demonstration should display findings for public storage access, missing encryption and logging, public SSH exposure, public database access, and wildcard IAM permissions. Safer sample resources should not trigger those corresponding findings.

## 7. Future scope
- Add provider-specific AWS, Azure, and Google Cloud configuration schemas.
- Add automated unit tests and more policy rules.
- Add optional read-only cloud API integrations with least-privilege credentials.
- Add historical scan comparisons and downloadable PDF reports.
- Map checks to recognized security benchmarks after validating each rule.

## 8. Conclusion
CloudGuard demonstrates the basic workflow of a cloud security posture audit: ingest configuration, evaluate security rules, prioritize findings, and recommend remediation. It is intended for learning and demonstration, not production security assurance.
