
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const { execFileSync } = require('node:child_process');

const root = path.resolve(__dirname, '..');
const workflowsDir = path.join(root, 'workflows');
const outputDir = path.join(root, 'screenshots');

const workflows = [
  {
    file: 'recipe-assistant.json',
    output: 'main-workflow.svg',
  },
  {
    file: 'error-handler.json',
    output: 'error-handler.svg',
  },
];

function escapeLabel(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '#quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\n/g, '<br/>');
}

function getEdgeLabel(sourceNode, outputIndex) {
  if (sourceNode.type.includes('.switch')) {
    return ['Text', 'Photo', 'Voice'][outputIndex] ?? `Output ${outputIndex + 1}`;
  }

  if (sourceNode.type.includes('.if')) {
    return outputIndex === 0 ? 'Yes' : 'No';
  }

  return '';
}

function generateMermaid(workflow) {
  const nodes = workflow.nodes;
  const connections = workflow.connections;

  const nodeIds = new Map(
    nodes.map((node, index) => [node.name, `node${index}`])
  );

  const lines = ['flowchart TD'];

  // Add workflow nodes
  for (const node of nodes) {
    const id = nodeIds.get(node.name);
    const label = escapeLabel(node.name);

    lines.push(`  ${id}["${label}"]`);
  }

  // Add connections between nodes
  for (const [sourceName, connectionTypes] of Object.entries(connections)) {
    const sourceNode = nodes.find(node => node.name === sourceName);
    if (!sourceNode) continue;

    const outputs = connectionTypes.main ?? [];

    outputs.forEach((connections, outputIndex) => {
      for (const connection of connections ?? []) {
        const targetId = nodeIds.get(connection.node);
        if (!targetId) continue;

        const sourceId = nodeIds.get(sourceName);
        const edgeLabel = getEdgeLabel(sourceNode, outputIndex);

        if (edgeLabel) {
          lines.push(`  ${sourceId} -->|${edgeLabel}| ${targetId}`);
        } else {
          lines.push(`  ${sourceId} --> ${targetId}`);
        }
      }
    });
  }

  return lines.join('\n');
}

function generateDiagram(workflowConfig) {
  const inputPath = path.join(workflowsDir, workflowConfig.file);
  const outputPath = path.join(outputDir, workflowConfig.output);

  if (!fs.existsSync(inputPath)) {
    throw new Error(`Workflow file not found: ${inputPath}`);
  }

  const workflow = JSON.parse(fs.readFileSync(inputPath, 'utf8'));
  const mermaid = generateMermaid(workflow);

  const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'n8n-diagram-'));
  const tempInput = path.join(tempDir, 'workflow.mmd');

  try {
    fs.writeFileSync(tempInput, mermaid, 'utf8');

    execFileSync(
      'npx',
      [
        'mmdc',
        '-i', tempInput,
        '-o', outputPath,
        '-b', 'transparent',
        '-t', 'neutral',
      ],
      { stdio: 'inherit', cwd: root }
    );

    console.log(`Generated: ${outputPath}`);
  } finally {
    fs.rmSync(tempDir, { recursive: true, force: true });
  }
}

fs.mkdirSync(outputDir, { recursive: true });

for (const workflow of workflows) {
  generateDiagram(workflow);
}

console.log('All workflow diagrams generated successfully.');
