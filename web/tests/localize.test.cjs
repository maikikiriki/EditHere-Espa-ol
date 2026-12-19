'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const path = require('node:path');
const localize = require('../localize.cjs');

test('Spanish builds preserve serialized labels and project defaults', () => {
  for (const name of ['feedback.js', 'layout.js']) {
    const source = fs.readFileSync(path.join(__dirname, '../src', name), 'utf8');
    const result = localize.messagesOnly(source);
    const data = /(?:label: |project.name \|\| |\.label \|\| )'[^']+'/gu;
    assert.deepEqual(result.match(data), source.match(data));
  }
  assert.equal(localize('示例仪表盘.png'), '示例仪表盘.png');
});

test('Spanish builds preserve markup identifiers and command attributes', () => {
  const html = fs.readFileSync(path.join(__dirname, '../src/shell.html'), 'utf8');
  const ids = /(?:id|class|data-[\w-]+|name|href|value)="[^"]*"/gu;
  assert.deepEqual(localize(html).match(ids), html.match(ids));
  assert.equal(Object.keys(require('../src/es_ES.json')).length, 681);
  assert.throws(() => localize('未知测试字符串'), /Invalid Spanish translation/);
});

test('the MCP message sent to the agent stays byte-identical', () => {
  const file = fs.readFileSync(path.join(__dirname, '../src/mcp-app.js'), 'utf8');
  const message = file.match(/function messageText\(\) \{[^]*?\n\}/u)[0];
  assert.ok(localize(file).includes(message));
});
