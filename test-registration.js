async function testRegister() {
  const data = {
    name: 'Test Member',
    email: 'test' + Date.now() + '@example.com',
    password: 'password123',
    role: 'USER'
  };

  try {
    const response = await fetch('http://localhost:5000/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });

    const result = await response.json();
    console.log('Status Code:', response.status);
    console.log('Response:', result);
  } catch (error) {
    console.error('Error during registration test:', error);
  }
}

testRegister();
