import { spawn } from 'child_process';
import fs from 'fs';

async function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function run() {
  console.log('--- STARTING VERIFICATION OF REAL PNG ART ---');

  const chromeProc = spawn('C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe', [
    '--remote-debugging-port=9222',
    '--headless=new',
    '--disable-gpu',
    '--no-first-run',
    '--no-default-browser-check',
    'http://localhost:3000/puzzle?level=1',
  ]);

  let pageTarget = null;
  for (let attempt = 0; attempt < 20; attempt++) {
    await sleep(500);
    try {
      const listRes = await fetch('http://127.0.0.1:9222/json/list');
      const list = await listRes.json();
      pageTarget = list.find((t) => t.type === 'page');
      if (pageTarget) break;
    } catch (e) {}
  }

  if (!pageTarget) {
    chromeProc.kill();
    throw new Error('Could not find page target on port 9222');
  }

  const ws = new WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((r) => (ws.onopen = r));

  let idCounter = 1;
  const pendingRequests = new Map();
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pendingRequests.has(msg.id)) {
      pendingRequests.get(msg.id)(msg);
      pendingRequests.delete(msg.id);
    }
  };

  function sendCommand(method, params = {}) {
    return new Promise((resolve) => {
      const id = idCounter++;
      pendingRequests.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  await sendCommand('Page.enable');
  await sendCommand('Runtime.enable');

  await sendCommand('Emulation.setDeviceMetricsOverride', {
    width: 1920,
    height: 1080,
    deviceScaleFactor: 1,
    mobile: false,
  });

  await sendCommand('Page.navigate', { url: 'http://localhost:3000/puzzle?level=1' });
  await sleep(2500);

  // Capture Level 1 Step 1 with Power Grid Diorama
  console.log('Capturing Step 1 (Power Grid with Red Panda)...');
  const ss1 = await sendCommand('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('diorama_step1_power_grid.png', Buffer.from(ss1.result.data, 'base64'));

  // Test snap chip and run logic
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock div:nth-child(2) button'));
      if (buttons[0]) buttons[0].click();
    })()`,
  });
  await sleep(300);

  // Click RUN LOGIC
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const runBtn = document.querySelector('.puzzle-options-dock .mt-2 button');
      if (runBtn) runBtn.click();
    })()`,
  });
  await sleep(1500);

  // Auto fill hint if needed
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock button'));
      const autoFill = buttons.find(b => b.textContent.includes('AUTO-FILL'));
      if (autoFill) autoFill.click();
    })()`,
  });
  await sleep(300);

  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const runBtn = document.querySelector('.puzzle-options-dock .mt-2 button');
      if (runBtn && runBtn.textContent.includes('RUN LOGIC')) runBtn.click();
    })()`,
  });
  await sleep(1500);

  // Capture Success State with Access Granted badge
  const ss1Success = await sendCommand('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('diorama_step1_success.png', Buffer.from(ss1Success.result.data, 'base64'));

  // Click NEXT PUZZLE -> Step 2 (Cargo Conveyor)
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock button'));
      const nextBtn = buttons.find(b => b.textContent.includes('NEXT PUZZLE'));
      if (nextBtn) nextBtn.click();
    })()`,
  });
  await sleep(2000);

  console.log('Capturing Step 2 (Cargo Conveyor)...');
  const ss2 = await sendCommand('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('diorama_step2_cargo_conveyor.png', Buffer.from(ss2.result.data, 'base64'));

  // Advance to Step 3 (Security Hack)
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock div:nth-child(2) button'));
      if (buttons[0]) buttons[0].click();
    })()`,
  });
  await sleep(300);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const runBtn = document.querySelector('.puzzle-options-dock .mt-2 button');
      if (runBtn) runBtn.click();
    })()`,
  });
  await sleep(1500);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock button'));
      const autoFill = buttons.find(b => b.textContent.includes('AUTO-FILL'));
      if (autoFill) autoFill.click();
    })()`,
  });
  await sleep(300);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const runBtn = document.querySelector('.puzzle-options-dock .mt-2 button');
      if (runBtn && runBtn.textContent.includes('RUN LOGIC')) runBtn.click();
    })()`,
  });
  await sleep(1500);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock button'));
      const nextBtn = buttons.find(b => b.textContent.includes('NEXT PUZZLE'));
      if (nextBtn) nextBtn.click();
    })()`,
  });
  await sleep(2000);

  console.log('Capturing Step 3 (Security Hack)...');
  const ss3 = await sendCommand('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('diorama_step3_security_hack.png', Buffer.from(ss3.result.data, 'base64'));

  // Advance to Step 4 (Payload Delivery)
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock div:nth-child(2) button'));
      if (buttons[0]) buttons[0].click();
    })()`,
  });
  await sleep(300);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const runBtn = document.querySelector('.puzzle-options-dock .mt-2 button');
      if (runBtn) runBtn.click();
    })()`,
  });
  await sleep(1500);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock button'));
      const autoFill = buttons.find(b => b.textContent.includes('AUTO-FILL'));
      if (autoFill) autoFill.click();
    })()`,
  });
  await sleep(300);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const runBtn = document.querySelector('.puzzle-options-dock .mt-2 button');
      if (runBtn && runBtn.textContent.includes('RUN LOGIC')) runBtn.click();
    })()`,
  });
  await sleep(1500);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock button'));
      const nextBtn = buttons.find(b => b.textContent.includes('NEXT PUZZLE'));
      if (nextBtn) nextBtn.click();
    })()`,
  });
  await sleep(2000);

  console.log('Capturing Step 4 (Payload Delivery)...');
  const ss4 = await sendCommand('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('diorama_step4_payload_delivery.png', Buffer.from(ss4.result.data, 'base64'));

  // Advance to Step 5 (Boss Arena)
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock div:nth-child(2) button'));
      if (buttons[0]) buttons[0].click();
    })()`,
  });
  await sleep(300);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const runBtn = document.querySelector('.puzzle-options-dock .mt-2 button');
      if (runBtn) runBtn.click();
    })()`,
  });
  await sleep(1500);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock button'));
      const autoFill = buttons.find(b => b.textContent.includes('AUTO-FILL'));
      if (autoFill) autoFill.click();
    })()`,
  });
  await sleep(300);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const runBtn = document.querySelector('.puzzle-options-dock .mt-2 button');
      if (runBtn && runBtn.textContent.includes('RUN LOGIC')) runBtn.click();
    })()`,
  });
  await sleep(1500);
  await sendCommand('Runtime.evaluate', {
    expression: `(() => {
      const buttons = Array.from(document.querySelectorAll('.puzzle-options-dock button'));
      const nextBtn = buttons.find(b => b.textContent.includes('NEXT PUZZLE'));
      if (nextBtn) nextBtn.click();
    })()`,
  });
  await sleep(2000);

  console.log('Capturing Step 5 (Hacker Defense Boss)...');
  const ss5 = await sendCommand('Page.captureScreenshot', { format: 'png' });
  fs.writeFileSync('diorama_step5_boss_arena.png', Buffer.from(ss5.result.data, 'base64'));

  console.log('--- ALL DIORAMA SCREENSHOTS CAPTURED SUCCESSFULLY! ---');
  ws.close();
  chromeProc.kill();
  process.exit(0);
}

run().catch((e) => {
  console.error('Audit failed:', e);
  process.exit(1);
});

