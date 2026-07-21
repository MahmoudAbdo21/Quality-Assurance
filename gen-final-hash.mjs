import bcrypt from "bcryptjs";
const password = process.env.ADMIN_NEW_PASSWORD;
const hash = await bcrypt.hash(password, 12);
console.log(hash);
