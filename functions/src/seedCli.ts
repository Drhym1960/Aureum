import { seedAdvisorAccount } from './seed';

async function main() {
  const email = process.env.ADVISOR_EMAIL ?? 'advisor@aureum.app';
  const password = process.env.ADVISOR_PASSWORD ?? 'Owner123!';
  const displayName = process.env.ADVISOR_NAME ?? 'Aureum Advisor';
  const result = await seedAdvisorAccount({ email, password, displayName });
  console.log('Advisor seeded', result);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
