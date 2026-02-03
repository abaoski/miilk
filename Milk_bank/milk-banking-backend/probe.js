
async function probe() {
  const signInUrlManual = 'http://localhost:3000/api/auth/sign-in';
  const signInUrlBetterAuth = 'http://localhost:3000/api/auth/sign-in/email';
  const meUrl = 'http://localhost:3000/users/me';
  
  const user = {
    email: 'admin@milkbank.com',
    password: 'Admin@InitialPassword123'
  };

  async function trySignIn(url, label) {
      console.log(`Attempting Sign In (${label})...`);
      try {
          const res = await fetch(url, {
               method: 'POST',
               headers: { 
                   'Content-Type': 'application/json',
                   'Origin': 'http://localhost:3000' 
               },
               body: JSON.stringify(user)
           });
          console.log(`Sign In (${label}) -> ${res.status}`);
          
          const setCookie = res.headers.get('set-cookie');
          if (setCookie) {
              console.log(`Got cookie (${label}):`, setCookie);
              return setCookie;
          }

          if (res.status === 200) {
              const json = await res.json();
              console.log(`Sign In Success (${label})`);
          } else {
              const text = await res.text();
              console.log(`Sign In Failed (${label}):`, text.substring(0, 300));
          }
      } catch (e) {
          console.log(`Sign In Error (${label}): ${e.message}`);
      }
      return null;
  }

  let cookie = await trySignIn(signInUrlBetterAuth, 'BetterAuth');

  if (cookie) {
      // Try Get Profile
      console.log('Attempting Get Profile...');
      try {
          const res = await fetch(meUrl, {
              method: 'GET',
              headers: { 
                  'Cookie': cookie,
                  'Content-Type': 'application/json'
              }
          });
          console.log(`Get Profile -> ${res.status}`);
          if (res.status === 200) {
              const json = await res.json();
              console.log('Profile Success:', JSON.stringify(json).substring(0, 300));
          } else {
              const text = await res.text();
              console.log('Profile Failed:', text.substring(0, 300));
          }
      } catch (e) {
          console.log(`Profile Error: ${e.message}`);
      }

      // Try Logout
      console.log('Attempting Logout...');
      const logoutUrl = 'http://localhost:3000/api/auth/sign-out';
      try {
          const res = await fetch(logoutUrl, {
              method: 'POST',
              headers: { 
                  'Cookie': cookie,
                  'Content-Type': 'application/json',
                  'Origin': 'http://localhost:3000'
              }
          });
          console.log(`Logout -> ${res.status}`);
          
          // Verify Logout by trying to get profile again
          console.log('Verifying Logout (Get Profile again)...');
           const res2 = await fetch(meUrl, {
              method: 'GET',
              headers: { 
                  'Cookie': cookie,
                  'Content-Type': 'application/json'
              }
          });
           console.log(`Get Profile (After Logout) -> ${res2.status}`);

      } catch (e) {
          console.log(`Logout Error: ${e.message}`);
      }

  } else {
      console.log('No cookie received, skipping Profile check.');
  }
}
probe();
