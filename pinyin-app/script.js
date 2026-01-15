let currentMode = ''; // 'parent' 或 'theme'
let currentWord = '';
let currentCharIndex = 0;
let userAnswers = []; // 每个字的用户拼音
let isCurrentCharCorrect = false; // 新增：当前字是否已答对
let questionCount = 0;

// 声母韵母（注意：iou/uei/uen 在 PINYIN_MAP 中以简写形式存在，如 liu, gui, lun）
const SHENGMU = ['', 'b','p','m','f','d','t','n','l','g','k','h','j','q','x','zh','ch','sh','r','z','c','s','y','w'];
// 韵母列表需包含 iu/ui/un（教学用），但实际比对时用标准简写
const YUNMU = ['a','o','e','i','u','ü','ai','ei','ao','ou','an','en','ang','eng','ong',
               'ia','ie','iao','iu','ian','in','iang','ing','iong',
               'ua','uo','uai','ui','uan','un','uang','ueng',
               'üe','üan','ün'];

// 初始化主题按钮
function initThemeButtons() {
  const container = document.getElementById('theme-buttons');
  container.innerHTML = '';
  for (const theme in WORD_BANKS) {
    const btn = document.createElement('button');
    btn.textContent = theme;
    btn.onclick = () => startThemeGame(theme);
    container.appendChild(btn);
  }
}

// ===== 模式切换 =====
function switchToParentMode() {
  document.getElementById('mode-select').style.display = 'none';
  document.getElementById('parent-mode').style.display = 'block';
}

function switchToThemeMode() {
  document.getElementById('mode-select').style.display = 'none';
  document.getElementById('theme-mode').style.display = 'block';
  initThemeButtons();
}

function backToModeSelect() {
  document.getElementById('parent-mode').style.display = 'none';
  document.getElementById('theme-mode').style.display = 'none';
  document.getElementById('game-screen').style.display = 'none';
  document.getElementById('mode-select').style.display = 'block';
}

// ===== 家长模式 =====
function startParentGame() {
  const input = document.getElementById('wordInput').value.trim();
  if (!input) {
    alert('请至少输入一个词语！');
    return;
  }
  const words = input.split(/[,，\s]+/).filter(w => w);
  if (words.length === 0) {
    alert('格式不对，请用逗号或空格分隔');
    return;
  }
  startGame(words);
}

// ===== 主题模式 =====
function startThemeGame(theme) {
  const words = WORD_BANKS[theme];
  startGame(words);
}

// ===== 通用游戏启动 =====
function startGame(wordList) {
  document.getElementById('parent-mode').style.display = 'none';
  document.getElementById('theme-mode').style.display = 'none';
  document.getElementById('game-screen').style.display = 'block';

  window.currentWordList = wordList;
  nextWord();
}

// ===== 新词 =====
function nextWord() {
  resetAll();
  const words = window.currentWordList;
  currentWord = words[Math.floor(Math.random() * words.length)];
  currentCharIndex = 0;
  userAnswers = new Array(currentWord.length).fill('');

  document.getElementById('currentWord').textContent = currentWord;
  document.getElementById('totalChars').textContent = currentWord.length;
  showCurrentChar();
}

// ===== 显示当前字 =====
function showCurrentChar() {
  const char = currentWord[currentCharIndex];
  document.getElementById('currentIndex').textContent = currentCharIndex + 1;
  document.getElementById('currentPinyinDisplay').textContent = userAnswers[currentCharIndex] || '';

  // 控制按钮显示
  document.getElementById('prevBtn').disabled = (currentCharIndex === 0);
  const isLast = (currentCharIndex === currentWord.length - 1);
  document.getElementById('nextBtn').style.display = isLast ? 'none' : 'inline-block';
  document.getElementById('submitBtn').style.display = isLast ? 'inline-block' : 'none';

  // 如果不是第一个字，说明前一字已正确，自动清空当前选择（可选）
  selectedShengmu = '';
  selectedYunmu = '';

  initButtons();
  isCurrentCharCorrect = false;

  // 聚焦方便操作
  document.body.focus();
}

// ===== 拼音板 =====
function initButtons() {
  const shengmuDiv = document.getElementById('shengmu-buttons');
  const yunmuDiv = document.getElementById('yunmu-buttons');

  shengmuDiv.innerHTML = '';
  yunmuDiv.innerHTML = '';

  SHENGMU.forEach(sm => {
    const btn = document.createElement('button');
    btn.textContent = sm === '' ? '(无)' : sm;
    btn.onclick = () => selectShengmu(sm);
    shengmuDiv.appendChild(btn);
  });

  YUNMU.forEach(ym => {
    const btn = document.createElement('button');
    btn.textContent = ym;
    btn.onclick = () => selectYunmu(ym);
    yunmuDiv.appendChild(btn);
  });

  updateUI();
}

let selectedShengmu = '';
let selectedYunmu = '';

function selectShengmu(sm) {
  selectedShengmu = sm;
  updateAnswerForCurrentChar();
}

function selectYunmu(ym) {
  selectedYunmu = ym;
  updateAnswerForCurrentChar();
}

function updateAnswerForCurrentChar() {
  const pinyin = (selectedShengmu || '') + (selectedYunmu || '');
  userAnswers[currentCharIndex] = pinyin;
  document.getElementById('currentPinyinDisplay').textContent = pinyin;
  updateUI();

  // 实时验证当前字（可选，也可只在点击“下一字”时验证）
  // 这里我们选择：只要拼出完整拼音就验证
  if (pinyin && isValidPinyinForChar(currentCharIndex)) {
    isCurrentCharCorrect = true;
    // 自动允许下一步（但不自动跳转，由用户决定）
    enableNextIfPossible();
  } else {
    isCurrentCharCorrect = false;
    enableNextIfPossible(); // 确保按钮状态更新
  }
}

function updateUI() {
  document.querySelectorAll('#shengmu-buttons button, #yunmu-buttons button').forEach(btn => {
    btn.classList.remove('selected');
  });
  
  if (selectedShengmu === '') {
    const btn = Array.from(document.querySelectorAll('#shengmu-buttons button'))
      .find(b => b.textContent === '(无)');
    if (btn) btn.classList.add('selected');
  } else {
    const btn = Array.from(document.querySelectorAll('#shengmu-buttons button'))
      .find(b => b.textContent === selectedShengmu);
    if (btn) btn.classList.add('selected');
  }

  if (selectedYunmu) {
    const btn = Array.from(document.querySelectorAll('#yunmu-buttons button'))
      .find(b => b.textContent === selectedYunmu);
    if (btn) btn.classList.add('selected');
  }
}

// 辅助函数：将用户输入的拼音按汉语拼音规则标准化（处理 jqxy + ü → u）
function normalizeUserPinyin(pinyin) {
  if (!pinyin) return pinyin;
  
  // 如果声母是 j/q/x/y，则 ü 写作 u（省略两点）
  if (pinyin.startsWith('j') || pinyin.startsWith('q') || 
      pinyin.startsWith('x') || pinyin.startsWith('y')) {
    return pinyin
      .replace(/üe/g, 'ue')
      .replace(/üan/g, 'uan')
      .replace(/ün/g, 'un')
      .replace(/ü/g, 'u'); // 处理单独的 ü，如 "xü" → "xu"
  }
  return pinyin;
}

// ✅ 核心：验证当前字拼音是否正确（修复 jqxy + ü 问题）
function isValidPinyinForChar(index) {
  const char = currentWord[index];
  let userInput = userAnswers[index] || '';
  const correct = PINYIN_MAP[char] || '';

  if (!correct) return false;

  // 标准化用户输入（例如：q + üan → "qüan" → 自动转为 "quan"）
  userInput = normalizeUserPinyin(userInput);

  // 标准化正确答案（例如："jiou" → "jiu"）
  let normalizedCorrect = correct
    .replace(/iou/g, 'iu')
    .replace(/uei/g, 'ui')
    .replace(/uen/g, 'un');

  return userInput === normalizedCorrect;
}

// 控制“下一字”按钮是否可用
function enableNextIfPossible() {
  const nextBtn = document.getElementById('nextBtn');
  if (nextBtn) {
    nextBtn.disabled = !isCurrentCharCorrect;
  }
}

function resetSelection() {
  selectedShengmu = '';
  selectedYunmu = '';
  updateAnswerForCurrentChar();
}

function resetAll() {
  selectedShengmu = '';
  selectedYunmu = '';
  userAnswers = [];
  isCurrentCharCorrect = false;
}

// ===== 切换字 =====
function prevChar() {
  if (currentCharIndex > 0) {
    currentCharIndex--;
    const pinyin = userAnswers[currentCharIndex] || '';
    selectedShengmu = '';
    selectedYunmu = '';
    if (pinyin) {
      // 尝试拆分声母（从长到短匹配）
      for (let i = SHENGMU.length - 1; i >= 0; i--) {
        const sm = SHENGMU[i];
        if (sm !== '' && pinyin.startsWith(sm)) {
          selectedShengmu = sm;
          selectedYunmu = pinyin.slice(sm.length);
          break;
        }
      }
      if (!selectedShengmu) {
        selectedYunmu = pinyin;
      }
    }
    showCurrentChar();
    // 回到前一字，自动视为“未验证”，需重新确认
    isCurrentCharCorrect = isValidPinyinForChar(currentCharIndex);
    enableNextIfPossible();
  }
}

function nextChar() {
  // 只有当前字正确才能进入下一字
  if (isCurrentCharCorrect && currentCharIndex < currentWord.length - 1) {
    currentCharIndex++;
    showCurrentChar();
  }
}

// ===== 提交答案 =====
function checkAnswer() {
  // 最后一字也必须正确
  if (!isCurrentCharCorrect) {
    alert('最后一字还未答对，请先完成！');
    return;
  }

  // 全部字都已正确（因为只能逐字前进）
  showSuccessModal();
}

function showSuccessModal() {
  questionCount++; // 累计总答题数

  const modal = document.getElementById('easterModal');
  const content = modal.querySelector('.modal-content');

  // ✅ 每答对 50 题触发彩蛋
  if (questionCount % 50 === 0) {
    content.innerHTML = `
      <h2>🎉 彩蛋奖励！</h2>
      <p>你已经答对 <strong>${questionCount}</strong> 道题啦！</p>
      <p>恭喜获得一张【10分钟动画片卡】！🎬</p>
      <button onclick="closeEasterModal()">继续学习</button>
    `;
  } else {
    // 普通成功提示（简洁）
    content.innerHTML = `
      <h2>✅ 答对啦！</h2>
      <p>第 ${questionCount} 题</p>
      <button onclick="closeEasterModal()">下一题</button>
    `;
  }

  modal.style.display = 'flex';
}

// ✅ 统一关闭弹窗并进入下一题
function closeEasterModal() {
  const modal = document.getElementById('easterModal');
  if (modal) {
    modal.style.display = 'none';
  }
  nextWord();
}

// ===== 语音朗读当前词语 =====
function speakCurrentWord() {
  if (!currentWord) return;

  // 取消之前的朗读（避免重复）
  speechSynthesis.cancel();

  // 创建语音对象
  const utterance = new SpeechSynthesisUtterance(currentWord);

  // 设置语言为中文普通话
  utterance.lang = 'zh-CN';

  // 可选：调整语速（0.5～2，默认 1）
  utterance.rate = 1.0;

  // 可选：音量（0～1）
  utterance.volume = 1;

  // 开始朗读
  speechSynthesis.speak(utterance);
}

// ===== 键盘支持 =====
document.addEventListener('keydown', (e) => {
  if (document.getElementById('game-screen').style.display !== 'block') return;
  
  if (e.code === 'Space') {
    e.preventDefault();
    if (currentCharIndex < currentWord.length - 1) {
      // 空格 = 下一字（仅当当前字正确）
      if (isCurrentCharCorrect) {
        nextChar();
      }
    } else {
      // 最后一字，空格 = 提交
      if (isCurrentCharCorrect) {
        checkAnswer();
      }
    }
  }
});

// 页面加载
window.onload = function() {
  document.body.focus();
};