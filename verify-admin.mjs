import bcrypt from 'bcryptjs';
import pg from 'pg';

const { Client } = pg;

async function verify() {
  const adminUsername = process.env.ADMIN_USERNAME;
  const adminNewPassword = process.env.ADMIN_NEW_PASSWORD;
  const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;
  
  console.log('\n✅ ADMIN CREDENTIALS VERIFICATION:');
  console.log(`Username: ${adminUsername}`);
  console.log(`Password Hash: ${adminPasswordHash.substring(0, 20)}...`);
  
  // Verify bcrypt hash
  const isValid = await bcrypt.compare(adminNewPassword, adminPasswordHash);
  console.log(`Hash Verification: ${isValid ? '✓ PASS' : '✗ FAIL'}`);
  
  if (!isValid) {
    console.error('❌ Password hash does not match the provided password!');
    process.exit(1);
  }
  
  console.log('\n✅ ADMIN LOGIN READY:');
  console.log(`Visit: https://quality-assurance-phi.vercel.app/admin/login`);
  console.log(`Username: ${adminUsername}`);
  console.log(`Password: [Your secure password]`);
}

verify().catch(console.error);
