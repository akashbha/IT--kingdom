import { google } from 'googleapis';
import dotenv from 'dotenv';
dotenv.config();

function getNormalizedKey() {
  const k = process.env.GOOGLE_PRIVATE_KEY || '';
  let cleaned = k.trim();
  if ((cleaned.startsWith('"') && cleaned.endsWith('"')) || (cleaned.startsWith("'") && cleaned.endsWith("'"))) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  return cleaned.replace(/\\n/g, '\n');
}

const auth = new google.auth.JWT({
  email: process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL,
  key: getNormalizedKey(),
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});
const sheets = google.sheets({ version: 'v4', auth });
const spreadsheetId = process.env.GOOGLE_SHEET_ID;

async function run() {
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  console.log('--- ACTUAL GOOGLE SHEET HEADERS IN SPREADSHEET ---');
  for (const s of meta.data.sheets) {
    const title = s.properties.title;
    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${title}!1:1` });
    console.log(`${title}:`, JSON.stringify(res.data.values ? res.data.values[0] : []));
  }
}
run().catch(console.error);
