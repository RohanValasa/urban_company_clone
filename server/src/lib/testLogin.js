// Development only: the logins of the seeded test accounts (npm run seed), so
// whoever is testing can sign in as the professional a booking went to, or as
// that booking's customer. Real accounts never have a test password, and a
// production server never shows one.
const SHOW = process.env.NODE_ENV !== "production" && process.env.SHOW_TEST_LOGINS !== "false";
const TEST_EMAIL = /@(mailbox|inbox|postbox|letters)\.test$/;

/** { email, password } for a seeded test account, else null. The user must be loaded with +testPassword. */
const testLoginOf = (user) =>
  SHOW && user?.testPassword && TEST_EMAIL.test(user.email || "") ? { email: user.email, password: user.testPassword } : null;

module.exports = { testLoginOf, TEST_EMAIL };
