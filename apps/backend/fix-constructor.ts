import fs from 'fs';
import path from 'path';

const testsDir = path.join(process.cwd(), 'src/agents/__tests__');
const files = fs.readdirSync(testsDir).filter(f => f.endsWith('.test.ts'));

for (const file of files) {
  const filePath = path.join(testsDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');

  // Replace mockImplementation with class
  content = content.replace(/const GroqMock = vi\.fn\(\)\.mockImplementation\(\(\) => \(\{\n\s*chat: \{/g,
    `const GroqMock = class {
    chat = {`);
  content = content.replace(/\}\n\s*\}\n\s*\}\)\);/g,
    `}
    }
  };`);
  
  // also fix Agent7 since it might have a slightly different mock if we manually replaced it
  if (file === 'Agent7.test.ts') {
    content = content.replace(/default: vi\.fn\(\)\.mockImplementation\(\(\) => \(\{\n\s*chat: \{/g,
      `default: class { chat = {`);
    content = content.replace(/\}\n\s*\}\n\s*\}\)\)/g,
      `} } }`);
  }

  fs.writeFileSync(filePath, content, 'utf-8');
}
console.log('Fixed constructors');
