# MergeShip Smart Workflows

This directory contains GitHub Actions workflows that enable AI-powered automation for your repositories using MergeShip.

## 🚀 Available Workflows

### 1. **Auto Format & Label Issues** (`mergeship-format-issue.yml`)
Automatically formats new issues with proper Markdown and adds appropriate labels.

**Features:**
- ✅ Markdown formatting
- ✅ Auto-labeling (bug, enhancement, documentation, etc.)
- ✅ Difficulty detection (easy, medium, hard)
- ✅ Helpful AI comments with suggestions

**Triggers:** When a new issue is created

---

### 2. **Auto Review PRs** (`mergeship-pr-review.yml`)
AI-powered code review for pull requests.

**Features:**
- ✅ Code quality analysis
- ✅ Best practices checking
- ✅ Security vulnerability detection
- ✅ Automated review comments

**Triggers:** When a PR is opened or updated

---

### 3. **Match Contributors** (`mergeship-match-contributors.yml`)
Automatically finds and suggests suitable contributors for issues.

**Features:**
- ✅ Skill-based matching
- ✅ Experience-level consideration
- ✅ Availability checking
- ✅ Match score calculation

**Triggers:** When an issue is created or labeled

---

### 4. **Investigate Bugs** (`mergeship-investigate-bug.yml`)
AI investigates bug reports and suggests potential fixes.

**Features:**
- ✅ Related file detection
- ✅ Similar issue identification
- ✅ Fix suggestions
- ✅ Root cause analysis

**Triggers:** When the `bug` label is added to an issue

---

## 🔧 Setup

### Prerequisites
1. A MergeShip account at [mergeship.dev](https://mergeship.dev)
2. Repository added to MergeShip platform
3. MergeShip API key

### Installation

1. **Get your API key:**
   - Visit [MergeShip Dashboard](https://mergeship.dev/maintainer/dashboard)
   - Navigate to Settings → API Keys
   - Generate a new API key

2. **Add API key to repository secrets:**
   - Go to your GitHub repository
   - Settings → Secrets and variables → Actions
   - Click "New repository secret"
   - Name: `MERGESHIP_API_KEY`
   - Value: Your API key from step 1

3. **Enable workflows:**
   - The workflows are already in `.github/workflows/`
   - They will automatically run on the specified triggers
   - No additional configuration needed!

---

## 📝 Customization

### Modify Formatting Rules
Edit `mergeship-format-issue.yml` to change formatting behavior:
- Adjust label categories
- Change difficulty threshold
- Modify comment templates

### Adjust Contributor Matching
Edit `mergeship-match-contributors.yml` to fine-tune:
- Minimum match score
- Number of suggestions
- Matching criteria weights

### Customize Bug Investigation
Edit `mergeship-investigate-bug.yml` to control:
- Analysis depth
- File search patterns
- Suggestion types

---

## 🔄 How It Works

```mermaid
graph LR
    A[GitHub Event] --> B[Workflow Triggered]
    B --> C[Send to MergeShip API]
    C --> D[AI Processing]
    D --> E[Return Results]
    E --> F[Update Issue/PR]
```

1. GitHub event occurs (new issue, PR, label added, etc.)
2. Workflow is triggered
3. Workflow calls MergeShip API with event data
4. MergeShip AI processes the request
5. Results are returned
6. Workflow updates the issue/PR with results

---

## 💡 Examples

### Example: Issue Created
```
User creates issue → 
Format workflow runs → 
Issue formatted + labeled + AI comment added
```

### Example: Bug Labeled
```
Bug label added → 
Investigation workflow runs → 
AI posts investigation report with fix suggestions
```

---

## 🛠️ API Endpoints

These workflows use the following MergeShip API endpoints:

- `POST /api/workflows/format-issue` - Format and label issues
- `POST /api/workflows/review-pr` - Review pull requests
- `POST /api/workflows/match-contributors` - Match contributors
- `POST /api/workflows/investigate-bug` - Investigate bugs

All endpoints require authentication via Bearer token (your API key).

---

## 📊 Benefits

- ⏱️ **Save Time**: Automate repetitive tasks
- 🎯 **Better Quality**: Consistent formatting and labeling
- 🤝 **Find Contributors**: Match issues with skilled developers
- 🐛 **Faster Debugging**: AI-assisted bug investigation
- 📈 **Scale Efficiently**: Handle more issues without more work

---

## 🔐 Security

- All API calls use HTTPS encryption
- API keys are stored securely in GitHub Secrets
- No sensitive data is logged
- Works with both public and private repositories

---

## 🆘 Support

Need help?
- 📧 Email: support@mergeship.dev
- 💬 Discord: [Join our community](https://discord.gg/mergeship)
- 📖 Docs: [docs.mergeship.dev](https://docs.mergeship.dev)
- 🐛 Issues: [GitHub Issues](https://github.com/mergeship/mergeship/issues)

---

## 📄 License

These workflows are part of MergeShip platform.
MIT License - Free to use and modify.

---

**Happy Automating! 🚀**
