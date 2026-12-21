/* Build the four phone demo files from dist/index.html.
   Usage: node scripts/make-phone-files.mjs [output-dir]
   Guest file starts signed out; the others pre-restore a seeded account so the
   relevant navigation can be shown without typing credentials on a phone. */
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const outDir = path.resolve(process.argv[2] || '/storage/emulated/0');
const build = fs.readFileSync(path.join(root, 'dist/index.html'), 'utf8');
const marker = '<script type="module" crossorigin>';

const files = [
  {
    name: 'AgriCloud-Chronicle-Infrastructure.html',
    note: 'guest marketplace with tool passports, assistant, offline pack and the owner infrastructure console'
  },
  {
    name: 'AgriCloud-Buyer-Infrastructure.html',
    note: 'signed-in farmer showing the buyer offline page and the marketplace-vs-tool offline distinction',
    role: 'buyer',
    route: '/offline',
    accountId: 'acc-farmer-jordan',
    sessionId: 'ses-demo-farmer'
  },
  {
    name: 'AgriCloud-Seller-Infrastructure.html',
    note: 'signed-in provider with growth plans and the data behind infrastructure checks',
    role: 'seller',
    route: '/seller/growth',
    accountId: 'acc-provider-agrosense',
    sessionId: 'ses-demo-provider'
  },
  {
    name: 'AgriCloud-Owner-Infrastructure.html',
    note: 'signed-in owner opening Infrastructure & quality: schema, API, security, backups, monitoring and self-checks',
    role: 'admin',
    route: '/owner/infrastructure',
    accountId: 'acc-owner-chronicle',
    sessionId: 'ses-demo-owner'
  }
];

function inject(file) {
  if (!file.role) return build;
  const script = `<script>
  /* Phone demo shortcut: ${file.note}. */
  try {
    localStorage.setItem('chronicle-role', JSON.stringify('${file.role}'));
    if ('${file.route || ''}') window.location.hash = '#${file.route || ''}';
    localStorage.setItem('chronicle-session', JSON.stringify({
      id: '${file.sessionId}',
      accountId: '${file.accountId}',
      token: 'demo-phone-file',
      createdAt: Date.now(),
      lastActiveAt: Date.now(),
      expiresAt: Date.now() + 30 * 24 * 60 * 60 * 1000
    }));
  } catch (error) {}
</script>
`;
  return build.replace(marker, script + marker);
}

fs.mkdirSync(outDir, { recursive: true });
for (const file of files) {
  const target = path.join(outDir, file.name);
  fs.writeFileSync(target, inject(file));
  console.log('wrote ' + target);
}
