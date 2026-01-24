const fs = require('fs');
const path = require('path');

const SOURCE_FILE = path.join(__dirname, '../docs/issues/ALL_ISSUES.md');
const TARGET_DIR = path.join(__dirname, '../docs/issues');

if (!fs.existsSync(SOURCE_FILE)) {
    console.error(`Source file not found: ${SOURCE_FILE}`);
    process.exit(1);
}

const content = fs.readFileSync(SOURCE_FILE, 'utf-8');
const lines = content.split(/\r?\n/);

let currentIssue = null;

function sanitizeFilename(number, title) {
    const cleanTitle = title.replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '_');
    return `Issue_${number}_${cleanTitle}.md`;
}

console.log('Parsing issues...');

for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const issueMatch = line.match(/^## Issue #(\d+): (.+)$/);

    if (issueMatch) {
        // If we were already parsing an issue, save it (safety catch, though --- should handle it)
        if (currentIssue) {
            saveIssue(currentIssue);
        }

        currentIssue = {
            number: issueMatch[1],
            title: issueMatch[2].trim(),
            content: [line] // Include the header in the file
        };
        continue;
    }

    if (currentIssue) {
        if (line.trim() === '---') {
            // End of issue
            saveIssue(currentIssue);
            currentIssue = null;
        } else {
            currentIssue.content.push(line);
        }
    }
}

// Save any remaining issue (though strictly they end with ---)
if (currentIssue) {
    saveIssue(currentIssue);
}

function saveIssue(issue) {
    const filename = sanitizeFilename(issue.number, issue.title);
    const filePath = path.join(TARGET_DIR, filename);
    
    // Clean up content: remove leading/trailing blank lines
    let contentStr = issue.content.join('\n').trim();
    contentStr += '\n'; // Add final newline

    fs.writeFileSync(filePath, contentStr);
    console.log(`Created: ${filename}`);
}

console.log('Done.');
