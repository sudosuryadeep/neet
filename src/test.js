'use strict';

require('dotenv').config();

const http    = require('http');
const config  = require('./config');

const PORT   = config.server.port;
const APIKEY = config.auth.apiKey;
const BASE   = `http://localhost:${PORT}`;

function request(method, path, body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const bodyStr = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'localhost',
      port: PORT,
      path,
      method,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': APIKEY,
        ...(bodyStr ? { 'Content-Length': Buffer.byteLength(bodyStr) } : {}),
        ...headers,
      },
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', c => data += c);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(data) }); }
        catch(e) { resolve({ status: res.statusCode, body: data }); }
      });
    });

    req.on('error', reject);
    if (bodyStr) req.write(bodyStr);
    req.end();
  });
}

function log(label, result) {
  const ok = result.body?.success;
  console.log(`\n  [${ok ? 'PASS' : 'FAIL'}] ${label}`);
  console.log(`  Status : ${result.status}`);
  if (ok) {
    const d = result.body.data;
    if (d.response)  console.log(`  Output : ${String(d.response).substring(0, 100)}...`);
    if (d.url)       console.log(`  URL    : ${d.url}`);
    if (d.name)      console.log(`  Name   : ${d.name}`);
    if (d.models)    console.log(`  Models : ${d.models.length} available`);
  } else {
    console.log(`  Error  : ${result.body?.error || result.body}`);
  }
}

async function runTests() {
  console.log('\n  ══════════════════════════════════');
  console.log('   AIONIX BACKEND — API TESTS');
  console.log('  ══════════════════════════════════');

  // 1. Health
  const health = await request('GET', '/');
  log('Health Check', health);

  // 2. Models
  const models = await request('GET', '/api/chat/models');
  log('Get AI Models', models);

  // 3. Chat
  const chat = await request('POST', '/api/chat', {
    prompt: 'Say hello in one sentence.',
    model: 1,
  });
  log('AI Chat', chat);

  // 4. Image
  const image = await request('POST', '/api/image', {
    prompt: 'a neon cyberpunk city at night',
  });
  log('Image Generation', image);

  // 5. NumInfo
  const numinfo = await request('POST', '/api/numinfo', {
    number: '9905100619',
  });
  log('Number Lookup', numinfo);

  console.log('\n  ══════════════════════════════════\n');
}

runTests().catch(console.error);