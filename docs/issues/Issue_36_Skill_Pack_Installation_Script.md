## Issue #36: Skill Pack Installation Script

**Title:** [Skill Pack] Create one-click installation

**Labels:** `MUS`, `skill-pack`, `FR-200`

---

### User Story
As a dev, I want to install via a single command, so setup is fast.

### Installation Command
```bash
npx youtube-content-engine install
```

### Implementation

```javascript
// bin/install.js
const fs = require('fs');
const path = require('path');
const os = require('os');

const SKILLS_DIR = path.join(os.homedir(), '.gemini', 'antigravity', 'skills');
const PACKAGE_NAME = 'youtube-content-engine';

async function install() {
  const targetDir = path.join(SKILLS_DIR, PACKAGE_NAME);
  
  // Copy skill files
  fs.cpSync(path.join(__dirname, '../skills'), targetDir, { recursive: true });
  
  console.log(`✅ Installed to ${targetDir}`);
  console.log('📖 Run /youtube-pipeline to start');
}
```

### package.json bin entry
```json
{
  "bin": {
    "youtube-content-engine": "./bin/install.js"
  }
}
```

### Acceptance Criteria
- [ ] `npx` command works
- [ ] Files copied to `~/.gemini/antigravity/skills/`
- [ ] Works on Windows and Mac
- [ ] Success message displayed
