// Test script to simulate Improxy login and capture exact responses
import axios from 'axios';
import { CookieJar } from 'tough-cookie';
import { wrapper } from 'axios-cookiejar-support';

const baseUrl = 'https://admin1.improxy.com';
const cookieJar = new CookieJar();

const client = wrapper(
  axios.create({
    baseURL: baseUrl,
    jar: cookieJar,
    withCredentials: true,
    timeout: 30000,
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Accept': 'application/json, text/javascript, */*; q=0.01',
      'Accept-Language': 'pt-PT,pt;q=0.9,en-US;q=0.8,en;q=0.7',
      'X-Requested-With': 'XMLHttpRequest',
      'Referer': 'https://admin1.improxy.com/',
    },
  })
);

async function testLogin() {
  try {
    // Step 1: Get session cookie
    console.log('=== STEP 1: Get Session Cookie ===');
    const step1 = await client.get('/', {
      headers: { 'Accept': 'text/html', 'X-Requested-With': undefined },
      validateStatus: () => true,
    });
    console.log('Status:', step1.status);
    console.log('Headers:', JSON.stringify(Object.fromEntries(
      Object.entries(step1.headers).filter(([k]) => ['set-cookie', 'content-type', 'location'].includes(k.toLowerCase()))
    ), null, 2));
    const cookies1 = await cookieJar.getCookies(baseUrl);
    console.log('Cookies:', cookies1.map(c => `${c.key}=${c.value.substring(0, 20)}...`).join(', '));
    console.log('');

    // Step 2: Login - we need real credentials for this
    // For now, test with dummy credentials to see the response format
    console.log('=== STEP 2: Login (dummy credentials) ===');
    const token = {
      Type: 0,
      Culture: 'pt-PT',
      Guid: '',
      Company: '',
      UserName: 'test@example.com',
      Password: 'testpassword',
      ExpireDate: null,
      Link: null,
      Error: 0,
      PageTitle: '',
      KeepToken: false,
      UserID: 0,
      FeedBackUrl: null,
      Default: '',
      RedirectUrl: '',
      Retry: 2,
      UserNameRecover: '',
    };

    const step2 = await client.get(
      '/App_Modules/core/login/handlers/login.ashx',
      {
        params: {
          action: '0',
          checkmultiaccess: 'true',
          closesession: 'true',
          token: JSON.stringify(token),
          is_deco: 'false',
          screen_width: '1920',
        },
        validateStatus: () => true,
      }
    );
    console.log('Status:', step2.status);
    console.log('Content-Type:', step2.headers['content-type']);
    console.log('Data type:', typeof step2.data);
    console.log('Data:', JSON.stringify(step2.data).substring(0, 500));
    const cookies2 = await cookieJar.getCookies(baseUrl);
    console.log('Cookies:', cookies2.map(c => `${c.key}=${c.value.substring(0, 20)}...`).join(', '));
    console.log('');

    // Step 3: Setup (will fail with dummy credentials, but shows response format)
    console.log('=== STEP 3: Setup ===');
    const step3 = await client.get(
      '/App_Modules/core/login/handlers/login.ashx',
      { params: { action: '1' }, validateStatus: () => true }
    );
    console.log('Status:', step3.status);
    console.log('Content-Type:', step3.headers['content-type']);
    console.log('Data type:', typeof step3.data);
    console.log('Data:', JSON.stringify(step3.data).substring(0, 500));
    console.log('');

  } catch (error) {
    console.error('Error:', error.message);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', JSON.stringify(error.response.data).substring(0, 500));
    }
  }
}

testLogin();
