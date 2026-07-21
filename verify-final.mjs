import bcrypt from 'bcryptjs';

const adminUsername = process.env.ADMIN_USERNAME;
const adminNewPassword = process.env.ADMIN_NEW_PASSWORD;
const adminPasswordHash = process.env.ADMIN_PASSWORD_HASH;

(async () => {
  const isValid = await bcrypt.compare(adminNewPassword, adminPasswordHash);
  console.log('\n✅ FINAL ADMIN VERIFICATION:');
  console.log(`Username: ${adminUsername}`);
  console.log(`Hash Match: ${isValid ? '✓ VERIFIED' : '✗ FAILED'}`);
  if (isValid) {
    console.log('\n🎯 ADMIN LOGIN IS NOW WORKING');
  } else {
    console.error('\n❌ HASH VERIFICATION FAILED');
    process.exit(1);
  }
})();
