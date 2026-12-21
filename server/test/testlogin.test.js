// Test accounts from `npm run seed` show their login on development servers,
// so a tester can sign in as the other side of a booking; real accounts never do.
const { test } = require("node:test");
const assert = require("node:assert/strict");
const { useApi, istSlot, cart, home, MADHAPUR } = require("./helpers");
const { User } = require("../src/models/User");

const api = useApi();
const KONDAPUR = { lat: 17.4609, lng: 78.3568 };

test("seeded test professionals show their login; real and new professionals don't, and new ones are marked", async (t) => {
  if (api.skip) return t.skip(api.skip);
  const seeded = await api.provider("rohan.sharma@inbox.test", { at: KONDAPUR });
  await User.updateOne({ email: "rohan.sharma@inbox.test" }, { testPassword: "Provider@042", "provider.ratingCount": 120 });
  await api.provider("real@pro.test", { at: MADHAPUR }); // signed up for real: no test password, no reviews yet
  // Even a stray test password on a real domain is never shown.
  await api.provider("odd@gmail.test", { at: MADHAPUR });
  await User.updateOne({ email: "odd@gmail.test" }, { testPassword: "x" });

  // Home-page cards ask by their broad category.
  const res = await fetch(`${api.base}/pros/top?category=Cleaning&lat=${MADHAPUR.lat}&lng=${MADHAPUR.lng}`);
  const { pros } = await res.json();
  assert.equal(res.status, 200);
  const byName = Object.fromEntries(pros.map((p) => [p.name, p]));
  const seededCard = Object.values(byName).find((p) => p.testLogin);
  assert.deepEqual(seededCard.testLogin, { email: "rohan.sharma@inbox.test", password: "Provider@042" });
  assert.equal(pros.filter((p) => p.testLogin).length, 1, "only the seeded test account");
  const real = pros.find((p) => !p.testLogin && p.isNew);
  assert.ok(real, "a newly signed-up professional is recommended, marked new");
  assert.equal(seededCard.isNew, false);
  assert.equal((await fetch(`${api.base}/pros/top?category=Juggling&lat=17.4&lng=78.4`)).status, 400);

  // Booked with them: the customer's booking shows the login; the professional sees the customer's.
  const meera = await api.googleUser("meera@letters.test");
  await User.updateOne({ email: "meera@letters.test" }, { testPassword: "Customer@007" });
  await meera("PATCH", "/account/profile", { phone: "9876543210" });
  const addressId = (await meera("POST", "/account/addresses", home)).data.address.id;
  const proId = String((await User.findOne({ email: "rohan.sharma@inbox.test" }))._id);
  const { id } = (await meera("POST", "/bookings", { items: cart, slot: istSlot(10), payment: "cash", addressId, preferredPro: proId })).data.booking;
  await seeded("POST", `/pro/offers/${id}/accept`);
  const booking = (await meera("GET", `/bookings/${id}`)).data.booking;
  assert.deepEqual(booking.professional.testLogin, { email: "rohan.sharma@inbox.test", password: "Provider@042" });
  const jobs = (await seeded("GET", "/pro/jobs")).data.jobs;
  assert.deepEqual(jobs[0].customerTestLogin, { email: "meera@letters.test", password: "Customer@007" });
  // Never leaked through the account endpoint.
  assert.equal((await seeded("GET", "/auth/me")).data.user.testPassword, undefined);
});
