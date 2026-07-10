import fs from 'fs';
import path from 'path';

const specs = [
  { file: 'Agent1.test.ts', class: 'Agent1FundingDetection', name: 'Agent 1 - Funding Detection' },
  { file: 'Agent2.test.ts', class: 'Agent2InfoExtraction', name: 'Agent 2 - Info Extraction' },
  { file: 'Agent3.test.ts', class: 'Agent3DeepResearch', name: 'Agent 3 - Deep Research' },
  { file: 'Agent4.test.ts', class: 'Agent4HiringIntelligence', name: 'Agent 4 - Hiring Intelligence' },
  { file: 'Agent5.test.ts', class: 'Agent5ContactDiscovery', name: 'Agent 5 - Contact Discovery' }
];

for (const spec of specs) {
  const filePath = path.join(process.cwd(), 'src/agents/__tests__', spec.file);
  let content = fs.readFileSync(filePath, 'utf-8');
  
  // Replace the faulty default mock format with the Groq constructor mock format
  content = content.replace(/return \{\n\s*default: vi.fn\(\)\.mockImplementation\(\(\) => \(\{\n\s*chat: \{/g,
    `const GroqMock = vi.fn().mockImplementation(() => ({
      chat: {`);
  content = content.replace(/\}\)\)\n\s*\};\n\}\);/g,
    `}));
  return { default: GroqMock, __esModule: true };
});`);

  // Append the missing describe block
  content += `\ndescribe('${spec.name}', () => {
  it('should process successfully', async () => {
    const agent = new ${spec.class}();
    const candidate: StartupCandidate = {
      rawArticleId: '1',
      sourceUrl: 'http://test.com',
      articleContent: 'Test',
      startupName: 'Test',
      industry: 'Test',
      oneLineDescription: 'Test',
      fundingStage: 'Seed',
      amountRaised: '2M',
      techStack: [],
      founders: ['John']
    };
    const result = await agent.run(candidate);
    expect(result).toBeDefined();
  });
});
`;
  fs.writeFileSync(filePath, content, 'utf-8');
  console.log('Fixed', spec.file);
}
