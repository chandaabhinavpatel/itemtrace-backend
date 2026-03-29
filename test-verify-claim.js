async function testVerifyAndClaim() {
  const loginData = {
    email: 'test' + Date.now() + '@example.com',
    password: 'password123',
    name: 'Verify Tester'
  };

  try {
    // 1. Register
    console.log('Registering user...');
    await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginData)
    });

    // 2. Login
    console.log('Logging in...');
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginData.email, password: loginData.password })
    });
    const { token } = await loginRes.json();

    // 3. Create a Found Item with an Image
    console.log('Creating found item...');
    const foundRes = await fetch('http://localhost:5000/api/found/create', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-auth-token': token
      },
      body: JSON.stringify({
        title: 'Test Wallet',
        description: 'Black leather wallet',
        locationFound: 'Library',
        dateFound: '2026-03-14',
        imageUrl: 'https://example.com/test-wallet.jpg'
      })
    });
    const foundItem = await foundRes.json();
    console.log('Found Item Created:', foundItem.id);

    // 4. Claim the item
    console.log('Creating claim...');
    const claimRes = await fetch('http://localhost:5000/api/claim/create', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json',
        'x-auth-token': token
      },
      body: JSON.stringify({
        itemId: foundItem.id,
        proofDetails: 'I lost my wallet in the library this morning.'
      })
    });
    const claim = await claimRes.json();
    console.log('Claim Status:', claimRes.status);
    console.log('Claim Response:', claim);

  } catch (error) {
    console.error('Test failed:', error);
  }
}

testVerifyAndClaim();
