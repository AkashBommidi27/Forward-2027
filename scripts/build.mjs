import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
const dest = fileURLToPath(new URL('../dist/', import.meta.url));
await mkdir(dest, { recursive: true });
const assets = ['index.html', 'app.css', 'enhancements.css', 'design-system.css', 'editorial.css','blueprint.css','dm-sans-regular.ttf','dm-sans-bold.ttf','DM-Sans-OFL.txt','editorial.js', 'app.js', 'companion.js', 'cloud.js', 'media.js', 'daily-questions.js', 'daily-sparks.js', 'learning.js', 'sw.js', 'manifest.webmanifest', 'icon.svg', 'icon-192.png', 'icon-512.png'];
for(const file of assets) await copyFile(new URL(`../${file}`, import.meta.url), join(dest, file));
const url = process.env.SUPABASE_URL?.trim() ?? '';
const key = process.env.SUPABASE_PUBLISHABLE_KEY?.trim() ?? '';
// Only public client credentials go into the generated file.
if(url && !/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(url)) throw new Error('SUPABASE_URL is not a valid Supabase project URL');
if(key && !/^[\w.-]{10,}$/.test(key)) throw new Error('Invalid Supabase publishable key format');
if(Boolean(url) !== Boolean(key)) throw new Error('Provide both SUPABASE_URL and SUPABASE_PUBLISHABLE_KEY');
const config = `/* Public client configuration. Never expose secret or service_role keys. */\nwindow.FORWARD_CLOUD_CONFIG = Object.freeze(${JSON.stringify({supabaseUrl:url,supabasePublishableKey:key})});\n`;
await writeFile(join(dest, 'cloud-config.js'), config, 'utf8');
await writeFile(join(dest, '.nojekyll'), '', 'utf8');
console.log(`Built ${assets.length+2} web assets. Cloud ${url?'enabled':'not configured (local-only)'}.`);
