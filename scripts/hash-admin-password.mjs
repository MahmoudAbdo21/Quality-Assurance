import bcrypt from "bcryptjs";

const password = process.argv.slice(2).join(" ");
if (!password || password.length < 12) {
  console.error("Provide a strong password of at least 12 characters.");
  process.exit(1);
}

const hash = await bcrypt.hash(password, 12);
console.log(hash);
console.error("Store this hash in ADMIN_PASSWORD_HASH. Do not store the plaintext password.");
