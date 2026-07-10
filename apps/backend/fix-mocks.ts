import fs from 'fs';
import path from 'path';

const testsDir = path.join(process.cwd(), 'src/agents/__tests__');
const files = fs.readdirSync(testsDir).filter(f => f.endsWith('.test.ts'));

for (const file of files) {
  const filePath = path.join(testsDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');

  // Replace @google/genai mock with groq-sdk mock
  const groqMockTemplate = `vi.mock('groq-sdk', () => {
  const GroqMock = vi.fn().mockImplementation(() => ({
    chat: {
      completions: {
        create: vi.fn().mockResolvedValue({
          choices: [{
            message: {
              content: JSON.stringify(REPLACE_JSON)
            }
          }]
        })
      }
    }
  }));
  return { default: GroqMock, __esModule: true };
});`;

  // Extract the JSON object from the existing GoogleGenAI mock
  const jsonMatch = content.match(/text:\s*JSON\.stringify\(([\s\S]*?)\)\n\s*\}\)/);
  if (jsonMatch && jsonMatch[1]) {
    const jsonObj = jsonMatch[1].trim();
    const newMock = groqMockTemplate.replace('REPLACE_JSON', jsonObj);
    
    // Replace the old mock
    content = content.replace(/vi\.mock\('@google\/genai'[\s\S]*?\}\);\n\}\);\n/, newMock + '\n');
    content = content.replace(/vi\.mock\('@google\/genai'[\s\S]*?\}\);\n/g, newMock + '\n');
    
    fs.writeFileSync(filePath, content, 'utf-8');
    console.log(`Updated ${file}`);
  } else {
    console.log(`Could not find JSON in ${file}`);
  }
}
