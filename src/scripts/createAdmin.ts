import dotenv from 'dotenv';
import connectDB from '../config/db';
import User from '../models/User';
import bcrypt from 'bcryptjs';

dotenv.config();

function parseArgs() {
  const args = process.argv.slice(2);
  const out: any = {};
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a.startsWith('--')) {
      const [key, eqVal] = a.slice(2).split('=');
      if (eqVal !== undefined) out[key] = eqVal;
      else if (i + 1 < args.length && !args[i + 1].startsWith('--')) {
        out[key] = args[i + 1];
        i++;
      } else {
        out[key] = true;
      }
    }
  }
  return out;
}

const args = parseArgs();
const ADMIN_EMAIL = args.email || process.env.ADMIN_EMAIL || 'admin@example.com';
const ADMIN_PASSWORD = args.password || process.env.ADMIN_PASSWORD || 'Admin@1234';
const ADMIN_NAME = args.name || process.env.ADMIN_NAME || 'Admin';

const run = async () => {
  try {
    await connectDB();

    let user = await User.findOne({ email: ADMIN_EMAIL });
    if (user) {
      // promote to admin
      user.isAdmin = true;
      if (ADMIN_PASSWORD) {
        const salt = await bcrypt.genSalt(10);
        user.password = await bcrypt.hash(ADMIN_PASSWORD, salt);
      }
      await user.save();
      console.log(`Updated existing user ${ADMIN_EMAIL} -> isAdmin=true`);
    } else {
      const salt = await bcrypt.genSalt(10);
      const hashed = await bcrypt.hash(ADMIN_PASSWORD, salt);
      user = await User.create({ name: ADMIN_NAME, email: ADMIN_EMAIL, password: hashed, isAdmin: true });
      console.log(`Created new admin user ${ADMIN_EMAIL}`);
    }

    process.exit(0);
  } catch (err: any) {
    console.error('Failed to create admin:', err?.message || err);
    process.exit(1);
  }
};

run();
