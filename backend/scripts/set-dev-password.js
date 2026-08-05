import "dotenv/config";
import bcrypt from "bcrypt";

import {
  query,
  closeDatabaseConnection,
} from "../src/config/database.js";

const email = process.env.DEV_ADMIN_EMAIL;
const password = process.env.DEV_ADMIN_PASSWORD;

if (!email) {
  console.error(
    "DEV_ADMIN_EMAIL is not configured in .env"
  );
  process.exit(1);
}

if (!password) {
  console.error(
    "DEV_ADMIN_PASSWORD is not configured in .env"
  );
  process.exit(1);
}

if (password.length < 8) {
  console.error(
    "DEV_ADMIN_PASSWORD must contain at least 8 characters"
  );
  process.exit(1);
}

try {
  const saltRounds = Number(
    process.env.BCRYPT_SALT_ROUNDS || 12
  );

  console.log(
    `Configuring development password for ${email}...`
  );

  const passwordHash = await bcrypt.hash(
    password,
    saltRounds
  );

  const result = await query(
    `
      UPDATE users
      SET
        password_hash = $1,
        password_changed_at = NOW(),
        failed_login_attempts = 0,
        locked_until = NULL
      WHERE email = $2
        AND deleted_at IS NULL
      RETURNING
        id,
        email,
        first_name,
        last_name,
        status
    `,
    [passwordHash, email]
  );

  if (result.rowCount === 0) {
    throw new Error(
      `Development user not found: ${email}`
    );
  }

  console.log(
    "Development password configured successfully."
  );

  console.log({
    email: result.rows[0].email,
    status: result.rows[0].status,
  });
} catch (error) {
  console.error(
    "Unable to configure development password:",
    error.message
  );

  process.exitCode = 1;
} finally {
  await closeDatabaseConnection();
}
