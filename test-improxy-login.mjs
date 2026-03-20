import { chromium } from 'playwright';
import fs from 'fs';

const EMAIL = '18.gestor@gmail.com';
const PASSWORD = 'Greathouse18';
const URL = 'https://admin1.improxy.com/';

async function testImproxyLogin() {
  const browser = await chromium.launch({ headless: false }); // headless: false para ver o browser
  const page = await browser.newPage();
  
  const logs = [];
  
  // Interceptar requisições
  page.on('response', response => {
    logs.push({
      url: response.url(),
      status: response.status(),
      timestamp: new Date().toISOString(),
    });
    console.log(`[RESPONSE] ${response.status()} ${response.url()}`);
  });

  try {
    console.log('\n=== INICIANDO TESTE DE LOGIN DO IMPROXY ===\n');
    
    // 1. Navegar para a página
    console.log('1. Navegando para ' + URL);
    await page.goto(URL, { waitUntil: 'networkidle', timeout: 30000 });
    console.log('✓ Página carregada');
    
    // 2. Capturar screenshot
    await page.screenshot({ path: 'improxy-login-page.png' });
    console.log('✓ Screenshot salvo: improxy-login-page.png');
    
    // 3. Verificar elementos da página
    console.log('\n2. Procurando elementos de login...');
    const emailInput = await page.$('input[type="email"], input[name*="email"], input[placeholder*="email"], input[id*="email"]');
    const passwordInput = await page.$('input[type="password"]');
    const submitButton = await page.$('button[type="submit"], button:has-text("Login"), button:has-text("Entrar"), input[type="submit"]');
    
    console.log(`   - Email input: ${emailInput ? '✓ Encontrado' : '✗ Não encontrado'}`);
    console.log(`   - Password input: ${passwordInput ? '✓ Encontrado' : '✗ Não encontrado'}`);
    console.log(`   - Submit button: ${submitButton ? '✓ Encontrado' : '✗ Não encontrado'}`);
    
    // 4. Listar todos os inputs
    const allInputs = await page.$$('input');
    console.log(`\n   Total de inputs na página: ${allInputs.length}`);
    for (let i = 0; i < allInputs.length; i++) {
      const type = await allInputs[i].getAttribute('type');
      const name = await allInputs[i].getAttribute('name');
      const id = await allInputs[i].getAttribute('id');
      const placeholder = await allInputs[i].getAttribute('placeholder');
      console.log(`   Input ${i}: type=${type}, name=${name}, id=${id}, placeholder=${placeholder}`);
    }
    
    // 5. Listar todos os buttons
    const allButtons = await page.$$('button');
    console.log(`\n   Total de buttons na página: ${allButtons.length}`);
    for (let i = 0; i < allButtons.length; i++) {
      const text = await allButtons[i].textContent();
      const type = await allButtons[i].getAttribute('type');
      console.log(`   Button ${i}: type=${type}, text=${text?.trim()}`);
    }
    
    // 6. Tentar fazer login
    if (emailInput && passwordInput) {
      console.log('\n3. Preenchendo formulário de login...');
      await emailInput.fill(EMAIL);
      console.log(`   ✓ Email preenchido: ${EMAIL}`);
      
      await passwordInput.fill(PASSWORD);
      console.log(`   ✓ Password preenchida`);
      
      if (submitButton) {
        console.log('\n4. Clicando em submit...');
        await submitButton.click();
      } else {
        console.log('\n4. Pressionando Enter...');
        await passwordInput.press('Enter');
      }
      
      // Aguardar navegação
      console.log('\n5. Aguardando resposta do servidor...');
      try {
        await page.waitForNavigation({ waitUntil: 'networkidle', timeout: 15000 });
        console.log('✓ Navegação concluída');
      } catch (e) {
        console.log('⚠ Timeout na navegação (pode ser normal)');
      }
      
      // Capturar screenshot após login
      await page.screenshot({ path: 'improxy-after-login.png' });
      console.log('✓ Screenshot salvo: improxy-after-login.png');
      
      // Verificar se login foi bem-sucedido
      const currentUrl = page.url();
      console.log(`\n6. URL atual: ${currentUrl}`);
      
      const logoutButton = await page.$('a:has-text("Logout"), a:has-text("Sair"), button:has-text("Logout")');
      if (logoutButton) {
        console.log('✓ Login bem-sucedido! (Botão Logout encontrado)');
      } else if (currentUrl.includes('login') || currentUrl.includes('auth')) {
        console.log('✗ Login falhou - ainda na página de login');
      } else {
        console.log('? Status incerto - não está na página de login mas logout não encontrado');
      }
      
      // Capturar conteúdo da página
      const pageContent = await page.content();
      fs.writeFileSync('improxy-page-content.html', pageContent);
      console.log('✓ Conteúdo da página salvo: improxy-page-content.html');
      
    } else {
      console.log('✗ Não foi possível encontrar os campos de login');
    }
    
    // Aguardar um pouco para visualizar
    console.log('\n7. Aguardando 10 segundos para visualização...');
    await page.waitForTimeout(10000);
    
  } catch (error) {
    console.error('\n✗ ERRO:', error.message);
  } finally {
    await browser.close();
    console.log('\n=== TESTE CONCLUÍDO ===\n');
    console.log('Logs de requisições:');
    console.log(JSON.stringify(logs, null, 2));
  }
}

testImproxyLogin().catch(console.error);
