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

const clientEmail = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
const privateKey = getNormalizedKey();
const spreadsheetId = process.env.GOOGLE_SHEET_ID;

const auth = new google.auth.JWT({
  email: clientEmail,
  key: privateKey,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});
const sheets = google.sheets({ version: 'v4', auth });

async function check() {
  const meta = await sheets.spreadsheets.get({ spreadsheetId });
  console.log('Title of Spreadsheet:', meta.data.properties.title);
  console.log('Spreadsheet ID:', spreadsheetId);
  console.log('--- Tabs & Rows ---');
  for (const s of meta.data.sheets) {
    const title = s.properties.title;
    const res = await sheets.spreadsheets.values.get({ spreadsheetId, range: `${title}!A1:Z20` });
    const rows = res.data.values || [];
    console.log(`Tab [${title}]: ${rows.length} rows`);
    if (rows.length > 1) {
      console.log(`  Headers:`, rows[0].slice(0, 8));
      for (let i = 1; i < Math.min(rows.length, 5); i++) {
        console.log(`  Row ${i + 1}:`, rows[i].slice(0, 6));
      }
    }
  }
}
check().catch(console.error);
