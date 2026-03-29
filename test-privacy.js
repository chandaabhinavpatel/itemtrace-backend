async function testPrivacyRefinement() {
  const foundUser = { name: 'Refiner User', email: 'refine' + Date.now() + '@example.com', password: 'password' };
  const guestUser = { name: 'Guest User', email: 'guest' + Date.now() + '@example.com', password: 'password' };

  try {
    console.log('--- Setup: Users and Item ---');
    await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(foundUser)
    });
    await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(guestUser)
    });

    const fLogin = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: foundUser.email, password: foundUser.password })
    });
    const { token: fToken } = await fLogin.json();

    const gLogin = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: guestUser.email, password: guestUser.password })
    });
    const { token: gToken } = await gLogin.json();

    const createRes = await fetch('http://localhost:5000/api/found/create', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-auth-token': fToken },
      body: JSON.stringify({
        title: 'Privacy Test Phone',
        description: 'Testing privacy',
        locationFound: 'Private Zone',
        dateFound: '2026-03-14',
        contactNumber: '123-456-7890'
      })
    });
    const item = await createRes.json();
    console.log('Item created:', item.id);

    // 1. Verify list view hides phone
    console.log('\n--- Test 1: Public List Privacy ---');
    const listRes = await fetch('http://localhost:5000/api/found'); // Note: Only verified items show in list normally
    const listItems = await listRes.json();
    // Since it's not verified, we might not see it, but we can check if ANY item in the list has contactNumber
    const leaked = listItems.some(i => i.contactNumber !== undefined);
    console.log('Any contact numbers leaked in public list:', leaked ? 'YES (FAIL)' : 'NO (PASS)');

    // 2. Verify detail view hides phone for non-authorized user
    console.log('\n--- Test 2: Detail Privacy (Guest) ---');
    const detailGuestRes = await fetch(`http://localhost:5000/api/found/${item.id}`, {
      headers: { 'x-auth-token': gToken }
    });
    const itemGuest = await detailGuestRes.json();
    console.log('Contact visible to guest:', itemGuest.contactNumber ? 'YES (FAIL)' : 'NO (PASS)');

    // 3. Verify detail view shows phone for owner
    console.log('\n--- Test 3: Detail Visibility (Owner) ---');
    const detailOwnerRes = await fetch(`http://localhost:5000/api/found/${item.id}`, {
      headers: { 'x-auth-token': fToken }
    });
    const itemOwner = await detailOwnerRes.json();
    console.log('Contact visible to owner:', itemOwner.contactNumber ? 'YES (PASS)' : 'NO (FAIL)');

    console.log('\nRefinement tests complete.');

  } catch (err) {
    console.error('Test failed:', err);
  }
}

testPrivacyRefinement();
