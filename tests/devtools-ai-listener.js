// DevTools helper: paste this into the chat page's console to watch for new
// JSON command messages in .interactive-list. It does not process old messages.
//
// Commands must be standalone JSON with this shape:
// {"id":"devtools_ai_command","code":"runBridgeProbe"}
// {"id":"devtools_ai_command","code":"runCameraYawTest"}
//
// Set window.__GAME_TEST_URL__ to open the game directly. Otherwise a new
// about:blank window is opened. Changing this value navigates the existing
// runner window on the next command. The browser may block popups opened from
// a MutationObserver; allow popups if needed.
//
// Messages select a predefined command; they cannot supply executable code.
(() => {
  const root = document.querySelector('.interactive-list');
  if (!root) throw new Error('Could not find .interactive-list');

  if (window.__devtoolsAiObserver) window.__devtoolsAiObserver.disconnect();

  const handled = new WeakSet();
  const defaultGameUrl = 'https://rafaelcastrocouto.github.io/3D-Online-Tag-Game/client/index.html';
  let runnerWindow;
  let runnerUrl;
  let gameTestTimeout;

  function runBridgeProbe(targetWindow) {
    const report = {
      test: 'devtools-ai-bridge',
      ok: !targetWindow.closed,
      href: null,
      title: null
    };

    try {
      report.href = targetWindow.location.href;
      report.title = targetWindow.document.title;
    } catch (error) {
      report.windowInspectionError = error.message;
    }

    const line = 'DEVTOOLS_AI_RESULT ' + JSON.stringify(report);
    console.log(line);
    try {
      targetWindow.console.log(line);
    } catch (error) {
      console.warn('Could not log in the new window:', error.message);
    }
  }

  function runCameraYawTest(targetWindow) {
    targetWindow.focus();
    console.log('Waiting for P2P startup and the horizontal camera test; enter credentials in the game window if prompted.');
    clearTimeout(gameTestTimeout);
    gameTestTimeout = setTimeout(() => {
      console.warn('DEVTOOLS_AI_RESULT ' + JSON.stringify({
        test: 'camera-yaw',
        stage: 'timeout',
        message: 'No final camera test result arrived within 45 seconds.'
      }));
    }, 45000);
  }

  function gameTestUrl() {
    const url = new URL(window.__GAME_TEST_URL__ || defaultGameUrl);
    url.searchParams.set('transport', 'p2p');
    url.searchParams.set('devtoolsTest', '1');
    url.searchParams.set('devtoolsTestOrigin', window.location.origin);
    return url.href;
  }

  function onGameTestMessage(event) {
    if (
      !runnerWindow ||
      event.source !== runnerWindow ||
      !runnerUrl ||
      event.origin !== new URL(runnerUrl).origin ||
      !event.data ||
      event.data.id !== 'devtools_ai_game_result' ||
      event.data.test !== 'camera-yaw'
    ) return;

    console.log('DEVTOOLS_AI_RESULT ' + JSON.stringify(event.data));
    if (event.data.stage === 'horizontal-drag' || event.data.stage === 'runtime-error' ||
        event.data.stage === 'unhandled-rejection') {
      clearTimeout(gameTestTimeout);
    }
  }

  const commands = Object.freeze({
    runBridgeProbe: runBridgeProbe,
    runCameraYawTest: runCameraYawTest
  });

  function runPackage(text, element) {
    const source = text.trim().replace(/^```json\s*|\s*```$/g, '');
    let command;

    try {
      command = JSON.parse(source);
    } catch {
      return;
    }

    if (
      command.id !== 'devtools_ai_command' ||
      typeof command.code !== 'string' ||
      !Object.prototype.hasOwnProperty.call(commands, command.code) ||
      handled.has(element)
    ) return;

    handled.add(element);

    const url = command.code === 'runCameraYawTest'
      ? gameTestUrl()
      : window.__GAME_TEST_URL__ || 'about:blank';
    if (!runnerWindow || runnerWindow.closed || runnerUrl !== url) {
      runnerWindow = window.open(
        url,
        'devtools_ai_game_window'
      );
      runnerUrl = url;
    }

    if (!runnerWindow) {
      console.error('Popup blocked; allow popups and try again.');
      return;
    }

    try {
      commands[command.code](runnerWindow);
    } catch (error) {
      console.error('Command failed:', error);
    }
  }

  if (window.__devtoolsAiMessageHandler) {
    window.removeEventListener('message', window.__devtoolsAiMessageHandler);
  }
  window.__devtoolsAiMessageHandler = onGameTestMessage;
  window.addEventListener('message', onGameTestMessage);

  const observer = new MutationObserver(records => {
    for (const record of records) {
      for (const node of record.addedNodes) {
        if (node.nodeType === Node.ELEMENT_NODE) {
          runPackage(node.innerText || node.textContent || '', node);
        } else if (node.nodeType === Node.TEXT_NODE && node.parentElement) {
          runPackage(node.parentElement.innerText || node.textContent || '', node.parentElement);
        }
      }
    }
  });

  observer.observe(root, { childList: true, subtree: true, characterData: true });
  window.__devtoolsAiObserver = observer;
  console.log('Listening for new devtools_ai_command messages.');
})();
