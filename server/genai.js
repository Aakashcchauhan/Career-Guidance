// Minimal server for calling Google's Generative API
// Supports either an API key (`GEMINI_API_KEY`) or a service-account (via
// `GOOGLE_APPLICATION_CREDENTIALS` or ADC) to obtain an OAuth2 access token.
import dotenv from 'dotenv';
dotenv.config();
import express from 'express';
import fs from 'fs';
import os from 'os';
import path from 'path';
const app = express();
app.use(express.json());

const MODEL = process.env.MODEL || 'gemini-3.1-flash-lite-preview';
const API_KEY = process.env.GEMINI_API_KEY;

// Ensure fetch is available (Node 18+ has global fetch). Fall back to node-fetch.
const fetch = globalThis.fetch || (await import('node-fetch')).default;

async function getAccessToken() {
  // If a service-account JSON is provided directly in env, write it to a temp file
  if (process.env.SERVICE_ACCOUNT_JSON) {
    try {
      const tmpDir = os.tmpdir();
      const tmpPath = path.join(tmpDir, `service-account-${Date.now()}.json`);
      await fs.promises.writeFile(tmpPath, process.env.SERVICE_ACCOUNT_JSON, { encoding: 'utf8', mode: 0o600 });
      process.env.GOOGLE_APPLICATION_CREDENTIALS = tmpPath;
      console.log('Wrote service account JSON to', tmpPath);
    } catch (e) {
      console.error('Failed to write SERVICE_ACCOUNT_JSON to temp file:', e.message || e);
    }
  }
  try {
    const { GoogleAuth } = await import('google-auth-library');
    const auth = new GoogleAuth({ scopes: 'https://www.googleapis.com/auth/cloud-platform' });
    const client = await auth.getClient();
    const res = await client.getAccessToken();
    return res.token || res;
  } catch (e) {
    console.error('Failed to obtain access token via service account:', e.message || e);
    return null;
  }
}

app.post('/api/generate', async (req, res) => {
  const prompt = req.body.prompt || '';
  try {
    let url = `https://generativelanguage.googleapis.com/v1beta2/models/${MODEL}:generateText`;
    const headers = { 'Content-Type': 'application/json' };

    if (API_KEY) {
      // Use API key query parameter
      url += `?key=${API_KEY}`;
    } else {
      // Try to obtain an OAuth access token via service account / ADC
      const token = await getAccessToken();
      if (!token) return res.status(500).json({ error: 'Missing credentials: set GEMINI_API_KEY or configure service account credentials' });
      headers.Authorization = `Bearer ${token}`;
    }

    const payload = { prompt: { text: prompt }, temperature: 0.2, maxOutputTokens: 512 };
    const resp = await fetch(url, { method: 'POST', headers, body: JSON.stringify(payload) });
    const contentType = resp.headers.get('content-type') || '';
    let data;
    try {
      if (contentType.includes('application/json')) data = await resp.json();
      else data = await resp.text();
    } catch (e) {
      data = await resp.text().catch(() => String(e));
    }

    if (!resp.ok) {
      console.error('Generative API returned error', { status: resp.status, body: data });
      // Provide actionable guidance for auth errors
      if (resp.status === 401 || resp.status === 403) {
        return res.status(resp.status).json({
          error: 'Authentication failed when calling Generative API. Ensure GEMINI_API_KEY is valid and Generative API is enabled, or configure a service account via GOOGLE_APPLICATION_CREDENTIALS/SERVICE_ACCOUNT_JSON.',
          details: data,
        });
      }
      return res.status(resp.status).json({ error: data });
    }

    return res.json(data);
  } catch (err) {
    console.error('GenAI request error:', err);
    return res.status(500).json({ error: err.message || String(err) });
  }
});

const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`GenAI server listening on ${port}`));
