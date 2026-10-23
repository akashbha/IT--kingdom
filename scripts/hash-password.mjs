#!/usr/bin/env node
import bcrypt from 'bcryptjs';
import readline from 'readline';

async function main() {
  let password = process.argv[2];

  if (!password) {
    const rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    password = await new Promise((resolve) => {
      rl.question('Enter admin password to hash: ', (answer) => {
        rl.close();
        resolve(answer.trim());
      });
    });
  }

  if (!password || password.length < 8) {
    console.error('❌ Error: Password must be at least 8 characters long.');
    process.exit(1);
  }

  const saltRounds = 12;
  const hash = await bcrypt.hash(password, saltRounds);

  console.log('\n=======================================================');
  console.log('🔐 IT Kingdom Admin Password Bcrypt Hash Generated:');
  console.log('=======================================================');
  console.log(hash);
  console.log('=======================================================');
  console.log('\nAdd this to your .env file:');
  console.log(`ADMIN_PASSWORD_HASH="${hash}"\n`);
}

main().catch((err) => {
  console.error('Hashing error:', err);
  process.exit(1);
});
