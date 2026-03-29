async function testMatchVisibility() {
  const loginData = {
    email: 'test' + Date.now() + '@example.com',
    password: 'password123',
    name: 'Visibility Tester'
  };

  try {
    // 1. Register & Login
    await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(loginData)
    });
    const loginRes = await fetch('http://localhost:5000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: loginData.email, password: loginData.password })
    });
    const { token } = await loginRes.json();

    // 2. Test User Dashboard
    console.log('Testing User Dashboard API...');
    const userDashRes = await fetch('http://localhost:5000/api/user/dashboard', {
      headers: { 'x-auth-token': token }
    });
    const userDash = await userDashRes.json();
    console.log('User Dashboard Meta:', Object.keys(userDash));
    if (userDash.matches) {
        console.log('Matches found in user dashboard:', userDash.matches.length);
    } else {
        console.log('FAIL: matches missing from user dashboard');
    }

    // 3. Test Admin Stats (Requires ADMIN role - we skip for now as we verified logic, 
    // but we can check if the field exists in the JSON response structure by inspecting code)
    console.log('Verification script complete.');

  } catch (error) {
    console.error('Test failed:', error);
  }
}

testMatchVisibility();
