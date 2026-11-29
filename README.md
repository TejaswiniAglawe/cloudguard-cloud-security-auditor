# CloudGuard — Cloud Security Misconfiguration Auditor

CloudGuard is a small, interactive **Cloud Security Posture Management (CSPM) educational project**. It scans a cloud-resource configuration JSON file and highlights common security misconfigurations with severity levels and remediation guidance.

## Live practical demo

1. Open `index.html` in a modern browser.
2. Click **Run sample security audit**.
3. Review the findings, filter by severity, and export a JSON report.
4. Click **Upload JSON config** to scan your own configuration file.

No installation, API key, cloud account, or backend is required. The browser processes the selected JSON locally.

## Security checks

| Check | Example risk | Severity |
|---|---|---|
| Public storage bucket | `public_access: true` | Critical |
| Public SSH / RDP | Port 22 or 3389 from `0.0.0.0/0` | Critical |
| Public database | `publicly_accessible: true` | Critical |
| Storage encryption disabled | `encryption_enabled: false` | High |
| Wildcard IAM permissions | `actions: ["*"]` or `resources: ["*"]` | High |
| Logging disabled | `logging_enabled: false` | Medium |

## JSON input format

The scanner expects a top-level `resources` array. See [`sample-data/demo-cloud-config.json`](sample-data/demo-cloud-config.json) for a complete example.

Example:
```json
{
  "provider": "Demo Cloud",
  "resources": [
    {
      "id": "example-bucket",
      "type": "storage_bucket",
      "public_access": true,
      "encryption_enabled": false,
      "logging_enabled": false
    },
    {
      "id": "admin-firewall",
      "type": "security_group",
      "ingress": [
        { "port": 22, "source": "0.0.0.0/0" }
      ]
    }
  ]
}
```

Supported resource types: `storage_bucket` (also `s3_bucket` or `bucket`), `security_group` (also `firewall` or `network_rule`), `database` (also `rds_instance`), and `iam_policy` (also `iam_role`).

## Publish on GitHub

1. Create a new public repository named `cloudguard-cloud-security-auditor`.
2. Extract this ZIP file.
3. Upload the **contents** of this folder to the repository root (so `index.html` is at the root).
4. Commit the files.
5. Open **Settings → Pages**.
6. Under **Build and deployment**, select **Deploy from a branch**.
7. Select branch `main`, folder `/ (root)`, then Save.
8. Wait for GitHub Pages to publish. Your site URL will look like `https://YOUR-USERNAME.github.io/cloudguard-cloud-security-auditor/`.

## Suggested practical demonstration (2–3 minutes)

1. Introduce CloudGuard as a browser-based cloud configuration auditor.
2. Run the sample audit and point out critical findings: public storage, open SSH, and public database access.
3. Explain one remediation: restrict SSH to a trusted VPN/IP instead of `0.0.0.0/0`.
4. Upload the sample JSON and show that the scanner accepts custom input.
5. Filter by severity and export the report.
6. Show the source code in `app.js` and explain how each rule checks resource properties.

## Project structure

```text
cloudguard-cloud-security-auditor/
├── index.html
├── style.css
├── app.js
├── sample-data/
│   └── demo-cloud-config.json
├── docs/
│   └── PROJECT-REPORT.md
├── LICENSE
└── README.md
```

## Important scope and limitations

- This is a **configuration-file auditor demo**, not a live AWS/Azure/GCP account scanner.
- It does not connect to cloud APIs, create resources, or change cloud settings.
- The rules are simplified educational checks. A production scanner needs provider-specific schemas, identity controls, tests, secure data handling, and regular rule updates.
- Do not upload real secrets, credentials, private keys, or sensitive production configuration files.

## Technologies

HTML5 · CSS3 · Vanilla JavaScript · JSON · GitHub Pages
