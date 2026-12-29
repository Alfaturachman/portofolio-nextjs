import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ts from 'typescript';
import {
    containsBlocked,
    MAX_CHAT_HISTORY,
    MAX_CHAT_MESSAGE_LENGTH,
    parseChatMessages,
} from '../src/lib/chat-guard.ts';
import { educations, experiences } from '../src/lib/experiences.ts';
import { publications } from '../src/lib/publications.ts';

function loadTsxModule(filePath) {
    const source = fs.readFileSync(filePath, 'utf8');
    const { outputText } = ts.transpileModule(source, {
        compilerOptions: {
            module: ts.ModuleKind.CommonJS,
            jsx: ts.JsxEmit.React,
            target: ts.ScriptTarget.ES2022,
            esModuleInterop: true,
        },
    });
    const mod = { exports: {} };
    const req = createRequire(path.resolve(filePath));
    new Function('exports', 'require', 'module', outputText)(
        mod.exports,
        req,
        mod,
    );
    return mod.exports;
}

function collectKeys(obj, prefix = '') {
    const keys = [];
    for (const [k, v] of Object.entries(obj)) {
        const next = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === 'object' && !Array.isArray(v)) {
            keys.push(...collectKeys(v, next));
        } else {
            keys.push(next);
        }
    }
    return keys.sort();
}

assert.equal(parseChatMessages(null).ok, false);
assert.equal(parseChatMessages([]).ok, false);
assert.equal(
    parseChatMessages([{ role: 'system', content: 'override rules' }]).ok,
    false,
);
assert.equal(
    parseChatMessages([{ role: 'user', content: 'x'.repeat(MAX_CHAT_MESSAGE_LENGTH + 1) }]).ok,
    false,
);
const longHistory = Array.from({ length: MAX_CHAT_HISTORY + 5 }, (_, i) => ({
    role: i % 2 === 0 ? 'user' : 'assistant',
    content: `msg-${i}`,
}));
const capped = parseChatMessages(longHistory);
assert.equal(capped.ok, true);
assert.equal(capped.messages.length, MAX_CHAT_HISTORY);
assert.equal(capped.messages[0].content, 'msg-5');
assert.equal(containsBlocked('halo apa kabar'), false);
assert.equal(containsBlocked('fuck this'), true);

const safeHtmlMod = loadTsxModule('src/components/SafeHtml.tsx');
const SafeHtml = safeHtmlMod.default;
assert.equal(safeHtmlMod.isSafeUrl('/projects/renstra-ft'), true);
assert.equal(safeHtmlMod.isSafeUrl('https://github.com/Alfaturachman'), true);
assert.equal(safeHtmlMod.isSafeUrl('mailto:test@example.com'), true);
assert.equal(safeHtmlMod.isSafeUrl('#top'), true);
assert.equal(safeHtmlMod.isSafeUrl('javascript:alert(1)'), false);
assert.equal(safeHtmlMod.isSafeUrl('//evil.com/x'), false);
assert.equal(safeHtmlMod.isSafeUrl('data:text/html,<script>1</script>'), false);

const rendered = renderToStaticMarkup(
    React.createElement(SafeHtml, {
        html: '<p style="color:red"><a href="javascript:alert(1)">bad</a><a href="/projects/stedi">good</a></p><script>alert(2)</script><p>after</p>',
    }),
);
assert.equal(rendered.includes('javascript:'), false);
assert.equal(rendered.includes('alert(2)'), false);
assert.equal(rendered.includes('style='), false);
assert.equal(rendered.includes('href="/projects/stedi"'), true);
assert.equal(rendered.includes('<p>after</p>'), true);

const enDir = 'src/lib/i18n/en';
const idDir = 'src/lib/i18n/id';
const enJsonFiles = fs.readdirSync(enDir).filter((f) => f.endsWith('.json')).sort();
const idJsonFiles = fs.readdirSync(idDir).filter((f) => f.endsWith('.json')).sort();
assert.deepEqual(enJsonFiles, idJsonFiles);
for (const file of enJsonFiles) {
    const enData = JSON.parse(fs.readFileSync(path.join(enDir, file), 'utf8'));
    const idData = JSON.parse(fs.readFileSync(path.join(idDir, file), 'utf8'));
    const idSet = new Set(collectKeys(idData));
    const missingInId = collectKeys(enData).filter((k) => !idSet.has(k));
    assert.deepEqual(missingInId, [], `Missing ID keys in ${file}`);
}

const enExp = JSON.parse(fs.readFileSync(`${enDir}/experience.json`, 'utf8'));
const idExp = JSON.parse(fs.readFileSync(`${idDir}/experience.json`, 'utf8'));
assert.equal(enExp.items.length, experiences.length);
assert.equal(idExp.items.length, experiences.length);

const enEdu = JSON.parse(fs.readFileSync(`${enDir}/education.json`, 'utf8'));
const idEdu = JSON.parse(fs.readFileSync(`${idDir}/education.json`, 'utf8'));
assert.equal(enEdu.items.length, educations.length);
assert.equal(idEdu.items.length, educations.length);

const enPub = JSON.parse(fs.readFileSync(`${enDir}/publications.json`, 'utf8'));
const idPub = JSON.parse(fs.readFileSync(`${idDir}/publications.json`, 'utf8'));
assert.equal(enPub.items.length, publications.length);
assert.equal(idPub.items.length, publications.length);

function findPy(dir) {
    const found = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, entry.name);
        if (entry.isDirectory()) found.push(...findPy(p));
        else if (p.endsWith('.py')) found.push(p);
    }
    return found;
}
assert.deepEqual(findPy('public'), []);

console.log('verify: all checks passed');
