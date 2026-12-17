const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const loginView = $('#loginView');
const appView = $('#appView');
const backdrop = $('#modalBackdrop');
const vehicleModal = $('#vehicleModal');
const exportModal = $('#exportModal');
const editDrawer = $('#editDrawer');
const vehicleCards = $('#vehicleCards');
const moneyUnit = () => `万 ${currentCountry.currency}`;
let currentRole = 'user';
let currentEditId = null;
let pendingDeleteId = null;
let selectedYearlyId = null;
let toastTimer;

const countries = {
  CN: { name: '中国大陆', currency: 'CNY', currencyName: '人民币' },
  SG: { name: '新加坡', currency: 'SGD', currencyName: '新加坡元' },
  MY: { name: '马来西亚', currency: 'MYR', currencyName: '马来西亚林吉特' },
  TH: { name: '泰国', currency: 'THB', currencyName: '泰铢' },
  ID: { name: '印度尼西亚', currency: 'IDR', currencyName: '印尼盾' },
  VN: { name: '越南', currency: 'VND', currencyName: '越南盾' },
  LA: { name: '老挝', currency: 'LAK', currencyName: '老挝基普' },
  KH: { name: '柬埔寨', currency: 'KHR', currencyName: '柬埔寨瑞尔' },
  HK: { name: '中国香港', currency: 'HKD', currencyName: '港元' },
  MO: { name: '中国澳门', currency: 'MOP', currencyName: '澳门元' },
  JP: { name: '日本', currency: 'JPY', currencyName: '日元' },
  US: { name: '美国', currency: 'USD', currencyName: '美元' }
};
let currentCountry = countries.CN;

const translations = {
  zh: {
    welcome: '欢迎回来', loginTitle: '登录 TCO 工作台', loginSubtitle: '使用企业账号继续您的评估工作',
    account: '账号', password: '密码', forgot: '忘记密码？', role: '登录身份', normalUser: '普通用户',
    admin: '管理员', remember: '记住我的账号', loginButton: '登录工作台', demoTip: '界面预览已填充演示账号，点击登录即可体验',
    accountPlaceholder: '请输入账号 / 邮箱', passwordPlaceholder: '请输入密码',
    enterprise: '企业版', heroEyebrow: '数据驱动每一次选型决策',
    heroTitle: '看见卡车全生命周期<br>背后的<span>真实成本</span>',
    heroText: '融合购置、能源、维保、税费与残值数据，让燃油与纯电车型的运营价值清晰可比。',
    benefit1: '<strong>6 大维度</strong><span>全生命周期成本拆解</span>', benefit2: '<strong>多车同评</strong><span>燃油与纯电统一口径</span>', benefit3: '<strong>一键报告</strong><span>专业评估结果随时分享</span>',
    brandFooter: '大象汽车 · 数字化业务工具', securityFooter: '安全连接 · 数据加密存储', loginHelp: '登录遇到问题？', contactAdmin: '联系系统管理员', copyright: '© 2026 象驾科技 · 隐私政策 · 使用条款',
    resetTitle: '重置登录密码', resetSubtitle: '通过企业邮箱验证后设置新密码', resetAccount: '企业账号 / 邮箱', resetCode: '邮箱验证码', sendCode: '获取验证码', newPassword: '新密码', confirmPassword: '确认新密码', resetSubmit: '确认修改并返回登录',
    resetCodePlaceholder: '演示验证码：123456', newPasswordPlaceholder: '至少 8 位，包含字母和数字', confirmPasswordPlaceholder: '再次输入新密码'
  },
  en: {
    welcome: 'WELCOME BACK', loginTitle: 'Sign in to TCO Workspace', loginSubtitle: 'Use your enterprise account to continue',
    account: 'Account', password: 'Password', forgot: 'Forgot password?', role: 'Sign in as', normalUser: 'Standard user',
    admin: 'Administrator', remember: 'Remember my account', loginButton: 'Sign in', demoTip: 'Demo credentials are pre-filled. Select Sign in to continue.',
    accountPlaceholder: 'Enter account / email', passwordPlaceholder: 'Enter password',
    enterprise: 'ENTERPRISE', heroEyebrow: 'Data-driven vehicle selection',
    heroTitle: 'See the true cost across<br>the <span>truck lifecycle</span>',
    heroText: 'Compare diesel and electric trucks with acquisition, energy, maintenance, tax and residual value data in one model.',
    benefit1: '<strong>6 dimensions</strong><span>Lifecycle cost breakdown</span>', benefit2: '<strong>Multi-vehicle</strong><span>One consistent methodology</span>', benefit3: '<strong>One-click report</strong><span>Professional results to share</span>',
    brandFooter: 'DX Auto · Digital business tools', securityFooter: 'Secure connection · Encrypted data', loginHelp: 'Trouble signing in?', contactAdmin: 'Contact administrator', copyright: '© 2026 Xiangjia · Privacy · Terms',
    resetTitle: 'Reset your password', resetSubtitle: 'Verify your enterprise email and set a new password', resetAccount: 'Enterprise account / email', resetCode: 'Verification code', sendCode: 'Send code', newPassword: 'New password', confirmPassword: 'Confirm new password', resetSubmit: 'Update password and return',
    resetCodePlaceholder: 'Demo code: 123456', newPasswordPlaceholder: 'At least 8 characters with letters and numbers', confirmPasswordPlaceholder: 'Enter new password again'
  }
};

const pageNames = {
  dashboard: '工作台总览', compare: 'TCO 对比评估', vehicles: '车型数据库',
  imports: '数据导入', reports: '评估方案', settings: '参数与设置'
};

const defaultVehicles = [
  { id: 'v-diesel-j7', name: '解放 J7 领航版', brand: '一汽解放', energy: 'diesel', drive: '6×4', spec: '560 马力', chassis: 32, body: 10.8, subsidy: 0, registration: 1.2, energyPrice: 7, consumption: 32.5, roadTax: 0.8, maintenance: 4.5, insuranceRate: 2.5, depreciation: [18, 14, 12, 10, 10] },
  { id: 'v-ev-homtruck', name: '远程 星瀚 H', brand: '远程', energy: 'electric', drive: '6×4', spec: '513 kWh', chassis: 52.8, body: 17, subsidy: 3, registration: 1.2, energyPrice: 1.05, consumption: 138, roadTax: 0.3, maintenance: 3.3, insuranceRate: 3, depreciation: [15, 12, 10, 8, 8] },
  { id: 'v-ev-sany', name: '三一 江山 SE-588', brand: '三一重卡', energy: 'electric', drive: '6×4', spec: '437 kWh', chassis: 50, body: 15.5, subsidy: 3, registration: 1.2, energyPrice: 1.05, consumption: 145, roadTax: 0.3, maintenance: 3.6, insuranceRate: 3, depreciation: [16, 13, 11, 9, 8] }
];

let vehicles = loadVehicles();
let vehicleLibrary = loadVehicleLibrary();
let reports = loadReports();
let selectedLibraryId = null;
let selectedVehicleIds = vehicles.map(vehicle => vehicle.id);
let currentLineageId = `lineage-${Date.now()}`;
let currentSchemeId = null;
let currentEditContext = 'comparison';
let pendingDeleteType = 'comparison';
let exportSourceScheme = null;
let pendingRecordId = null;

function loadVehicleLibrary() {
  try {
    const saved = JSON.parse(localStorage.getItem('tco-vehicle-library-v1'));
    if (Array.isArray(saved)) return saved.map(vehicle => ({ ...vehicle, currency: vehicle.currency || 'CNY' }));
  } catch (error) {}
  return defaultVehicles.map(vehicle => ({ ...vehicle, currency: 'CNY', depreciation: [...vehicle.depreciation] }));
}

function persistVehicleLibrary() {
  localStorage.setItem('tco-vehicle-library-v1', JSON.stringify(vehicleLibrary));
}

function loadReports() {
  try {
    const saved = JSON.parse(localStorage.getItem('tco-schemes-v1') || localStorage.getItem('tco-reports-v1'));
    if (Array.isArray(saved)) return saved.map(scheme => ({ ...scheme, lineageId: scheme.lineageId || `legacy-${scheme.id}`, version: scheme.version || 1, selectedVehicleIds: scheme.selectedVehicleIds || scheme.vehicles.map(vehicle => vehicle.id) }));
  } catch (error) {}
  return [];
}

function loadVehicles() {
  try {
    const saved = JSON.parse(localStorage.getItem('tco-vehicles-v3'));
    if (Array.isArray(saved) && saved.every(item => item.id && item.name && Array.isArray(item.depreciation))) return saved;
  } catch (error) {}
  return defaultVehicles.map(vehicle => ({ ...vehicle, currency: 'CNY', depreciation: [...vehicle.depreciation] }));
}

function persistVehicles() {
  localStorage.setItem('tco-vehicles-v3', JSON.stringify(vehicles));
}

function escapeHtml(value) {
  return String(value).replace(/[&<>'"]/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' })[char]);
}

function normalizeName(name) {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase();
}

function formatNumber(value, digits = 2) {
  return Number.isFinite(value) ? value.toLocaleString('zh-CN', { minimumFractionDigits: digits, maximumFractionDigits: digits }) : '—';
}

function energyName(vehicle) {
  return vehicle.energy === 'electric' ? '纯电动' : '柴油';
}

function energyUnit(vehicle) {
  return vehicle.energy === 'electric' ? 'kWh/100km' : 'L/100km';
}

function energyPriceUnit(vehicle, currency = currentCountry.currency) {
  return `${currency}/${vehicle.energy === 'electric' ? 'kWh' : 'L'}`;
}

function calculateVehicle(vehicle, settings = null) {
  const years = Number(settings?.years ?? $('#periodSelect').value);
  const mileage = Math.max(0, Number(settings?.mileage ?? $('#mileageInput').value) || 0);
  const initialValue = vehicle.chassis + vehicle.body;
  const acquisition = initialValue - vehicle.subsidy + vehicle.registration;
  const annualEnergy = vehicle.energyPrice * mileage * vehicle.consumption / 100 / 10000;
  let vehicleValue = initialValue;
  let cumulative = acquisition;
  let totalInsurance = 0;
  const yearly = [];

  for (let index = 0; index < years; index += 1) {
    const startValue = vehicleValue;
    const depreciationRate = vehicle.depreciation[Math.min(index, 4)] / 100;
    const insurance = startValue * vehicle.insuranceRate / 100;
    const usage = annualEnergy + insurance + vehicle.roadTax + vehicle.maintenance;
    cumulative += usage;
    totalInsurance += insurance;
    vehicleValue = startValue * (1 - depreciationRate);
    yearly.push({
      year: index + 1, startValue, depreciationRate, energy: annualEnergy, insurance,
      roadTax: vehicle.roadTax, maintenance: vehicle.maintenance, usage, cumulative,
      endValue: vehicleValue, net: cumulative - vehicleValue
    });
  }

  const totalEnergy = annualEnergy * years;
  const totalRoadTax = vehicle.roadTax * years;
  const totalMaintenance = vehicle.maintenance * years;
  const net = cumulative - vehicleValue;
  return {
    vehicle, years, mileage, initialValue, acquisition, annualEnergy, totalEnergy, totalInsurance,
    totalRoadTax, totalMaintenance, residual: vehicleValue, cumulative, net, yearly,
    perKm: mileage && years ? net * 10000 / (mileage * years) : 0,
    netAcquisition: acquisition - vehicleValue,
    other: totalInsurance + totalRoadTax
  };
}

function getAllResults() {
  return vehicles.map(calculateVehicle);
}

function getResults() {
  return vehicles.filter(vehicle => selectedVehicleIds.includes(vehicle.id)).map(calculateVehicle);
}

function getSchemeVehicles(scheme) {
  const selected = scheme.selectedVehicleIds || scheme.vehicles.map(vehicle => vehicle.id);
  return scheme.vehicles.filter(vehicle => selected.includes(vehicle.id));
}

function getSchemeResults(scheme) {
  return getSchemeVehicles(scheme).map(vehicle => calculateVehicle(vehicle, scheme));
}

function showToast(title, detail = '') {
  clearTimeout(toastTimer);
  $('#toast strong').textContent = title;
  $('#toast p').textContent = detail;
  $('#toast').classList.add('show');
  toastTimer = setTimeout(() => $('#toast').classList.remove('show'), 3200);
}

function applyLanguage(language) {
  const copy = translations[language];
  $$('[data-i18n]').forEach(element => {
    if (copy[element.dataset.i18n]) element.textContent = copy[element.dataset.i18n];
  });
  $$('[data-i18n-html]').forEach(element => {
    if (copy[element.dataset.i18nHtml]) element.innerHTML = copy[element.dataset.i18nHtml];
  });
  $('#username').placeholder = copy.accountPlaceholder;
  $('#password').placeholder = copy.passwordPlaceholder;
  $('#resetCode').placeholder = copy.resetCodePlaceholder;
  $('#newPassword').placeholder = copy.newPasswordPlaceholder;
  $('#confirmPassword').placeholder = copy.confirmPasswordPlaceholder;
  $$('.login-language-switch button').forEach(button => button.classList.toggle('active', button.dataset.lang === language));
  document.documentElement.lang = language === 'zh' ? 'zh-CN' : 'en';
}

$$('.login-language-switch button').forEach(button => button.addEventListener('click', () => applyLanguage(button.dataset.lang)));

$$('input[name="loginRole"]').forEach(input => input.addEventListener('change', () => {
  $$('.role-selector label').forEach(label => label.classList.toggle('selected', $('input', label).checked));
}));

$('.password-toggle').addEventListener('click', () => {
  const password = $('#password');
  password.type = password.type === 'password' ? 'text' : 'password';
});

$('#loginForm').addEventListener('submit', event => {
  event.preventDefault();
  const language = $('.login-language-switch button.active').dataset.lang;
  if (!$('#username').value.trim() || !$('#password').value.trim()) {
    showToast(language === 'zh' ? '请输入账号和密码' : 'Enter your account and password');
    return;
  }
  currentRole = $('input[name="loginRole"]:checked').value;
  const submitText = $('.login-submit span');
  submitText.textContent = language === 'zh' ? '正在安全登录…' : 'Signing in…';
  setTimeout(() => {
    loginView.classList.add('is-hidden');
    appView.classList.remove('is-hidden');
    submitText.textContent = translations[language].loginButton;
    applyRole();
    renderAll();
    window.scrollTo(0, 0);
    showToast('登录成功', `${currentRole === 'admin' ? '管理员' : '普通用户'} · ${currentCountry.name} · ${currentCountry.currency}`);
  }, 400);
});

function applyRole() {
  const isAdmin = currentRole === 'admin';
  $('#currentRoleText').textContent = isAdmin ? '企业管理员' : '普通用户';
  $('#currentUserName').textContent = isAdmin ? '陈管理员' : '陈经理';
  $('.nav-item[data-page="settings"]').classList.toggle('is-hidden', !isAdmin);
  if (!isAdmin && $('#page-settings').classList.contains('active')) navigateTo('compare');
}

$('#logoutBtn').addEventListener('click', () => {
  closeOverlays();
  appView.classList.add('is-hidden');
  loginView.classList.remove('is-hidden');
});

$('#forgotLink').addEventListener('click', event => {
  event.preventDefault();
  $('#resetAccount').value = $('#username').value;
  $('#resetError').classList.add('is-hidden');
  openOverlay($('#resetModal'));
});

$('#sendCodeBtn').addEventListener('click', () => {
  if (!$('#resetAccount').value.trim()) {
    showResetError('请先输入企业账号或邮箱。');
    return;
  }
  showToast('验证码已发送', '演示环境验证码为 123456。');
});

function showResetError(message) {
  $('#resetError').textContent = message;
  $('#resetError').classList.remove('is-hidden');
}

$('#resetForm').addEventListener('submit', event => {
  event.preventDefault();
  const password = $('#newPassword').value;
  if (!$('#resetAccount').value.includes('@')) return showResetError('请输入有效的企业邮箱。');
  if ($('#resetCode').value !== '123456') return showResetError('验证码不正确，演示验证码为 123456。');
  if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) return showResetError('新密码至少 8 位，且需同时包含字母和数字。');
  if (password !== $('#confirmPassword').value) return showResetError('两次输入的新密码不一致。');
  $('#password').value = password;
  closeOverlays();
  $('#resetForm').reset();
  showToast('密码修改成功', '请使用新密码登录工作台。');
});

function navigateTo(page) {
  if (page === 'settings' && currentRole !== 'admin') {
    showToast('需要管理员权限', '普通用户可正常使用车型对比、保存和报告导出功能。');
    return;
  }
  $$('.app-page').forEach(item => item.classList.toggle('active', item.id === `page-${page}`));
  $$('.nav-item').forEach(item => item.classList.toggle('active', item.dataset.page === page));
  $('#breadcrumbCurrent').textContent = pageNames[page];
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

$$('.nav-item').forEach(item => item.addEventListener('click', () => navigateTo(item.dataset.page)));
$$('.quick-new').forEach(item => item.addEventListener('click', () => navigateTo('compare')));

function startNewScenario() {
  vehicles = [];
  selectedVehicleIds = [];
  currentLineageId = `lineage-${Date.now()}`;
  currentSchemeId = null;
  selectedYearlyId = null;
  persistVehicles();
  $('#scenarioName').value = '';
  $('#scenarioName').placeholder = '请输入新评估方案名称';
  $('#periodSelect').value = '5';
  $('#mileageInput').value = '100000';
  navigateTo('compare');
  renderAll();
  showToast('已创建空白评估方案', '请重新添加车型并填写参数；车型库和历史报告不受影响。');
}

$('#newScenarioBtn').addEventListener('click', startNewScenario);
$('#dashboardNewScenario').addEventListener('click', startNewScenario);
$('#viewAllReports').addEventListener('click', () => navigateTo('reports'));

function openOverlay(element) {
  closeOverlays();
  backdrop.classList.remove('is-hidden');
  element.classList.remove('is-hidden');
  document.body.style.overflow = 'hidden';
}

function closeOverlays() {
  backdrop.classList.add('is-hidden');
  $$('.modal, .edit-drawer').forEach(element => element.classList.add('is-hidden'));
  document.body.style.overflow = '';
}

function openVehicleModal() {
  $('#vehicleFormError').classList.add('is-hidden');
  switchSource('library');
  renderLibraryResults();
  renderAiVehicleOptions();
  openOverlay(vehicleModal);
}

$$('.open-add-vehicle').forEach(button => button.addEventListener('click', openVehicleModal));
$$('.open-import').forEach(button => button.addEventListener('click', () => {
  openVehicleModal();
  switchSource('file');
}));
function openExportModal() {
  $$('.export-section-options input').forEach(input => { input.checked = input.value === 'overview'; });
  $('#exportPageEstimate').textContent = '预计生成 1 页 · 报告包含企业标识、数据日期与计算口径';
  openOverlay(exportModal);
}

$('#exportBtn').addEventListener('click', () => {
  exportSourceScheme = null;
  openExportModal();
});
$$('.quick-export').forEach(button => button.addEventListener('click', openReportSchemePicker));

let selectedReportSchemeId = null;
function openReportSchemePicker() {
  selectedReportSchemeId = null;
  $('#reportSchemeSearch').value = '';
  $('#reportSchemeError').classList.add('is-hidden');
  renderReportSchemeList();
  openOverlay($('#reportSchemeModal'));
}

function renderReportSchemeList() {
  const query = $('#reportSchemeSearch').value.trim().toLocaleLowerCase();
  const matches = reports.filter(scheme => scheme.name.toLocaleLowerCase().includes(query));
  $('#reportSchemeList').innerHTML = matches.length ? matches.map(scheme => `<button class="selection-item ${scheme.id === selectedReportSchemeId ? 'selected' : ''}" data-id="${scheme.id}"><span><strong>${escapeHtml(scheme.name)}</strong><small>V${scheme.version} · ${getSchemeVehicles(scheme).length} 款对比车型 · ${scheme.currency}</small></span>${scheme.id === selectedReportSchemeId ? '<svg><use href="#i-check"/></svg>' : ''}</button>`).join('') : '<div class="library-empty">未找到已保存方案，请先在 TCO 对比评估中保存。</div>';
}

$('#reportSchemeSearch').addEventListener('input', renderReportSchemeList);
$('#reportSchemeList').addEventListener('click', event => {
  const item = event.target.closest('[data-id]');
  if (!item) return;
  selectedReportSchemeId = item.dataset.id;
  renderReportSchemeList();
});

$('#confirmReportScheme').addEventListener('click', () => {
  const scheme = reports.find(item => item.id === selectedReportSchemeId);
  if (!scheme) {
    $('#reportSchemeError').textContent = '请选择一个评估方案后再进入导出设置。';
    $('#reportSchemeError').classList.remove('is-hidden');
    return;
  }
  exportSourceScheme = scheme;
  openExportModal();
});
$$('.modal-close, .drawer-close').forEach(button => button.addEventListener('click', closeOverlays));
backdrop.addEventListener('click', closeOverlays);

$('#countrySelect').addEventListener('change', event => {
  currentCountry = countries[event.target.value];
  $('#currencyBadge').textContent = currentCountry.currency;
  $('#scenarioCurrency').textContent = `${currentCountry.currency} · ${currentCountry.currencyName}`;
  $$('.manual-currency').forEach(element => element.textContent = `金额单位：万 ${currentCountry.currency}`);
  renderAll();
  showToast(`已切换至${currentCountry.name}`, `方案货币已切换为 ${currentCountry.currencyName}（${currentCountry.currency}），金额不做汇率换算。`);
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeOverlays();
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k' && !appView.classList.contains('is-hidden')) {
    event.preventDefault();
    $('.global-search input').focus();
  }
});

function switchSource(source) {
  $$('.modal-source-tabs button').forEach(button => button.classList.toggle('active', button.dataset.source === source));
  $$('.source-panel').forEach(panel => panel.classList.toggle('active', panel.id === `source-${source}`));
  $('#vehicleFormError').classList.add('is-hidden');
  const labels = { library: '调取选中车型', file: '导入并计算 TCO', manual: '添加并计算 TCO', ai: '完成校验' };
  $('#confirmAddVehicle span').textContent = labels[source];
  if (source === 'library') renderLibraryResults();
  if (source === 'ai') renderAiVehicleOptions();
}

$$('.modal-source-tabs button').forEach(button => button.addEventListener('click', () => switchSource(button.dataset.source)));

function renderLibraryResults() {
  const query = ($('#librarySearchInput').value || '').trim().toLocaleLowerCase();
  const matches = vehicleLibrary.filter(vehicle => `${vehicle.brand} ${vehicle.name}`.toLocaleLowerCase().includes(query));
  if (!matches.find(vehicle => vehicle.id === selectedLibraryId)) selectedLibraryId = matches[0]?.id || null;
  $('#libraryResults').innerHTML = matches.length ? matches.map(vehicle => `<button class="library-result ${vehicle.id === selectedLibraryId ? 'selected' : ''}" data-id="${vehicle.id}"><span><svg><use href="#i-truck"/></svg></span><div><strong>${escapeHtml(vehicle.name)}</strong><p>${escapeHtml(vehicle.brand)} · ${energyName(vehicle)} · ${formatNumber(vehicle.chassis + vehicle.body)} 万 ${vehicle.currency || 'CNY'}</p></div>${vehicle.id === selectedLibraryId ? '<svg><use href="#i-check"/></svg>' : ''}</button>`).join('') : '<div class="library-empty">未找到匹配车型，请更换关键词或先录入车型库。</div>';
}

$('#librarySearchInput').addEventListener('input', renderLibraryResults);
$('#searchLibraryBtn').addEventListener('click', renderLibraryResults);
$('#libraryResults').addEventListener('click', event => {
  const button = event.target.closest('.library-result');
  if (!button) return;
  selectedLibraryId = button.dataset.id;
  renderLibraryResults();
});

function renderAiVehicleOptions() {
  const select = $('#aiVehicleSelect');
  select.innerHTML = vehicles.length ? vehicles.map(vehicle => `<option value="${vehicle.id}">${escapeHtml(vehicle.name)}</option>`).join('') : '<option value="">暂无待校验车型</option>';
  updateAiPrompt();
}

function updateAiPrompt() {
  const vehicle = vehicles.find(item => item.id === $('#aiVehicleSelect').value);
  if (!vehicle) {
    $('#aiPrompt').value = '请先在当前方案中手动录入或导入车型，再进行 AI 参数校验。';
    return;
  }
  $('#aiPrompt').value = `请联网校验以下卡车 TCO 参数的合理性，并按“参数 / 当前值 / 合理范围 / 建议 / 数据来源”反馈：\n车型：${vehicle.name}\n能源类型：${energyName(vehicle)}\n国家或地区：${currentCountry.name}\n二类底盘购置成本：${vehicle.chassis} 万 ${currentCountry.currency}\n上装购置成本：${vehicle.body} 万 ${currentCountry.currency}\n政府购车补贴：${vehicle.subsidy} 万 ${currentCountry.currency}\n上牌费用：${vehicle.registration} 万 ${currentCountry.currency}\n${vehicle.energy === 'electric' ? '充电价格' : '燃油价格'}：${vehicle.energyPrice} ${energyPriceUnit(vehicle)}\n${vehicle.energy === 'electric' ? '每百公里电耗' : '每百公里油耗'}：${vehicle.consumption} ${energyUnit(vehicle)}\n每年路税：${vehicle.roadTax} 万 ${currentCountry.currency}\n每年保养费用：${vehicle.maintenance} 万 ${currentCountry.currency}\n保险费率：${vehicle.insuranceRate}%\n5 年折损率：${vehicle.depreciation.join('% / ')}%`;
}

$('#aiVehicleSelect').addEventListener('change', updateAiPrompt);
$('#copyAiPrompt').addEventListener('click', async () => {
  const prompt = $('#aiPrompt');
  try {
    await navigator.clipboard.writeText(prompt.value);
  } catch (error) {
    prompt.focus();
    prompt.select();
    document.execCommand('copy');
  }
  showToast('参数与校验指令已复制', '可粘贴到电脑已安装的 AI 工具中进行联网校验。');
});

$('#runAiCheck').addEventListener('click', () => {
  const vehicle = vehicles.find(item => item.id === $('#aiVehicleSelect').value);
  if (!vehicle) {
    showToast('暂无待校验参数', '请先添加或导入一款车型。');
    return;
  }
  const suggestions = [];
  if (vehicle.energy === 'electric' && (vehicle.consumption < 80 || vehicle.consumption > 220)) suggestions.push('百公里电耗偏离常见重卡参考区间，建议核对工况与载重。');
  if (vehicle.energy === 'diesel' && (vehicle.consumption < 20 || vehicle.consumption > 50)) suggestions.push('百公里油耗偏离常见重卡参考区间，建议核对工况与载重。');
  if (vehicle.subsidy > vehicle.chassis + vehicle.body) suggestions.push('政府补贴高于车辆初始价值，请重点复核。');
  if (vehicle.insuranceRate <= 0 || vehicle.insuranceRate > 10) suggestions.push('保险费率可能异常，建议核对当地报价。');
  if (!suggestions.length) suggestions.push('已完成的本地规则预检未发现明显异常；能耗、保险和补贴仍建议由本机 AI 联网复核。');
  $('#aiFeedback').innerHTML = `<strong>参数预检反馈</strong><p>${suggestions.join('<br>')}</p><p>本机 AI 调用接口已预留，正式接入后可在此返回带来源的完整校验建议。</p>`;
});

function showFormError(message) {
  $('#vehicleFormError').textContent = message;
  $('#vehicleFormError').classList.remove('is-hidden');
}

function duplicateVehicle(name, excludedId = null) {
  return vehicles.some(vehicle => vehicle.id !== excludedId && normalizeName(vehicle.name) === normalizeName(name));
}

$('#manualEnergy').addEventListener('change', event => {
  const electric = event.target.value === 'electric';
  $('#manualInsurance').value = electric ? 3 : 2.5;
  $('#manualEnergyPrice').value = electric ? 1.05 : 7;
  $('#manualConsumption').value = electric ? 138 : 32.5;
});

function numberValue(selector) {
  return Math.max(0, Number($(selector).value) || 0);
}

function missingInputFields(fieldMap) {
  return Object.entries(fieldMap).filter(([id]) => {
    const input = document.getElementById(id);
    return !input || String(input.value).trim() === '';
  }).map(([, label]) => label);
}

const manualRequiredFields = {
  manualBrand: '车辆品牌', manualName: '车型名称', manualChassis: '二类底盘购置成本', manualBody: '上装购置成本',
  manualSubsidy: '政府购车补贴', manualRegistration: '上牌费用', manualEnergyPrice: '燃油或充电价格',
  manualConsumption: '每百公里电耗或油耗', manualRoadTax: '每年路税', manualMaintenance: '每年保养费用',
  manualInsurance: '保险费率', manualDep1: '第1年折损率', manualDep2: '第2年折损率', manualDep3: '第3年折损率',
  manualDep4: '第4年折损率', manualDep5: '第5年折损率'
};

function collectManualVehicle() {
  const missing = missingInputFields(manualRequiredFields);
  if (missing.length) {
    showFormError(`以下必填参数未填写：${missing.join('、')}。`);
    return null;
  }
  const brand = $('#manualBrand').value.trim();
  const model = $('#manualName').value.trim();
  if (!brand || !model) {
    showFormError('请填写车辆品牌和车型名称。');
    return null;
  }
  return {
    id: `v-${Date.now()}`, name: `${brand} ${model}`.replace(/\s+/g, ' '), brand,
    currency: currentCountry.currency,
    energy: $('#manualEnergy').value, drive: $('#manualDrive').value, spec: '自定义车型',
    chassis: numberValue('#manualChassis'), body: numberValue('#manualBody'), subsidy: numberValue('#manualSubsidy'),
    registration: numberValue('#manualRegistration'), energyPrice: numberValue('#manualEnergyPrice'),
    consumption: numberValue('#manualConsumption'), roadTax: numberValue('#manualRoadTax'),
    maintenance: numberValue('#manualMaintenance'), insuranceRate: numberValue('#manualInsurance'),
    depreciation: [1, 2, 3, 4, 5].map(year => numberValue(`#manualDep${year}`))
  };
}

let pendingImportVehicles = [];
$('#confirmAddVehicle').addEventListener('click', () => {
  const source = $('.modal-source-tabs button.active').dataset.source;
  if (source === 'ai') {
    closeOverlays();
    return;
  }
  if (vehicles.length >= 5) {
    showFormError('每个方案最多对比 5 款车型，请先移除一款车型。');
    return;
  }
  if (source === 'file') {
    if (!pendingImportVehicles.length) {
      showFormError('请先选择并通过必填校验的 CSV 或 JSON 文件。');
      return;
    }
    if (vehicles.length + pendingImportVehicles.length > 5) {
      showFormError('导入后车型数量超过 5 款，请减少文件中的车型或移除当前车型。');
      return;
    }
    const names = new Set(vehicles.map(vehicle => normalizeName(vehicle.name)));
    for (const imported of pendingImportVehicles) {
      const normalized = normalizeName(imported.name);
      if (names.has(normalized)) {
        showFormError(`车型“${imported.name}”重复，导入已取消。`);
        return;
      }
      if (imported.currency !== currentCountry.currency) {
        showFormError(`车型“${imported.name}”货币为 ${imported.currency}，与当前方案 ${currentCountry.currency} 不一致。`);
        return;
      }
      names.add(normalized);
    }
    pendingImportVehicles.forEach(imported => {
      const vehicle = { ...imported, id: `v-${Date.now()}-${Math.random().toString(16).slice(2)}`, depreciation: [...imported.depreciation] };
      vehicles.push(vehicle);
      selectedVehicleIds.push(vehicle.id);
    });
    persistVehicles();
    closeOverlays();
    navigateTo('compare');
    renderAll();
    showToast('车型参数导入成功', `已导入 ${pendingImportVehicles.length} 款车型，全部必填参数校验通过。`);
    pendingImportVehicles = [];
    return;
  }
  let vehicle;
  if (source === 'manual') {
    vehicle = collectManualVehicle();
    if (!vehicle) return;
  } else {
    const selected = vehicleLibrary.find(item => item.id === selectedLibraryId);
    if (!selected) {
      showFormError('请先查询并选择一款已录入车型。');
      return;
    }
    if (vehicles.length && (selected.currency || 'CNY') !== currentCountry.currency) {
      showFormError(`该车型存档货币为 ${selected.currency || 'CNY'}，与当前方案 ${currentCountry.currency} 不一致。`);
      return;
    }
    if (!vehicles.length && selected.currency && selected.currency !== currentCountry.currency) {
      const countryEntry = Object.entries(countries).find(([, country]) => country.currency === selected.currency);
      if (countryEntry) {
        $('#countrySelect').value = countryEntry[0];
        currentCountry = countryEntry[1];
        $('#currencyBadge').textContent = currentCountry.currency;
      }
    }
    vehicle = { ...selected, id: `v-${Date.now()}`, depreciation: [...selected.depreciation] };
  }
  if (duplicateVehicle(vehicle.name)) {
    showFormError(`车型“${vehicle.name}”已存在，不允许重复录入。请修改车型名称或编辑已有车型。`);
    return;
  }
  vehicles.push(vehicle);
  selectedVehicleIds.push(vehicle.id);
  selectedYearlyId = vehicle.id;
  persistVehicles();
  closeOverlays();
  navigateTo('compare');
  renderAll();
  showToast('车型已添加', `${vehicle.name} 已加入方案，TCO 已自动计算。`);
});

vehicleCards.addEventListener('click', event => {
  const addButton = event.target.closest('#addVehicleBtn');
  const editButton = event.target.closest('.edit-vehicle-btn');
  const recordButton = event.target.closest('.record-vehicle-btn');
  const deleteButton = event.target.closest('.delete-vehicle-btn');
  if (addButton) {
    if (vehicles.length >= 5) showToast('最多可添加 5 款车型', '请先移除一款车型后再添加。');
    else openVehicleModal();
  }
  if (editButton) openEditDrawer(editButton.dataset.id);
  if (recordButton) openRecordConfirmation(recordButton.dataset.id);
  if (deleteButton) {
    const vehicle = vehicles.find(item => item.id === deleteButton.dataset.id);
    if (!vehicle) return;
    pendingDeleteType = 'comparison';
    pendingDeleteId = vehicle.id;
    $('#deleteModalTitle').textContent = '移除对比车型';
    $('#deleteModalDescription').textContent = '车型将从当前方案移除，可在重新添加后恢复。';
    $('#deleteVehicleName').textContent = vehicle.name;
    openOverlay($('#deleteModal'));
  }
});

function openRecordConfirmation(id) {
  const vehicle = vehicles.find(item => item.id === id);
  if (!vehicle) return;
  pendingRecordId = id;
  $('#recordVehicleName').textContent = vehicle.name;
  openOverlay($('#recordModal'));
}

$('#confirmRecordVehicle').addEventListener('click', () => {
  const vehicle = vehicles.find(item => item.id === pendingRecordId);
  if (!vehicle) return;
  if (vehicleLibrary.some(item => normalizeName(item.name) === normalizeName(vehicle.name))) {
    closeOverlays();
    showToast('车型库中已存在同名车型', '不会重复录入；可在车型库中直接调取已有参数。');
    return;
  }
  vehicleLibrary.push({ ...vehicle, id: `library-${Date.now()}`, depreciation: [...vehicle.depreciation] });
  persistVehicleLibrary();
  pendingRecordId = null;
  closeOverlays();
  renderDatabase();
  renderDashboard();
  showToast('车型已录入车型库', `${vehicle.name} 可在后续方案中查询并直接调取。`);
});

$('#confirmDelete').addEventListener('click', () => {
  if (pendingDeleteType === 'scheme') {
    const scheme = reports.find(item => item.id === pendingDeleteId);
    reports = reports.filter(item => item.id !== pendingDeleteId);
    localStorage.setItem('tco-schemes-v1', JSON.stringify(reports));
    if (currentSchemeId === pendingDeleteId) currentSchemeId = null;
    closeOverlays();
    renderReports();
    showToast('评估方案已删除', scheme?.name || '该方案');
  } else if (pendingDeleteType === 'library') {
    const vehicle = vehicleLibrary.find(item => item.id === pendingDeleteId);
    vehicleLibrary = vehicleLibrary.filter(item => item.id !== pendingDeleteId);
    persistVehicleLibrary();
    closeOverlays();
    renderAll();
    showToast('车型库记录已删除', vehicle?.name || '该车型');
  } else {
    const vehicle = vehicles.find(item => item.id === pendingDeleteId);
    vehicles = vehicles.filter(item => item.id !== pendingDeleteId);
    selectedVehicleIds = selectedVehicleIds.filter(id => id !== pendingDeleteId);
    if (selectedYearlyId === pendingDeleteId) selectedYearlyId = vehicles[0]?.id || null;
    persistVehicles();
    closeOverlays();
    renderAll();
    showToast('车型已移除', `${vehicle?.name || '该车型'} 已从当前方案删除。`);
  }
  pendingDeleteId = null;
});

function field(label, id, value, unit = '', step = '0.01') {
  return `<label>${label}<div class="unit-input bordered-input"><input id="${id}" type="number" min="0" step="${step}" value="${value}"><span>${unit}</span></div></label>`;
}

function openEditDrawer(id, context = 'comparison') {
  currentEditContext = context;
  const collection = context === 'library' ? vehicleLibrary : vehicles;
  const vehicle = collection.find(item => item.id === id);
  if (!vehicle) return;
  const vehicleCurrency = vehicle.currency || currentCountry.currency;
  const vehicleMoneyUnit = `万 ${vehicleCurrency}`;
  currentEditId = id;
  $('#editDrawerTitle').textContent = vehicle.name;
  $('#editDrawerContent').innerHTML = `
    <div id="editFormError" class="form-error is-hidden"></div>
    <div class="drawer-section"><h3>车辆信息</h3><label>车型名称<input id="editName" class="text-input" value="${escapeHtml(vehicle.name)}"></label><label>能源类型<div class="select-wrap bordered-input"><select id="editEnergy"><option value="electric" ${vehicle.energy === 'electric' ? 'selected' : ''}>纯电动</option><option value="diesel" ${vehicle.energy === 'diesel' ? 'selected' : ''}>柴油</option></select><svg><use href="#i-down"/></svg></div></label></div>
    <div class="drawer-section"><h3>购置成本 <span class="drawer-unit">万 ${vehicleCurrency}</span></h3>${field('二类底盘购置成本', 'editChassis', vehicle.chassis, vehicleMoneyUnit)}${field('上装购置成本', 'editBody', vehicle.body, vehicleMoneyUnit)}<div class="drawer-two-cols">${field('政府购车补贴', 'editSubsidy', vehicle.subsidy, vehicleMoneyUnit)}${field('上牌费用', 'editRegistration', vehicle.registration, vehicleMoneyUnit)}</div></div>
    <div class="drawer-section"><h3>能源与年度使用</h3><label><span id="editEnergyPriceLabel">${vehicle.energy === 'electric' ? '充电价格' : '燃油价格'}</span><div class="unit-input bordered-input"><input id="editEnergyPrice" type="number" min="0" step="0.01" value="${vehicle.energyPrice}"><span id="editEnergyPriceUnit">${energyPriceUnit(vehicle, vehicleCurrency)}</span></div></label><label><span id="editConsumptionLabel">${vehicle.energy === 'electric' ? '每百公里电耗' : '每百公里油耗'}</span><div class="unit-input bordered-input"><input id="editConsumption" type="number" min="0" step="0.1" value="${vehicle.consumption}"><span id="editConsumptionUnit">${energyUnit(vehicle)}</span></div></label><div class="drawer-two-cols">${field('每年路税', 'editRoadTax', vehicle.roadTax, vehicleMoneyUnit)}${field('每年保养费用', 'editMaintenance', vehicle.maintenance, vehicleMoneyUnit)}</div>${field('保险费率（按当年期初车辆价值）', 'editInsurance', vehicle.insuranceRate, '%', '0.1')}</div>
    <div class="drawer-section"><h3>5 年折损率目标</h3><p class="drawer-help">每年按上一年剩余价值折损，第 6、7 年沿用第 5 年折损率。</p><div class="depreciation-inputs edit-depreciation">${vehicle.depreciation.map((rate, index) => `<label>第 ${index + 1} 年<input id="editDep${index + 1}" type="number" min="0" max="100" value="${rate}"><span>%</span></label>`).join('')}</div></div>`;
  $('#recordVehicleFromDrawer').classList.toggle('is-hidden', context === 'library');
  openOverlay(editDrawer);
}

$('#editDrawerContent').addEventListener('change', event => {
  if (event.target.id !== 'editEnergy') return;
  const electric = event.target.value === 'electric';
  $('#editInsurance').value = electric ? 3 : 2.5;
  $('#editEnergyPrice').value = electric ? 1.05 : 7;
  $('#editConsumption').value = electric ? 138 : 32.5;
  $('#editEnergyPriceLabel').textContent = electric ? '充电价格' : '燃油价格';
  $('#editConsumptionLabel').textContent = electric ? '每百公里电耗' : '每百公里油耗';
  const editing = (currentEditContext === 'library' ? vehicleLibrary : vehicles).find(item => item.id === currentEditId);
  $('#editEnergyPriceUnit').textContent = `${editing?.currency || currentCountry.currency}/${electric ? 'kWh' : 'L'}`;
  $('#editConsumptionUnit').textContent = electric ? 'kWh/100km' : 'L/100km';
});

function saveVehicleEdits() {
  const vehicle = vehicles.find(item => item.id === currentEditId);
  const collection = currentEditContext === 'library' ? vehicleLibrary : vehicles;
  const editedVehicle = collection.find(item => item.id === currentEditId);
  if (!editedVehicle) return false;
  const missing = missingInputFields({
    editName: '车型名称', editChassis: '二类底盘购置成本', editBody: '上装购置成本', editSubsidy: '政府购车补贴',
    editRegistration: '上牌费用', editEnergyPrice: '能源价格', editConsumption: '每百公里能耗',
    editRoadTax: '每年路税', editMaintenance: '每年保养费用', editInsurance: '保险费率',
    editDep1: '第1年折损率', editDep2: '第2年折损率', editDep3: '第3年折损率', editDep4: '第4年折损率', editDep5: '第5年折损率'
  });
  if (missing.length) {
    showEditError(`以下必填参数未填写：${missing.join('、')}。`);
    return false;
  }
  const name = $('#editName').value.trim().replace(/\s+/g, ' ');
  if (!name) {
    showEditError('车型名称不能为空。');
    return false;
  }
  if (collection.some(item => item.id !== editedVehicle.id && normalizeName(item.name) === normalizeName(name))) {
    showEditError(`车型“${name}”已存在，请使用不同名称。`);
    return false;
  }
  Object.assign(editedVehicle, {
    name, energy: $('#editEnergy').value, chassis: numberValue('#editChassis'), body: numberValue('#editBody'),
    subsidy: numberValue('#editSubsidy'), registration: numberValue('#editRegistration'),
    energyPrice: numberValue('#editEnergyPrice'), consumption: numberValue('#editConsumption'),
    roadTax: numberValue('#editRoadTax'), maintenance: numberValue('#editMaintenance'),
    insuranceRate: numberValue('#editInsurance'), depreciation: [1, 2, 3, 4, 5].map(year => Math.min(100, numberValue(`#editDep${year}`)))
  });
  if (currentEditContext === 'library') persistVehicleLibrary();
  else persistVehicles();
  renderAll();
  return true;
}

$('#saveVehicleParams').addEventListener('click', () => {
  if (!saveVehicleEdits()) return;
  closeOverlays();
  showToast('参数已更新', '年度成本、残值和对比结果已重新计算。');
});

$('#recordVehicleFromDrawer').addEventListener('click', () => {
  if (!saveVehicleEdits()) return;
  openRecordConfirmation(currentEditId);
});

function showEditError(message) {
  $('#editFormError').textContent = message;
  $('#editFormError').classList.remove('is-hidden');
}

function renderAll() {
  const results = getResults();
  const best = results.length ? results.reduce((current, result) => result.net < current.net ? result : current) : null;
  $('#vehicleCount').textContent = vehicles.length;
  $('#unitNote').textContent = `金额单位：万 ${currentCountry.currency}`;
  $('#scenarioCurrency').textContent = `${currentCountry.currency} · ${currentCountry.currencyName}`;
  renderVehicleCards(getAllResults(), best);
  renderSummary(results, best);
  renderCostChart(results, best);
  renderDonut(best);
  renderCostTable(results, best);
  renderParameterTable(results, best);
  renderYearly(results);
  renderDatabase();
  renderDashboard();
}

function isVehicleStored(vehicle) {
  const keys = ['name', 'energy', 'chassis', 'body', 'subsidy', 'registration', 'energyPrice', 'consumption', 'roadTax', 'maintenance', 'insuranceRate', 'depreciation'];
  return vehicleLibrary.some(stored => (stored.currency || 'CNY') === (vehicle.currency || currentCountry.currency) && keys.every(key => key === 'name' ? normalizeName(stored.name) === normalizeName(vehicle.name) : JSON.stringify(stored[key]) === JSON.stringify(vehicle[key])));
}

function renderVehicleCards(results, best) {
  vehicleCards.innerHTML = results.map(({ vehicle, initialValue }) => `
    <article class="vehicle-card ${selectedVehicleIds.includes(vehicle.id) ? 'selected' : 'not-selected'} ${best?.vehicle.id === vehicle.id ? 'recommended' : ''}">
      ${best?.vehicle.id === vehicle.id ? '<div class="recommend-ribbon"><svg><use href="#i-spark"/></svg>净 TCO 最优</div>' : ''}
      ${selectedVehicleIds.includes(vehicle.id) ? '' : '<div class="not-comparing-label">未参与对比</div>'}
      <div class="vehicle-color-bar ${vehicle.energy === 'electric' ? 'electric' : 'diesel'}"></div>
      <div class="vehicle-card-top"><span class="energy-tag ${vehicle.energy === 'electric' ? 'electric' : 'diesel'}"><i></i>${energyName(vehicle)}</span><div class="vehicle-actions"><button class="icon-btn small edit-vehicle-btn" data-id="${vehicle.id}" title="编辑参数"><svg><use href="#i-edit"/></svg></button><button class="icon-btn small delete-vehicle-btn" data-id="${vehicle.id}" title="移除车型"><svg><use href="#i-trash"/></svg></button></div></div>
      <h3>${escapeHtml(vehicle.name)}</h3><p class="vehicle-model">${vehicle.drive} 牵引车 · ${escapeHtml(vehicle.spec)}</p>
      <div class="vehicle-metrics"><div><span>底盘 + 上装</span><strong>${formatNumber(initialValue)} <small>万 ${currentCountry.currency}</small></strong></div><div><span>百公里能耗</span><strong>${vehicle.consumption} <small>${energyUnit(vehicle)}</small></strong></div></div>
      <div class="vehicle-card-footer"><span class="library-status ${isVehicleStored(vehicle) ? 'stored' : 'not-stored'}"><svg><use href="#i-${isVehicleStored(vehicle) ? 'check' : 'save'}"/></svg>${isVehicleStored(vehicle) ? '已存至车型库' : '未存至车型库'}</span><button class="record-vehicle-btn" data-id="${vehicle.id}"><svg><use href="#i-save"/></svg>录入车型库</button></div>
    </article>`).join('') + `<button id="addVehicleBtn" class="add-vehicle-card"><span><svg><use href="#i-plus"/></svg></span><strong>添加对比车型</strong><small>${vehicles.length}/5 · 车型库 / AI 校验 / 导入 / 手动</small></button>`;
}

function renderSummary(results, best) {
  const years = Number($('#periodSelect').value);
  const mileage = Number($('#mileageInput').value) || 0;
  $('#bestPeriodLabel').textContent = `${years} 年净持有成本最优`;
  $('#totalMileageText').textContent = `按 ${years} 年累计 ${formatNumber(years * mileage / 10000, 1)} 万公里测算`;
  if (!best) {
    $('#bestTotal').innerHTML = `— <small class="money-unit">${moneyUnit()}</small>`;
    $('#bestKm').innerHTML = `— <small>${currentCountry.currency} / km</small>`;
    $('#bestEnergy').innerHTML = `— <small>${moneyUnit()}</small>`;
    $('#bestResidual').innerHTML = `— <small>${moneyUnit()}</small>`;
    $('#bestVehicleText').textContent = '请添加至少一款车型';
    $('#bestEnergyText').textContent = '能源价格 × 里程 × 百公里能耗';
    $('#bestResidualText').textContent = '按逐年折损目标计算';
    $('#insightText').textContent = '添加车型后自动生成评估结论。';
    return;
  }
  const highest = results.reduce((current, result) => result.net > current.net ? result : current);
  const saving = highest.net - best.net;
  $('#bestTotal').innerHTML = `${formatNumber(best.net)} <small class="money-unit">${moneyUnit()}</small>`;
  $('#bestKm').innerHTML = `${formatNumber(best.perKm)} <small>${currentCountry.currency} / km</small>`;
  $('#bestEnergy').innerHTML = `${formatNumber(best.totalEnergy)} <small class="money-unit">${moneyUnit()}</small>`;
  $('#bestResidual').innerHTML = `${formatNumber(best.residual)} <small class="money-unit">${moneyUnit()}</small>`;
  $('#bestVehicleText').innerHTML = `${escapeHtml(best.vehicle.name)} <span>较最高成本车型节省 <b>${formatNumber(saving)} ${moneyUnit()}</b></span>`;
  $('#bestEnergyText').textContent = `${formatNumber(best.annualEnergy)} ${moneyUnit()} / 年`;
  $('#bestResidualText').textContent = `期末价值占初始车辆价值 ${formatNumber(best.residual / best.initialValue * 100, 1)}%`;
  $('#insightText').textContent = `在当前统一方案下，${best.vehicle.name} 的 ${years} 年净持有成本最低，为 ${formatNumber(best.net)} ${moneyUnit()}；累计持有成本为 ${formatNumber(best.cumulative)} ${moneyUnit()}，期末残值抵扣 ${formatNumber(best.residual)} ${moneyUnit()}。`;
}

function renderCostChart(results, best) {
  if (!results.length) {
    $('#stackedChart').innerHTML = '<div class="chart-empty">添加车型后显示成本构成图</div>';
    return;
  }
  const maxValue = Math.max(...results.map(result => result.net), 1);
  const axisMax = Math.ceil(maxValue / 50) * 50;
  const columns = results.map(result => {
    const components = [Math.max(0, result.netAcquisition), result.totalEnergy, result.totalMaintenance, result.other];
    return `<div class="stacked-column ${best?.vehicle.id === result.vehicle.id ? 'best' : ''}"><span class="column-total">${formatNumber(result.net)}</span><div class="stacked-bar"><i class="bar-other" style="height:${components[3] / axisMax * 100}%"></i><i class="bar-maintenance" style="height:${components[2] / axisMax * 100}%"></i><i class="bar-energy" style="height:${components[1] / axisMax * 100}%"></i><i class="bar-purchase" style="height:${components[0] / axisMax * 100}%"></i></div><strong>${escapeHtml(result.vehicle.name)} ${best?.vehicle.id === result.vehicle.id ? '<b>最优</b>' : ''}</strong><span>${energyName(result.vehicle)}</span></div>`;
  }).join('');
  $('#stackedChart').innerHTML = `<div class="chart-y-axis"><span>${axisMax} 万</span><span>${formatNumber(axisMax * 2 / 3, 0)} 万</span><span>${formatNumber(axisMax / 3, 0)} 万</span><span>0</span></div><div class="chart-plot"><i class="grid-line line-1"></i><i class="grid-line line-2"></i><i class="grid-line line-3"></i>${columns}</div>`;
}

function renderDonut(best) {
  if (!best) {
    $('#donutSubtitle').textContent = '—';
    $('#donutChart').style.background = '#e8eef2';
    $('#donutChart strong').textContent = '—';
    $('#donutLegend').innerHTML = '';
    return;
  }
  const components = [
    { name: '净购置成本', value: Math.max(0, best.netAcquisition), color: '#3977a8', className: 'legend-purchase' },
    { name: '能源成本', value: best.totalEnergy, color: '#35b69a', className: 'legend-energy' },
    { name: '保养费用', value: best.totalMaintenance, color: '#e4ad57', className: 'legend-maintenance' },
    { name: '路税及保险', value: best.other, color: '#b6c5cf', className: 'legend-other' }
  ];
  const total = components.reduce((sum, item) => sum + item.value, 0) || 1;
  let cursor = 0;
  const stops = components.map(item => {
    const start = cursor;
    cursor += item.value / total * 100;
    return `${item.color} ${start}% ${cursor}%`;
  }).join(', ');
  $('#donutChart').style.background = `conic-gradient(${stops})`;
  $('#donutChart strong').textContent = formatNumber(best.net);
  $('#donutChart .money-unit').textContent = moneyUnit();
  $('#donutSubtitle').textContent = `${best.vehicle.name} · ${best.years} 年`;
  $('#donutLegend').innerHTML = components.map(item => `<div><span><i class="${item.className}"></i>${item.name}</span><strong>${formatNumber(item.value / total * 100, 1)}%</strong><small>${formatNumber(item.value)} 万</small></div>`).join('');
}

function tableHeader(best) {
  return `<thead><tr><th>成本 / 参数项目</th>${getResults().map(result => `<th class="${best?.vehicle.id === result.vehicle.id ? 'highlight' : ''}">${escapeHtml(result.vehicle.name)}<span class="table-energy ${result.vehicle.energy === 'electric' ? 'electric' : 'diesel'}">${energyName(result.vehicle)}</span>${best?.vehicle.id === result.vehicle.id ? '<b>最优</b>' : ''}</th>`).join('')}</tr></thead>`;
}

function tableRow(label, results, best, getter, className = '') {
  return `<tr class="${className}"><td>${label}</td>${results.map(result => `<td class="${best?.vehicle.id === result.vehicle.id ? 'highlight' : ''}">${getter(result)}</td>`).join('')}</tr>`;
}

function renderCostTable(results, best) {
  if (!results.length) {
    $('#costTable').innerHTML = '<tbody><tr><td class="table-empty">暂无车型数据</td></tr></tbody>';
    return;
  }
  const money = getter => tableRow('', results, best, getter);
  $('#costTable').innerHTML = tableHeader(best) + '<tbody>' +
    tableRow(`考虑残值的累计持有成本 <span>万 ${currentCountry.currency}</span>`, results, best, result => formatNumber(result.net), 'total-row') +
    tableRow(`累计持有成本（未扣残值） <span>万 ${currentCountry.currency}</span>`, results, best, result => formatNumber(result.cumulative)) +
    tableRow(`单车公里成本 <span>${currentCountry.currency}/km</span>`, results, best, result => formatNumber(result.perKm)) +
    tableRow('二类底盘购置成本', results, best, result => formatNumber(result.vehicle.chassis)) +
    tableRow('上装购置成本', results, best, result => formatNumber(result.vehicle.body)) +
    tableRow('政府购车补贴', results, best, result => `− ${formatNumber(result.vehicle.subsidy)}`) +
    tableRow('上牌费用', results, best, result => formatNumber(result.vehicle.registration)) +
    tableRow('每年能源成本', results, best, result => formatNumber(result.annualEnergy)) +
    tableRow('累计能源成本', results, best, result => formatNumber(result.totalEnergy)) +
    tableRow('累计保险成本', results, best, result => formatNumber(result.totalInsurance)) +
    tableRow('累计路税', results, best, result => formatNumber(result.totalRoadTax)) +
    tableRow('累计保养费用', results, best, result => formatNumber(result.totalMaintenance)) +
    tableRow('期末残值抵扣', results, best, result => `− ${formatNumber(result.residual)}`) + '</tbody>';
}

function renderParameterTable(results, best) {
  if (!results.length) {
    $('#parameterTable').innerHTML = '<tbody><tr><td>暂无车型参数</td></tr></tbody>';
    return;
  }
  const group = name => `<tr class="group-row"><td colspan="${results.length + 1}">${name}</td></tr>`;
  $('#parameterTable').innerHTML = tableHeader(best) + '<tbody>' + group('购置参数（万 ' + currentCountry.currency + '）') +
    tableRow('二类底盘购置成本', results, best, result => formatNumber(result.vehicle.chassis)) +
    tableRow('上装购置成本', results, best, result => formatNumber(result.vehicle.body)) +
    tableRow('政府购车补贴', results, best, result => formatNumber(result.vehicle.subsidy)) +
    tableRow('上牌费用', results, best, result => formatNumber(result.vehicle.registration)) + group('能源与年度使用') +
    tableRow('燃油 / 充电价格', results, best, result => `${result.vehicle.energyPrice} ${energyPriceUnit(result.vehicle)}`) +
    tableRow('每百公里能耗', results, best, result => `${result.vehicle.consumption} ${energyUnit(result.vehicle)}`) +
    tableRow('每年路税', results, best, result => `${formatNumber(result.vehicle.roadTax)} ${moneyUnit()}`) +
    tableRow('每年保养费用', results, best, result => `${formatNumber(result.vehicle.maintenance)} ${moneyUnit()}`) +
    tableRow('保险费率', results, best, result => `${result.vehicle.insuranceRate}%`) + group('5 年折损率目标') +
    [0, 1, 2, 3, 4].map(index => tableRow(`第 ${index + 1} 年折损率`, results, best, result => `${result.vehicle.depreciation[index]}%`)).join('') + group('统一方案参数') +
    tableRow('持有周期', results, best, result => `${result.years} 年`) +
    tableRow('每年运营里程', results, best, result => `${formatNumber(result.mileage, 0)} km`) + '</tbody>';
}

function renderYearly(results) {
  if (!results.find(result => result.vehicle.id === selectedYearlyId)) selectedYearlyId = bestId(results);
  const select = $('#yearlyVehicleSelect');
  select.innerHTML = results.map(result => `<option value="${result.vehicle.id}" ${result.vehicle.id === selectedYearlyId ? 'selected' : ''}>${escapeHtml(result.vehicle.name)}</option>`).join('');
  const result = results.find(item => item.vehicle.id === selectedYearlyId);
  if (!result) {
    $('#yearlySummary').innerHTML = '';
    $('#yearlyTable').innerHTML = '<tbody><tr><td>暂无年度数据</td></tr></tbody>';
    return;
  }
  const summaryItems = [
    ['累计能源成本', result.totalEnergy], ['累计保险成本', result.totalInsurance],
    ['累计持有成本', result.cumulative], ['考虑残值后 TCO', result.net]
  ];
  $('#yearlySummary').innerHTML = summaryItems.map(([label, value]) => `<div><span>${label}</span><strong>${formatNumber(value)} <small>${moneyUnit()}</small></strong></div>`).join('');
  $('#yearlyTable').innerHTML = `<thead><tr><th>年度</th><th>期初车辆价值</th><th>折损率</th><th>能源成本</th><th>保险成本</th><th>路税</th><th>保养费用</th><th>年度使用成本</th><th>累计持有成本</th><th>期末残值</th><th>考虑残值后 TCO</th></tr></thead><tbody>${result.yearly.map(row => `<tr><td>第 ${row.year} 年</td><td>${formatNumber(row.startValue)}</td><td>${formatNumber(row.depreciationRate * 100, 1)}%</td><td>${formatNumber(row.energy)}</td><td>${formatNumber(row.insurance)}</td><td>${formatNumber(row.roadTax)}</td><td>${formatNumber(row.maintenance)}</td><td><strong>${formatNumber(row.usage)}</strong></td><td>${formatNumber(row.cumulative)}</td><td>${formatNumber(row.endValue)}</td><td class="highlight"><strong>${formatNumber(row.net)}</strong></td></tr>`).join('')}</tbody>`;
}

function bestId(results) {
  if (!results.length) return null;
  return results.reduce((best, result) => result.net < best.net ? result : best).vehicle.id;
}

$('#yearlyVehicleSelect').addEventListener('change', event => {
  selectedYearlyId = event.target.value;
  renderYearly(getResults());
});

$('#periodSelect').addEventListener('change', renderAll);
$('#mileageInput').addEventListener('input', renderAll);
$('#editFirstVehicle').addEventListener('click', () => vehicles[0] ? openEditDrawer(vehicles[0].id) : showToast('请先添加车型'));
$('#formulaBtn').addEventListener('click', () => openOverlay($('#formulaModal')));

let pendingSchemeSave = null;

function comparableScheme(scheme) {
  return {
    years: Number(scheme.years), mileage: Number(scheme.mileage), currency: scheme.currency,
    selected: [...(scheme.selectedVehicleIds || [])].sort(),
    vehicles: scheme.vehicles.map(vehicle => ({
      name: vehicle.name, energy: vehicle.energy, chassis: vehicle.chassis, body: vehicle.body,
      subsidy: vehicle.subsidy, registration: vehicle.registration, energyPrice: vehicle.energyPrice,
      consumption: vehicle.consumption, roadTax: vehicle.roadTax, maintenance: vehicle.maintenance,
      insuranceRate: vehicle.insuranceRate, depreciation: [...vehicle.depreciation]
    })).sort((a, b) => a.name.localeCompare(b.name))
  };
}

function schemeDifferences(previous, current) {
  if (!previous) return ['首次保存，将创建 V1。'];
  const differences = [];
  if (Number(previous.years) !== Number(current.years)) differences.push(`持有周期：${previous.years} 年 → ${current.years} 年`);
  if (Number(previous.mileage) !== Number(current.mileage)) differences.push(`年度运营里程：${previous.mileage} → ${current.mileage} km`);
  if (previous.currency !== current.currency) differences.push(`方案货币：${previous.currency} → ${current.currency}`);
  const beforeSelected = getSchemeVehicles(previous).map(vehicle => vehicle.name).join('、');
  const afterSelected = getSchemeVehicles(current).map(vehicle => vehicle.name).join('、');
  if (beforeSelected !== afterSelected) differences.push(`参与对比车型：${beforeSelected || '无'} → ${afterSelected || '无'}`);
  const labels = { energy: '能源类型', chassis: '二类底盘成本', body: '上装成本', subsidy: '政府补贴', registration: '上牌费用', energyPrice: '能源价格', consumption: '百公里能耗', roadTax: '每年路税', maintenance: '每年保养', insuranceRate: '保险费率', depreciation: '5年折损率' };
  const beforeByName = new Map(previous.vehicles.map(vehicle => [vehicle.name, vehicle]));
  const afterByName = new Map(current.vehicles.map(vehicle => [vehicle.name, vehicle]));
  new Set([...beforeByName.keys(), ...afterByName.keys()]).forEach(name => {
    const before = beforeByName.get(name);
    const after = afterByName.get(name);
    if (!before) return differences.push(`新增车型：${name}`);
    if (!after) return differences.push(`移除车型：${name}`);
    Object.entries(labels).forEach(([key, label]) => {
      if (JSON.stringify(before[key]) !== JSON.stringify(after[key])) differences.push(`${name} · ${label}：${JSON.stringify(before[key])} → ${JSON.stringify(after[key])}`);
    });
  });
  return differences;
}

function automaticSchemeName(scheme, version) {
  const date = new Date();
  const stamp = `${date.getFullYear()}${String(date.getMonth() + 1).padStart(2, '0')}${String(date.getDate()).padStart(2, '0')}`;
  const names = getSchemeVehicles(scheme).map(vehicle => vehicle.name).join('+') || '未选择车型';
  return `${names}_${stamp}_V${version}`;
}

$('#saveBtn').addEventListener('click', () => {
  if (!vehicles.length || !selectedVehicleIds.length) {
    showToast('无法保存方案', '请至少录入并勾选一款参与对比的车型。');
    return;
  }
  const snapshot = createReportSnapshot();
  const previous = reports.filter(scheme => scheme.lineageId === currentLineageId).sort((a, b) => b.version - a.version)[0] || null;
  const differences = schemeDifferences(previous, snapshot);
  const changed = previous ? JSON.stringify(comparableScheme(previous)) !== JSON.stringify(comparableScheme(snapshot)) : true;
  const nextVersion = previous ? previous.version + (changed ? 1 : 0) : 1;
  pendingSchemeSave = { snapshot, previous, changed, nextVersion };
  $('#schemeSaveName').value = automaticSchemeName(snapshot, nextVersion);
  $('#saveSchemeError').classList.add('is-hidden');
  $('#versionSummary').textContent = !previous ? '首次保存，将创建 V1。' : changed ? `检测到参数变化，建议由 V${previous.version} 升至 V${nextVersion}。` : `参数与 V${previous.version} 一致，不升版，将更新该版本。`;
  $('#versionDiff').innerHTML = differences.length ? `<strong>参数差异与版本建议</strong><ul>${differences.map(item => `<li>${escapeHtml(item)}</li>`).join('')}</ul>` : '<strong>参数未发生变化，无需升版。</strong>';
  openOverlay($('#saveSchemeModal'));
});

$('#autoSchemeName').addEventListener('click', () => {
  if (pendingSchemeSave) $('#schemeSaveName').value = automaticSchemeName(pendingSchemeSave.snapshot, pendingSchemeSave.nextVersion);
});

$('#confirmSaveScheme').addEventListener('click', () => {
  const name = $('#schemeSaveName').value.trim();
  if (!name) {
    $('#saveSchemeError').textContent = '方案名称为必填项，请输入名称或点击自动命名。';
    $('#saveSchemeError').classList.remove('is-hidden');
    return;
  }
  const { snapshot, previous, changed, nextVersion } = pendingSchemeSave;
  const saved = { ...snapshot, name, version: nextVersion, results: getResults(), savedAt: new Date().toISOString() };
  if (previous && !changed) {
    const index = reports.findIndex(scheme => scheme.id === previous.id);
    saved.id = previous.id;
    saved.createdAt = previous.createdAt;
    reports[index] = saved;
  } else {
    saved.id = `scheme-${Date.now()}`;
    reports.unshift(saved);
  }
  currentSchemeId = saved.id;
  currentLineageId = saved.lineageId;
  $('#scenarioName').value = name;
  localStorage.setItem('tco-schemes-v1', JSON.stringify(reports));
  closeOverlays();
  renderReports();
  showToast('评估方案已保存', `${name} · 已存储至“输出与管理 / 评估方案”，未生成报告。`);
});

$$('.settings-save').forEach(button => button.addEventListener('click', () => showToast('默认参数已保存', '仅管理员可修改全局默认设置。')));
$$('.analysis-tabs > button').forEach(button => button.addEventListener('click', () => switchAnalysisTab(button.dataset.tab)));

function switchAnalysisTab(tab) {
  $$('.analysis-tabs > button').forEach(button => button.classList.toggle('active', button.dataset.tab === tab));
  $$('.analysis-tab').forEach(panel => panel.classList.toggle('active', panel.id === `tab-${tab}`));
}

$('#viewParamsBtn').addEventListener('click', () => switchAnalysisTab('parameters'));
$('#manageVehiclesBtn').addEventListener('click', () => {
  if (!vehicles.length) {
    showToast('暂无可管理车型', '请先添加车型。');
    return;
  }
  renderManageVehicleList();
  openOverlay($('#manageVehiclesModal'));
});

function renderManageVehicleList() {
  $('#manageVehicleList').innerHTML = vehicles.map(vehicle => `<label class="selection-item"><input type="checkbox" value="${vehicle.id}" ${selectedVehicleIds.includes(vehicle.id) ? 'checked' : ''}><span><strong>${escapeHtml(vehicle.name)}</strong><small>${energyName(vehicle)} · ${isVehicleStored(vehicle) ? '已存至车型库' : '未存至车型库'}</small></span></label>`).join('');
  updateManageVehicleCount();
}

function updateManageVehicleCount() {
  const count = $$('#manageVehicleList input:checked').length;
  $('#manageVehicleCount').textContent = `已选择 ${count} 款 / 共 ${vehicles.length} 款`;
}

$('#manageVehicleList').addEventListener('change', updateManageVehicleCount);
$('#confirmManageVehicles').addEventListener('click', () => {
  const selected = $$('#manageVehicleList input:checked').map(input => input.value);
  if (!selected.length) {
    $('#manageVehicleError').textContent = '至少勾选一款参与对比的车型。';
    $('#manageVehicleError').classList.remove('is-hidden');
    return;
  }
  selectedVehicleIds = selected;
  closeOverlays();
  renderAll();
  showToast('参与对比车型已更新', `本次使用 ${selected.length} 款车型重新生成对比结果。`);
});

let selectedImportSchemeId = null;
$('#importSchemeBtn').addEventListener('click', () => {
  selectedImportSchemeId = null;
  $('#importSchemeSearch').value = '';
  renderImportSchemeList();
  openOverlay($('#importSchemeModal'));
});

function renderImportSchemeList() {
  const query = $('#importSchemeSearch').value.trim().toLocaleLowerCase();
  const matches = reports.filter(scheme => scheme.name.toLocaleLowerCase().includes(query));
  $('#importSchemeList').innerHTML = matches.length ? matches.map(scheme => `<button class="selection-item ${scheme.id === selectedImportSchemeId ? 'selected' : ''}" data-id="${scheme.id}"><span><strong>${escapeHtml(scheme.name)}</strong><small>V${scheme.version} · ${scheme.vehicles.length} 款车型 · ${scheme.years} 年 · ${scheme.currency}</small></span>${scheme.id === selectedImportSchemeId ? '<svg><use href="#i-check"/></svg>' : ''}</button>`).join('') : '<div class="library-empty">未找到已保存方案。</div>';
}

$('#importSchemeSearch').addEventListener('input', renderImportSchemeList);
$('#importSchemeList').addEventListener('click', event => {
  const item = event.target.closest('[data-id]');
  if (!item) return;
  selectedImportSchemeId = item.dataset.id;
  renderImportSchemeList();
});

$('#confirmImportScheme').addEventListener('click', () => {
  const scheme = reports.find(item => item.id === selectedImportSchemeId);
  if (!scheme) {
    showToast('请选择要导入的方案');
    return;
  }
  loadScheme(scheme);
  closeOverlays();
  showToast('方案导入成功', `${scheme.name} · 已恢复全部配置和对比结果。`);
});

function loadScheme(scheme) {
  vehicles = scheme.vehicles.map(vehicle => ({ ...vehicle, depreciation: [...vehicle.depreciation] }));
  selectedVehicleIds = [...(scheme.selectedVehicleIds || vehicles.map(vehicle => vehicle.id))];
  currentLineageId = scheme.lineageId;
  currentSchemeId = scheme.id;
  $('#scenarioName').value = scheme.name;
  $('#periodSelect').value = String(scheme.years);
  $('#mileageInput').value = scheme.mileage;
  $('#countrySelect').value = scheme.country || 'CN';
  currentCountry = countries[scheme.country] || countries.CN;
  $('#currencyBadge').textContent = currentCountry.currency;
  selectedYearlyId = selectedVehicleIds[0] || null;
  navigateTo('compare');
  renderAll();
}

$$('.format-option').forEach(option => option.addEventListener('click', () => {
  $$('.format-option').forEach(item => item.classList.remove('selected'));
  option.classList.add('selected');
  $('input', option).checked = true;
}));

$$('.export-section-options input').forEach(input => input.addEventListener('change', () => {
  const selected = $$('.export-section-options input:checked').map(item => item.value);
  const pages = selected.reduce((total, section) => total + (section === 'yearly' ? (exportSourceScheme ? getSchemeVehicles(exportSourceScheme).length : selectedVehicleIds.length) : 1), 0);
  $('#exportPageEstimate').textContent = `预计生成 ${pages} 页 · 报告包含企业标识、数据日期与计算口径`;
}));

$('#confirmExport').addEventListener('click', async () => {
  const isPdf = $('.format-option.selected .format-icon').textContent === 'PDF';
  closeOverlays();
  if (!vehicles.length) {
    showToast('暂无可导出的车型', '请先添加至少一款车型。');
    return;
  }
  if (isPdf) {
    try {
      const sections = Object.fromEntries($$('.export-section-options input:checked').map(input => [input.value, true]));
      if (!Object.keys(sections).length) {
        showToast('请至少选择一项导出内容', '可导出成本总览、详细参数、逐年成本或敏感性分析。');
        return;
      }
      const report = exportSourceScheme || createReportSnapshot();
      await generateReportPdf(report, sections);
      const pageCount = (sections.overview ? 1 : 0) + (sections.parameters ? 1 : 0) + (sections.yearly ? getSchemeVehicles(report).length : 0) + (sections.sensitivity ? 1 : 0);
      showToast('PDF 报告已下载', `${report.name} · 已生成 ${pageCount} 页 A4 报告。`);
      exportSourceScheme = null;
    } catch (error) {
      showToast('PDF 生成失败', '请重试或检查浏览器下载权限。');
    }
  } else {
    const results = getResults();
    const rows = [
      ['成本项目', ...results.map(result => result.vehicle.name)],
      [`考虑残值TCO(万${currentCountry.currency})`, ...results.map(result => formatNumber(result.net))],
      [`累计持有成本(万${currentCountry.currency})`, ...results.map(result => formatNumber(result.cumulative))],
      ['累计能源成本', ...results.map(result => formatNumber(result.totalEnergy))],
      ['累计保险成本', ...results.map(result => formatNumber(result.totalInsurance))],
      ['期末残值', ...results.map(result => formatNumber(result.residual))]
    ];
    downloadFile('TCO成本明细.csv', rows.map(row => row.join(',')).join('\n'), 'text/csv;charset=utf-8');
    showToast('成本明细已导出', '文件已开始下载。');
  }
});

function createReportSnapshot() {
  return {
    id: `report-${Date.now()}`,
    name: $('#scenarioName').value.trim() || '未命名 TCO 评估方案',
    years: Number($('#periodSelect').value), mileage: Number($('#mileageInput').value) || 0,
    country: $('#countrySelect').value, countryName: currentCountry.name,
    currency: currentCountry.currency, currencyName: currentCountry.currencyName,
    createdAt: new Date().toISOString(),
    lineageId: currentLineageId,
    version: 1,
    selectedVehicleIds: [...selectedVehicleIds],
    vehicles: vehicles.map(vehicle => ({ ...vehicle, currency: currentCountry.currency, depreciation: [...vehicle.depreciation] }))
  };
}

function csvCell(value) {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function vehicleExportRows(list) {
  const headers = ['品牌', '车型名称', '能源类型', '驱动形式', '二类底盘购置成本', '上装购置成本', '政府购车补贴', '上牌费用', '能源价格', '百公里能耗', '每年路税', '每年保养费用', '保险费率(%)', '第1年折损率(%)', '第2年折损率(%)', '第3年折损率(%)', '第4年折损率(%)', '第5年折损率(%)', '货币'];
  const rows = list.map(vehicle => [vehicle.brand, vehicle.name, energyName(vehicle), vehicle.drive, vehicle.chassis, vehicle.body, vehicle.subsidy, vehicle.registration, vehicle.energyPrice, `${vehicle.consumption} ${energyUnit(vehicle)}`, vehicle.roadTax, vehicle.maintenance, vehicle.insuranceRate, ...vehicle.depreciation, vehicle.currency || 'CNY']);
  return [headers, ...rows].map(row => row.map(csvCell).join(',')).join('\n');
}

let downloadSelectionIds = [];
$('#downloadVehiclesBtn').addEventListener('click', () => {
  if (!vehicleLibrary.length) {
    showToast('暂无可下载的车型数据', '请先录入车型。');
    return;
  }
  downloadSelectionIds = vehicleLibrary.map(vehicle => vehicle.id);
  $('#downloadVehicleSearch').value = '';
  $('#downloadVehicleError').classList.add('is-hidden');
  renderDownloadVehicleList();
  openOverlay($('#downloadVehiclesModal'));
});

function renderDownloadVehicleList() {
  const query = $('#downloadVehicleSearch').value.trim().toLocaleLowerCase();
  const matches = vehicleLibrary.filter(vehicle => vehicle.name.toLocaleLowerCase().includes(query));
  $('#downloadVehicleList').innerHTML = matches.length ? matches.map(vehicle => `<label class="selection-item"><input type="checkbox" value="${vehicle.id}" ${downloadSelectionIds.includes(vehicle.id) ? 'checked' : ''}><span><strong>${escapeHtml(vehicle.name)}</strong><small>${energyName(vehicle)} · 存档货币 ${vehicle.currency || 'CNY'}</small></span></label>`).join('') : '<div class="library-empty">未找到匹配车型。</div>';
  $('#downloadVehicleCount').textContent = `已选择 ${downloadSelectionIds.length} 款 / 共 ${vehicleLibrary.length} 款`;
}

$('#downloadVehicleSearch').addEventListener('input', renderDownloadVehicleList);
$('#downloadVehicleList').addEventListener('change', event => {
  const input = event.target.closest('input[type="checkbox"]');
  if (!input) return;
  downloadSelectionIds = input.checked ? [...new Set([...downloadSelectionIds, input.value])] : downloadSelectionIds.filter(id => id !== input.value);
  $('#downloadVehicleCount').textContent = `已选择 ${downloadSelectionIds.length} 款 / 共 ${vehicleLibrary.length} 款`;
});

$('#confirmDownloadVehicles').addEventListener('click', () => {
  const selected = vehicleLibrary.filter(vehicle => downloadSelectionIds.includes(vehicle.id));
  if (!selected.length) {
    $('#downloadVehicleError').textContent = '请至少勾选一款需要下载的车型。';
    $('#downloadVehicleError').classList.remove('is-hidden');
    return;
  }
  downloadFile(`车型数据_${new Date().toISOString().slice(0, 10)}.csv`, vehicleExportRows(selected), 'text/csv;charset=utf-8');
  closeOverlays();
  showToast('选中车型已下载', `已导出 ${selected.length} 款车型，货币保持各自存档值。`);
});

function renderDatabase() {
  const table = $('.database-table');
  const query = ($('#databaseSearchInput').value || '').trim().toLocaleLowerCase();
  const matches = vehicleLibrary.filter(vehicle => `${vehicle.name} ${vehicle.brand}`.toLocaleLowerCase().includes(query)).sort((a, b) => {
    const aStart = a.name.toLocaleLowerCase().startsWith(query) ? 1 : 0;
    const bStart = b.name.toLocaleLowerCase().startsWith(query) ? 1 : 0;
    return bStart - aStart;
  });
  table.innerHTML = `<thead><tr><th>品牌 / 车型</th><th>能源类型</th><th>车辆规格</th><th>底盘 + 上装</th><th>百公里能耗</th><th>存档货币</th><th>操作</th></tr></thead><tbody>${matches.length ? matches.map(vehicle => `<tr class="${query && vehicle.name.toLocaleLowerCase().startsWith(query) ? 'matched-row' : ''}"><td><div class="model-cell"><span class="model-logo ${vehicle.energy === 'electric' ? 'green' : ''}">${escapeHtml(vehicle.brand.slice(0, 1))}</span><div><strong>${escapeHtml(vehicle.name)}</strong><span>${escapeHtml(vehicle.brand)}</span></div></div></td><td><span class="energy-tag ${vehicle.energy === 'electric' ? 'electric' : 'diesel'}"><i></i>${energyName(vehicle)}</span></td><td>${vehicle.drive} · ${escapeHtml(vehicle.spec)}</td><td>${formatNumber(vehicle.chassis + vehicle.body)} 万 ${vehicle.currency || 'CNY'}</td><td>${vehicle.consumption} ${energyUnit(vehicle)}</td><td><strong class="stored-currency">${vehicle.currency || 'CNY'}</strong></td><td><div class="table-actions"><button class="icon-btn small download-single-vehicle" data-id="${vehicle.id}" title="下载"><svg><use href="#i-download"/></svg></button><button class="icon-btn small edit-library-vehicle" data-id="${vehicle.id}" title="编辑"><svg><use href="#i-edit"/></svg></button><button class="icon-btn small delete-library-vehicle" data-id="${vehicle.id}" title="删除"><svg><use href="#i-trash"/></svg></button></div></td></tr>`).join('') : '<tr><td colspan="7" class="table-empty">未找到匹配车型</td></tr>'}</tbody>`;
  const counts = $$('#page-vehicles .filter-pills span');
  if (counts[0]) counts[0].textContent = vehicleLibrary.length;
  if (counts[1]) counts[1].textContent = vehicleLibrary.filter(vehicle => vehicle.energy === 'diesel').length;
  if (counts[2]) counts[2].textContent = vehicleLibrary.filter(vehicle => vehicle.energy === 'electric').length;
  $('.nav-item[data-page="vehicles"] .nav-count').textContent = vehicleLibrary.length;
}

$('#databaseSearchInput').addEventListener('input', renderDatabase);

$('.database-table').addEventListener('click', event => {
  const download = event.target.closest('.download-single-vehicle');
  const edit = event.target.closest('.edit-library-vehicle');
  const remove = event.target.closest('.delete-library-vehicle');
  if (download) {
    const vehicle = vehicleLibrary.find(item => item.id === download.dataset.id);
    if (!vehicle) return;
    downloadFile(`${vehicle.name}_TCO参数.csv`, vehicleExportRows([vehicle]), 'text/csv;charset=utf-8');
    showToast('车型参数已下载', `${vehicle.name} · ${vehicle.currency || 'CNY'}`);
  }
  if (edit) openEditDrawer(edit.dataset.id, 'library');
  if (remove) {
    const vehicle = vehicleLibrary.find(item => item.id === remove.dataset.id);
    if (!vehicle) return;
    pendingDeleteType = 'library';
    pendingDeleteId = vehicle.id;
    $('#deleteModalTitle').textContent = '删除车型库记录';
    $('#deleteModalDescription').textContent = '该存档车型将从车型库删除，已保存方案中的副本不受影响。';
    $('#deleteVehicleName').textContent = vehicle.name;
    openOverlay($('#deleteModal'));
  }
});

function renderDashboard() {
  const brands = new Set(vehicleLibrary.map(vehicle => vehicle.brand));
  $('#dashboardVehicleCount').innerHTML = `${vehicleLibrary.length} <small>款</small>`;
  $('#dashboardVehicleText').textContent = `车型库实际数据 · 覆盖 ${brands.size} 个品牌`;
  $('#dashboardReportCount').innerHTML = `${reports.length} <small>份</small>`;
  const currencyReports = reports.filter(report => report.currency === currentCountry.currency);
  const saving = currencyReports.reduce((total, report) => {
    const results = getSchemeResults(report);
    if (!results.length) return total;
    const nets = results.map(result => result.net);
    return total + Math.max(...nets) - Math.min(...nets);
  }, 0);
  $('#dashboardSaving').innerHTML = `${formatNumber(saving)} <small>万 ${currentCountry.currency}</small>`;
  $('#recentReportList').innerHTML = reports.length ? reports.slice(0, 3).map(report => {
    const date = new Date(report.createdAt).toLocaleString('zh-CN', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    return `<button class="recent-item recent-report-item" data-id="${report.id}"><span class="recent-icon"><svg><use href="#i-report"/></svg></span><div><strong>${escapeHtml(report.name)}</strong><span>${report.vehicles.length} 款车型 · ${report.years} 年持有周期 · ${report.currency}</span></div><time>${date}</time><svg><use href="#i-chevron"/></svg></button>`;
  }).join('') : '<div class="recent-empty">暂无实际报告，保存评估方案后将在这里显示。</div>';
}

$('#recentReportList').addEventListener('click', event => {
  if (event.target.closest('.recent-report-item')) navigateTo('reports');
});

function renderReports() {
  renderDashboard();
  const grid = $('#reportGrid');
  const query = ($('#schemeSearchInput').value || '').trim().toLocaleLowerCase();
  const matches = reports.filter(scheme => scheme.name.toLocaleLowerCase().includes(query));
  $('#schemeCount').textContent = `${matches.length} 个方案`;
  if (!matches.length) {
    grid.innerHTML = `<div class="reports-empty"><span><svg><use href="#i-report"/></svg></span><h3>${reports.length ? '未找到匹配方案' : '暂无已保存的评估方案'}</h3><p>在 TCO 对比评估页面点击“保存方案”，完整方案会自动显示在这里。</p></div>`;
    return;
  }
  grid.innerHTML = matches.map(scheme => {
    const results = getSchemeResults(scheme);
    const best = results.length ? results.reduce((current, result) => result.net < current.net ? result : current) : null;
    const date = new Date(scheme.savedAt || scheme.createdAt).toLocaleString('zh-CN', { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' });
    return `<article class="report-card scheme-card"><div class="report-preview ${best?.vehicle.energy === 'electric' ? 'green-preview' : ''}"><span>V${scheme.version}</span><svg><use href="#i-report"/></svg><i>方案</i></div><h3>${escapeHtml(scheme.name)}</h3><p>${scheme.vehicles.length} 款已录入 · ${getSchemeVehicles(scheme).length} 款参与对比 · ${scheme.years} 年</p><div class="report-best">${best ? `最优：${escapeHtml(best.vehicle.name)} · ${formatNumber(best.net)} 万 ${scheme.currency}` : '未选择对比车型'}</div><div><time>${date}</time><div class="scheme-actions"><button class="btn btn-secondary edit-scheme-btn" data-id="${scheme.id}"><svg><use href="#i-edit"/></svg>编辑方案</button><button class="icon-btn delete-scheme-btn" data-id="${scheme.id}" title="删除方案"><svg><use href="#i-trash"/></svg></button></div></div></article>`;
  }).join('');
}

$('#schemeSearchInput').addEventListener('input', renderReports);
$('#reportGrid').addEventListener('click', event => {
  const edit = event.target.closest('.edit-scheme-btn');
  const remove = event.target.closest('.delete-scheme-btn');
  if (edit) {
    const scheme = reports.find(item => item.id === edit.dataset.id);
    if (scheme) {
      loadScheme(scheme);
      showToast('方案已载入编辑', '修改后保存时将自动比较参数并给出版本建议。');
    }
  }
  if (remove) {
    const scheme = reports.find(item => item.id === remove.dataset.id);
    if (!scheme) return;
    pendingDeleteType = 'scheme';
    pendingDeleteId = scheme.id;
    $('#deleteModalTitle').textContent = '删除评估方案';
    $('#deleteModalDescription').textContent = '该方案及其保存的计算结果将被删除，请确认是否继续。';
    $('#deleteVehicleName').textContent = scheme.name;
    openOverlay($('#deleteModal'));
  }
});

function drawWrappedText(context, text, x, y, maxWidth, lineHeight, maxLines = 2) {
  let line = '';
  let lineCount = 0;
  for (const char of text) {
    if (context.measureText(line + char).width > maxWidth && line) {
      context.fillText(line, x, y + lineCount * lineHeight);
      line = char;
      lineCount += 1;
      if (lineCount >= maxLines - 1) break;
    } else line += char;
  }
  if (lineCount < maxLines) context.fillText(line, x, y + lineCount * lineHeight);
}

function createReportCanvas(report) {
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = '#102f42';
  context.fillRect(0, 0, canvas.width, 156);
  context.fillStyle = '#ffffff';
  context.font = '700 35px "Microsoft YaHei", sans-serif';
  context.fillText('象驾 TCO', 70, 70);
  context.fillStyle = '#72dbc5';
  context.font = '18px "Microsoft YaHei", sans-serif';
  context.fillText('TOTAL COST OF OWNERSHIP · 全生命周期成本评估报告', 70, 112);
  context.textAlign = 'right';
  context.fillStyle = '#b7cbd5';
  context.fillText(new Date(report.createdAt).toLocaleDateString('zh-CN'), 1170, 78);
  context.textAlign = 'left';
  context.fillStyle = '#172b3a';
  context.font = '700 32px "Microsoft YaHei", sans-serif';
  drawWrappedText(context, report.name, 70, 225, 1100, 42, 2);
  context.fillStyle = '#6d818e';
  context.font = '17px "Microsoft YaHei", sans-serif';
  context.fillText(`${report.countryName}  |  ${report.currencyName} (${report.currency})  |  持有 ${report.years} 年  |  每年 ${Number(report.mileage).toLocaleString()} km`, 70, 292);
  const results = getSchemeResults(report);
  const best = results.reduce((current, result) => result.net < current.net ? result : current);
  context.fillStyle = '#edf8f5';
  context.fillRect(70, 330, 1100, 135);
  context.fillStyle = '#16856e';
  context.font = '18px "Microsoft YaHei", sans-serif';
  context.fillText('净持有成本最优车型', 98, 370);
  context.fillStyle = '#173c35';
  context.font = '700 27px "Microsoft YaHei", sans-serif';
  context.fillText(best.vehicle.name, 98, 414);
  context.textAlign = 'right';
  context.font = '700 34px "Microsoft YaHei", sans-serif';
  context.fillText(`${formatNumber(best.net)} 万 ${report.currency}`, 1138, 407);
  context.textAlign = 'left';
  context.fillStyle = '#172b3a';
  context.font = '700 22px "Microsoft YaHei", sans-serif';
  context.fillText('成本明细对比', 70, 520);
  const tableX = 70;
  const tableY = 550;
  const tableWidth = 1100;
  const firstColumn = 265;
  const columnWidth = (tableWidth - firstColumn) / results.length;
  const rowHeight = 53;
  context.fillStyle = '#102f42';
  context.fillRect(tableX, tableY, tableWidth, 58);
  context.fillStyle = '#ffffff';
  context.font = '16px "Microsoft YaHei", sans-serif';
  context.fillText('成本项目', tableX + 16, tableY + 36);
  results.forEach((result, index) => {
    const name = result.vehicle.name.length > 12 ? `${result.vehicle.name.slice(0, 12)}…` : result.vehicle.name;
    context.fillText(name, tableX + firstColumn + index * columnWidth + 10, tableY + 36);
  });
  const rows = [
    ['考虑残值后 TCO', result => `${formatNumber(result.net)} 万`],
    ['累计持有成本（未扣残值）', result => `${formatNumber(result.cumulative)} 万`],
    [`单车公里成本 (${report.currency}/km)`, result => formatNumber(result.perKm)],
    ['二类底盘 + 上装', result => `${formatNumber(result.initialValue)} 万`],
    ['累计能源成本', result => `${formatNumber(result.totalEnergy)} 万`],
    ['累计保险成本', result => `${formatNumber(result.totalInsurance)} 万`],
    ['累计路税', result => `${formatNumber(result.totalRoadTax)} 万`],
    ['累计保养费用', result => `${formatNumber(result.totalMaintenance)} 万`],
    ['期末残值抵扣', result => `− ${formatNumber(result.residual)} 万`]
  ];
  rows.forEach(([label, getter], rowIndex) => {
    const y = tableY + 58 + rowIndex * rowHeight;
    context.fillStyle = rowIndex === 0 ? '#eaf7f3' : rowIndex % 2 ? '#f6f8fa' : '#ffffff';
    context.fillRect(tableX, y, tableWidth, rowHeight);
    context.strokeStyle = '#e4ebef';
    context.strokeRect(tableX, y, tableWidth, rowHeight);
    context.fillStyle = '#526977';
    context.font = '15px "Microsoft YaHei", sans-serif';
    context.fillText(label, tableX + 16, y + 33);
    results.forEach((result, index) => {
      context.fillStyle = rowIndex === 0 && result.vehicle.id === best.vehicle.id ? '#11836b' : '#263f4f';
      context.font = `${rowIndex === 0 ? '700' : '400'} 15px "Microsoft YaHei", sans-serif`;
      context.fillText(getter(result), tableX + firstColumn + index * columnWidth + 10, y + 33);
    });
  });
  const chartY = 1140;
  context.fillStyle = '#172b3a';
  context.font = '700 22px "Microsoft YaHei", sans-serif';
  context.fillText('考虑残值后的累计持有成本', 70, chartY);
  const maxNet = Math.max(...results.map(result => result.net), 1);
  results.forEach((result, index) => {
    const y = chartY + 55 + index * 50;
    context.fillStyle = '#617785';
    context.font = '15px "Microsoft YaHei", sans-serif';
    context.fillText(result.vehicle.name.slice(0, 18), 70, y + 20);
    context.fillStyle = '#edf1f4';
    context.fillRect(330, y, 650, 28);
    context.fillStyle = result.vehicle.id === best.vehicle.id ? '#20aa8c' : '#3977a8';
    context.fillRect(330, y, Math.max(2, result.net / maxNet * 650), 28);
    context.fillStyle = '#314b5b';
    context.fillText(`${formatNumber(result.net)} 万`, 1000, y + 20);
  });
  const noteY = 1460;
  context.fillStyle = '#f4f7f9';
  context.fillRect(70, noteY, 1100, 160);
  context.fillStyle = '#526b79';
  context.font = '15px "Microsoft YaHei", sans-serif';
  context.fillText('计算口径', 92, noteY + 34);
  context.font = '14px "Microsoft YaHei", sans-serif';
  drawWrappedText(context, '年度能源成本 = 能源价格 × 年行驶里程 × 百公里能耗 ÷ 100；年度保险成本 = 保险费率 × 当年期初车辆价值。', 92, noteY + 66, 1050, 25, 2);
  drawWrappedText(context, '净 TCO = 底盘 + 上装 − 政府补贴 + 上牌费用 + 各年使用成本之和 − 期末残值。第 6、7 年折损率沿用第 5 年。', 92, noteY + 116, 1050, 25, 2);
  context.fillStyle = '#95a4ae';
  context.font = '12px "Microsoft YaHei", sans-serif';
  context.fillText('本报告基于录入参数自动测算，仅供车型评估与业务决策参考。', 70, 1690);
  context.textAlign = 'right';
  context.fillText(`报告编号：${report.id}`, 1170, 1690);
  return canvas;
}

function createBaseReportPage(report, sectionTitle, sectionSubtitle) {
  const canvas = document.createElement('canvas');
  canvas.width = 1240;
  canvas.height = 1754;
  const context = canvas.getContext('2d');
  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, 1240, 1754);
  context.fillStyle = '#102f42';
  context.fillRect(0, 0, 1240, 156);
  context.fillStyle = '#ffffff';
  context.font = '700 34px "Microsoft YaHei", sans-serif';
  context.fillText(`象驾 TCO · ${sectionTitle}`, 70, 74);
  context.fillStyle = '#b7cbd5';
  context.font = '17px "Microsoft YaHei", sans-serif';
  context.fillText(report.name, 70, 115);
  context.fillStyle = '#526b79';
  context.font = '17px "Microsoft YaHei", sans-serif';
  context.fillText(sectionSubtitle, 70, 215);
  context.fillStyle = '#95a4ae';
  context.font = '12px "Microsoft YaHei", sans-serif';
  context.fillText(`${report.countryName} · ${report.currency} · ${report.years} 年 · 每年 ${Number(report.mileage).toLocaleString()} km`, 70, 1690);
  return { canvas, context };
}

function createParametersCanvas(report) {
  const { canvas, context } = createBaseReportPage(report, '详细参数', '车型购置、能源、年度使用、保险费率与折损率目标');
  const results = getSchemeResults(report);
  const x = 70;
  const y = 260;
  const width = 1100;
  const first = 270;
  const column = (width - first) / results.length;
  const rowHeight = 67;
  context.fillStyle = '#102f42';
  context.fillRect(x, y, width, 62);
  context.fillStyle = '#ffffff';
  context.font = '16px "Microsoft YaHei", sans-serif';
  context.fillText('参数项目', x + 14, y + 38);
  results.forEach((result, index) => context.fillText(result.vehicle.name.slice(0, 12), x + first + index * column + 8, y + 38));
  const rows = [
    ['二类底盘购置成本', result => `${formatNumber(result.vehicle.chassis)} 万`],
    ['上装购置成本', result => `${formatNumber(result.vehicle.body)} 万`],
    ['政府购车补贴', result => `${formatNumber(result.vehicle.subsidy)} 万`],
    ['上牌费用', result => `${formatNumber(result.vehicle.registration)} 万`],
    ['燃油 / 充电价格', result => `${result.vehicle.energyPrice} ${report.currency}/${result.vehicle.energy === 'electric' ? 'kWh' : 'L'}`],
    ['每百公里能耗', result => `${result.vehicle.consumption} ${energyUnit(result.vehicle)}`],
    ['每年路税', result => `${formatNumber(result.vehicle.roadTax)} 万`],
    ['每年保养费用', result => `${formatNumber(result.vehicle.maintenance)} 万`],
    ['保险费率', result => `${result.vehicle.insuranceRate}%`],
    ...[0, 1, 2, 3, 4].map(index => [`第 ${index + 1} 年折损率`, result => `${result.vehicle.depreciation[index]}%`])
  ];
  rows.forEach(([label, getter], rowIndex) => {
    const rowY = y + 62 + rowIndex * rowHeight;
    context.fillStyle = rowIndex % 2 ? '#f5f8fa' : '#ffffff';
    context.fillRect(x, rowY, width, rowHeight);
    context.strokeStyle = '#e3eaee';
    context.strokeRect(x, rowY, width, rowHeight);
    context.fillStyle = '#526977';
    context.font = '15px "Microsoft YaHei", sans-serif';
    context.fillText(label, x + 14, rowY + 40);
    results.forEach((result, index) => {
      context.fillStyle = '#263f4f';
      context.fillText(getter(result), x + first + index * column + 8, rowY + 40);
    });
  });
  return canvas;
}

function createYearlyCanvas(report, vehicle) {
  const result = calculateVehicle(vehicle, report);
  const { canvas, context } = createBaseReportPage(report, '逐年成本', `${vehicle.name} · 保险费按当年期初车辆价值计算`);
  const summary = [['累计持有成本', result.cumulative], ['期末残值', result.residual], ['净 TCO', result.net]];
  summary.forEach(([label, value], index) => {
    const x = 70 + index * 375;
    context.fillStyle = index === 2 ? '#eaf7f3' : '#f4f7f9';
    context.fillRect(x, 260, 350, 100);
    context.fillStyle = '#718591';
    context.font = '15px "Microsoft YaHei", sans-serif';
    context.fillText(label, x + 18, 295);
    context.fillStyle = index === 2 ? '#12836c' : '#243f4e';
    context.font = '700 25px "Microsoft YaHei", sans-serif';
    context.fillText(`${formatNumber(value)} 万`, x + 18, 335);
  });
  const columns = ['年度', '期初价值', '能源', '保险', '路税', '保养', '年度使用', '累计成本', '期末残值', '净 TCO'];
  const widths = [65, 115, 105, 100, 85, 95, 115, 120, 115, 185];
  const x = 70;
  const y = 420;
  let cursor = x;
  context.fillStyle = '#102f42';
  context.fillRect(x, y, 1100, 58);
  context.fillStyle = '#ffffff';
  context.font = '14px "Microsoft YaHei", sans-serif';
  columns.forEach((label, index) => { context.fillText(label, cursor + 8, y + 36); cursor += widths[index]; });
  result.yearly.forEach((row, rowIndex) => {
    const rowY = y + 58 + rowIndex * 66;
    const values = [`第${row.year}年`, formatNumber(row.startValue), formatNumber(row.energy), formatNumber(row.insurance), formatNumber(row.roadTax), formatNumber(row.maintenance), formatNumber(row.usage), formatNumber(row.cumulative), formatNumber(row.endValue), formatNumber(row.net)];
    context.fillStyle = rowIndex % 2 ? '#f5f8fa' : '#ffffff';
    context.fillRect(x, rowY, 1100, 66);
    context.strokeStyle = '#e3eaee';
    context.strokeRect(x, rowY, 1100, 66);
    cursor = x;
    context.fillStyle = '#314b5b';
    context.font = '14px "Microsoft YaHei", sans-serif';
    values.forEach((value, index) => { context.fillText(value, cursor + 8, rowY + 40); cursor += widths[index]; });
  });
  context.fillStyle = '#758995';
  context.font = '15px "Microsoft YaHei", sans-serif';
  drawWrappedText(context, '年度使用成本 = 能源 + 保险 + 路税 + 保养；净 TCO = 累计持有成本 − 期末残值。第 6、7 年折损率沿用第 5 年。', 70, 1020, 1050, 28, 3);
  return canvas;
}

function createSensitivityCanvas(report) {
  const { canvas, context } = createBaseReportPage(report, '敏感性分析', '年度运营里程变化对各车型净 TCO 的影响');
  const mileages = [3, 6, 9, 12, 15, 18];
  const colors = ['#3977a8', '#20aa8c', '#e4a94f', '#7457cf', '#d65f57'];
  const series = getSchemeVehicles(report).map((vehicle, index) => ({ vehicle, color: colors[index % colors.length], values: mileages.map(mileage => calculateVehicle(vehicle, { ...report, mileage: mileage * 10000 }).net) }));
  const max = Math.max(...series.flatMap(item => item.values), 1) * 1.12;
  const left = 130;
  const top = 360;
  const width = 960;
  const height = 850;
  context.strokeStyle = '#e2e9ed';
  context.fillStyle = '#83949f';
  context.font = '14px "Microsoft YaHei", sans-serif';
  for (let index = 0; index <= 5; index += 1) {
    const y = top + height - index * height / 5;
    context.beginPath(); context.moveTo(left, y); context.lineTo(left + width, y); context.stroke();
    context.fillText(formatNumber(max * index / 5, 0), 70, y + 5);
  }
  mileages.forEach((mileage, index) => context.fillText(`${mileage} 万km`, left + index * width / 5 - 20, top + height + 35));
  series.forEach(item => {
    context.strokeStyle = item.color;
    context.lineWidth = 4;
    context.beginPath();
    item.values.forEach((value, index) => {
      const x = left + index * width / 5;
      const y = top + height - value / max * height;
      if (!index) context.moveTo(x, y); else context.lineTo(x, y);
    });
    context.stroke();
  });
  series.forEach((item, index) => {
    const x = 100 + (index % 3) * 360;
    const y = 1330 + Math.floor(index / 3) * 55;
    context.fillStyle = item.color;
    context.fillRect(x, y, 30, 4);
    context.fillStyle = '#526977';
    context.font = '15px "Microsoft YaHei", sans-serif';
    context.fillText(item.vehicle.name, x + 42, y + 6);
  });
  context.fillStyle = '#f4f7f9';
  context.fillRect(70, 1450, 1100, 110);
  context.fillStyle = '#617785';
  context.font = '15px "Microsoft YaHei", sans-serif';
  drawWrappedText(context, '测算方式：保持其他参数不变，仅调整统一年度运营里程。里程越高，能源成本差异对净 TCO 的影响越明显。', 95, 1490, 1030, 28, 2);
  return canvas;
}

function createReportPages(report, sections = { overview: true }) {
  const pages = [];
  if (sections.overview) pages.push(createReportCanvas(report));
  if (sections.parameters) pages.push(createParametersCanvas(report));
  if (sections.yearly) getSchemeVehicles(report).forEach(vehicle => pages.push(createYearlyCanvas(report, vehicle)));
  if (sections.sensitivity) pages.push(createSensitivityCanvas(report));
  return pages;
}

function canvasToPdf(canvases) {
  const pages = Array.isArray(canvases) ? canvases : [canvases];
  const encoder = new TextEncoder();
  const chunks = [encoder.encode('%PDF-1.4\n')];
  const offsets = [0];
  let offset = chunks[0].length;
  const push = chunk => { chunks.push(chunk); offset += chunk.length; };
  const addTextObject = (id, body) => {
    offsets[id] = offset;
    push(encoder.encode(`${id} 0 obj\n${body}\nendobj\n`));
  };
  const pageIds = pages.map((_, index) => 3 + index * 3);
  addTextObject(1, '<< /Type /Catalog /Pages 2 0 R >>');
  addTextObject(2, `<< /Type /Pages /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] /Count ${pages.length} >>`);
  pages.forEach((canvas, index) => {
    const pageId = pageIds[index];
    const imageId = pageId + 1;
    const contentId = pageId + 2;
    const imageName = `Im${index}`;
    const content = `q\n595.28 0 0 841.89 0 0 cm\n/${imageName} Do\nQ`;
    addTextObject(pageId, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /${imageName} ${imageId} 0 R >> >> /Contents ${contentId} 0 R >>`);
    const binary = atob(canvas.toDataURL('image/jpeg', 0.93).split(',')[1]);
    const image = new Uint8Array(binary.length);
    for (let byte = 0; byte < binary.length; byte += 1) image[byte] = binary.charCodeAt(byte);
    offsets[imageId] = offset;
    push(encoder.encode(`${imageId} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${canvas.width} /Height ${canvas.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${image.length} >>\nstream\n`));
    push(image);
    push(encoder.encode('\nendstream\nendobj\n'));
    addTextObject(contentId, `<< /Length ${content.length} >>\nstream\n${content}\nendstream`);
  });
  const xrefOffset = offset;
  const objectCount = 2 + pages.length * 3;
  let xref = `xref\n0 ${objectCount + 1}\n0000000000 65535 f \n`;
  for (let index = 1; index <= objectCount; index += 1) xref += `${String(offsets[index]).padStart(10, '0')} 00000 n \n`;
  xref += `trailer\n<< /Size ${objectCount + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`;
  push(encoder.encode(xref));
  const bytes = new Uint8Array(offset);
  let position = 0;
  chunks.forEach(chunk => { bytes.set(chunk, position); position += chunk.length; });
  return new Blob([bytes], { type: 'application/pdf' });
}

async function generateReportPdf(report, sections = { overview: true }) {
  await new Promise(resolve => requestAnimationFrame(resolve));
  const pages = createReportPages(report, sections);
  const blob = canvasToPdf(pages);
  const safeName = report.name.replace(/[\\/:*?"<>|]/g, '_');
  downloadBlob(`${safeName}_${report.years}年TCO评估.pdf`, blob);
}

function downloadBlob(name, blob) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function downloadFile(name, content, type) {
  const blob = new Blob(['\ufeff', content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let quoted = false;
  for (let index = 0; index < text.length; index += 1) {
    const char = text[index];
    if (char === '"' && quoted && text[index + 1] === '"') { cell += '"'; index += 1; }
    else if (char === '"') quoted = !quoted;
    else if (char === ',' && !quoted) { row.push(cell); cell = ''; }
    else if ((char === '\n' || char === '\r') && !quoted) {
      if (char === '\r' && text[index + 1] === '\n') index += 1;
      row.push(cell); cell = '';
      if (row.some(value => value.trim() !== '')) rows.push(row);
      row = [];
    } else cell += char;
  }
  row.push(cell);
  if (row.some(value => value.trim() !== '')) rows.push(row);
  if (!rows.length) return [];
  const headers = rows[0].map(header => header.replace(/^\ufeff/, '').trim());
  return rows.slice(1).map(values => Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ''])));
}

const importAliases = {
  brand: ['品牌', '车辆品牌'], name: ['车型', '车型名称', '车型名称*'], energy: ['能源类型'], drive: ['驱动形式'],
  chassis: ['二类底盘成本', '二类底盘购置成本'], body: ['上装成本', '上装购置成本'], subsidy: ['政府补贴', '政府购车补贴'],
  registration: ['上牌费用'], energyPrice: ['能源价格', '燃油价格', '充电价格'], consumption: ['百公里能耗', '每百公里能耗'],
  roadTax: ['每年路税'], maintenance: ['每年保养', '每年保养费用'], insuranceRate: ['保险费率', '保险费率(%)'],
  currency: ['货币'], dep1: ['第1年折损率', '第1年折损率(%)'], dep2: ['第2年折损率', '第2年折损率(%)'],
  dep3: ['第3年折损率', '第3年折损率(%)'], dep4: ['第4年折损率', '第4年折损率(%)'], dep5: ['第5年折损率', '第5年折损率(%)']
};
const importLabels = { brand: '品牌', name: '车型名称', energy: '能源类型', drive: '驱动形式', chassis: '二类底盘购置成本', body: '上装购置成本', subsidy: '政府购车补贴', registration: '上牌费用', energyPrice: '能源价格', consumption: '百公里能耗', roadTax: '每年路税', maintenance: '每年保养费用', insuranceRate: '保险费率', dep1: '第1年折损率', dep2: '第2年折损率', dep3: '第3年折损率', dep4: '第4年折损率', dep5: '第5年折损率' };

function rawVehicleValue(raw, key) {
  const alias = importAliases[key].find(name => Object.prototype.hasOwnProperty.call(raw, name));
  return alias ? raw[alias] : '';
}

function mapImportedVehicle(raw, index) {
  const missing = Object.keys(importLabels).filter(key => String(rawVehicleValue(raw, key) ?? '').trim() === '').map(key => importLabels[key]);
  if (missing.length) throw new Error(`第 ${index + 2} 行：${missing.join('、')} 未填写`);
  const numeric = {};
  ['chassis', 'body', 'subsidy', 'registration', 'energyPrice', 'consumption', 'roadTax', 'maintenance', 'insuranceRate', 'dep1', 'dep2', 'dep3', 'dep4', 'dep5'].forEach(key => {
    const value = Number.parseFloat(String(rawVehicleValue(raw, key)).replace(/[^\d.-]/g, ''));
    if (!Number.isFinite(value) || value < 0) throw new Error(`第 ${index + 2} 行：${importLabels[key]} 必须为不小于 0 的数字`);
    numeric[key] = value;
  });
  const energyText = String(rawVehicleValue(raw, 'energy'));
  return {
    brand: String(rawVehicleValue(raw, 'brand')).trim(), name: String(rawVehicleValue(raw, 'name')).trim(),
    energy: /纯电|electric/i.test(energyText) ? 'electric' : 'diesel', drive: String(rawVehicleValue(raw, 'drive')).trim(), spec: '导入车型',
    currency: String(rawVehicleValue(raw, 'currency') || currentCountry.currency).trim().toUpperCase(),
    chassis: numeric.chassis, body: numeric.body, subsidy: numeric.subsidy, registration: numeric.registration,
    energyPrice: numeric.energyPrice, consumption: numeric.consumption, roadTax: numeric.roadTax,
    maintenance: numeric.maintenance, insuranceRate: numeric.insuranceRate,
    depreciation: [numeric.dep1, numeric.dep2, numeric.dep3, numeric.dep4, numeric.dep5]
  };
}

$('#chooseFileBtn').addEventListener('click', () => $('#configFileInput').click());
$('#configFileInput').addEventListener('change', async event => {
  const file = event.target.files[0];
  pendingImportVehicles = [];
  if (!file) return;
  $('#fileChosen').classList.remove('is-hidden');
  try {
    const extension = file.name.split('.').pop().toLowerCase();
    if (!['csv', 'json'].includes(extension)) throw new Error('当前原型支持 CSV 或 JSON，请使用下载的 CSV 模板。');
    const text = await file.text();
    const data = extension === 'json' ? JSON.parse(text) : parseCsv(text);
    const rows = Array.isArray(data) ? data : data.vehicles;
    if (!Array.isArray(rows) || !rows.length) throw new Error('文件中没有可导入的车型记录。');
    pendingImportVehicles = rows.map(mapImportedVehicle);
    $('#fileChosen span').textContent = `${file.name} · ${pendingImportVehicles.length} 条记录校验通过`;
    $('#vehicleFormError').classList.add('is-hidden');
    showToast('配置文件校验通过', '全部必填参数完整，可确认导入。');
  } catch (error) {
    $('#fileChosen span').textContent = `${file.name} · 校验失败`;
    showFormError(error.message || '文件格式不正确，请检查模板。');
  }
});

$$('.template-download .text-btn, #page-imports .page-heading .btn').forEach(button => button.addEventListener('click', () => {
  const csv = '品牌,车型,能源类型,驱动形式,二类底盘成本,上装成本,政府补贴,上牌费用,能源价格,百公里能耗,每年路税,每年保养,保险费率,第1年折损率,第2年折损率,第3年折损率,第4年折损率,第5年折损率\n远程,星瀚H,纯电动,6×4,52.8,17,3,1.2,1.05,138,0.3,3.3,3,15,12,10,8,8\n';
  downloadFile('TCO车型导入模板.csv', csv, 'text/csv;charset=utf-8');
  showToast('完整参数模板已下载', '模板包含全部 TCO 基础参数与 5 年折损率。');
}));

const rangeBindings = [
  ['#dieselRange', '#dieselRangeValue', value => Number(value).toFixed(2)],
  ['#electricRange', '#electricRangeValue', value => Number(value).toFixed(2)],
  ['#mileageRange', '#mileageRangeValue', value => Number(value).toFixed(1)]
];
rangeBindings.forEach(([input, output, format]) => $(input).addEventListener('input', event => {
  $(output).textContent = format(event.target.value);
  $('.scenario-chip').textContent = '模拟场景';
}));
$('.reset-range').addEventListener('click', () => {
  [7, 1.05, 10].forEach((value, index) => {
    const [input, output, format] = rangeBindings[index];
    $(input).value = value;
    $(output).textContent = format(value);
  });
  $('.scenario-chip').textContent = '基准场景';
});

$$('.filter-pills button').forEach(button => button.addEventListener('click', () => {
  $$('button', button.parentElement).forEach(item => item.classList.remove('active'));
  button.classList.add('active');
}));
$('#scenarioName').addEventListener('change', () => showToast('方案名称已更新', $('#scenarioName').value));

renderAll();
renderReports();
