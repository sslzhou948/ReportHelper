const assert = require('assert');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const contract = JSON.parse(fs.readFileSync(path.join(__dirname, 'visual', 'layout-contract.json'), 'utf8'));

function read(file) {
  return fs.readFileSync(path.join(root, file), 'utf8');
}

const appWxss = read('miniprogram/app.wxss');
const homeWxss = read('miniprogram/pages/home/index.wxss');
const homeWxml = read('miniprogram/pages/home/index.wxml');
const recheckWxss = read('miniprogram/pages/recheck/index.wxss');
const recheckWxml = read('miniprogram/pages/recheck/index.wxml');
const recheckNewWxml = read('miniprogram/pages/recheck/new.wxml');
const recheckNewWxss = read('miniprogram/pages/recheck/new.wxss');
const recheckDetailWxml = read('miniprogram/pages/recheck/detail.wxml');
const recheckDetailWxss = read('miniprogram/pages/recheck/detail.wxss');
const profileWxss = read('miniprogram/pages/profile/index.wxss');
const profileWxml = read('miniprogram/pages/profile/index.wxml');
const metricDetailWxml = read('miniprogram/pages/health/metric-detail.wxml');
const metricDetailWxss = read('miniprogram/pages/health/metric-detail.wxss');
const healthSearchWxml = read('miniprogram/pages/health/search.wxml');
const healthSearchWxss = read('miniprogram/pages/health/search.wxss');
const pinnedManageWxml = read('miniprogram/pages/health/pinned-manage.wxml');
const pinnedManageWxss = read('miniprogram/pages/health/pinned-manage.wxss');
const manualEntryWxml = read('miniprogram/pages/record/manual-entry.wxml');
const manualEntryWxss = read('miniprogram/pages/record/manual-entry.wxss');
const customMetricsWxml = read('miniprogram/pages/profile/custom-metrics.wxml');
const customMetricsWxss = read('miniprogram/pages/profile/custom-metrics.wxss');
const trendChartWxml = read('miniprogram/components/trend-chart/trend-chart.wxml');
const trendChartWxss = read('miniprogram/components/trend-chart/trend-chart.wxss');
const trendChartJs = read('miniprogram/components/trend-chart/trend-chart.js');
const reportDetailWxss = read('miniprogram/pages/health/report-detail.wxss');
const uploadPickWxml = read('miniprogram/pages/upload/pick.wxml');
const uploadPickWxss = read('miniprogram/pages/upload/pick.wxss');
const uploadConfirmWxml = read('miniprogram/pages/upload/confirm.wxml');
const uploadConfirmWxss = read('miniprogram/pages/upload/confirm.wxss');
const uploadEditWxml = read('miniprogram/pages/upload/edit-detail.wxml');
const uploadEditWxss = read('miniprogram/pages/upload/edit-detail.wxss');
const uploadConflictWxml = read('miniprogram/pages/upload/conflict.wxml');
const uploadConflictWxss = read('miniprogram/pages/upload/conflict.wxss');
const iconGenerator = read('scripts/generate-ui-refresh-icons.js');
const appJs = read('miniprogram/app.js');
const wxmlFiles = [];

function walk(dir) {
  for (const entry of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
    const relativePath = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(relativePath);
    else if (entry.name.endsWith('.wxml')) wxmlFiles.push(relativePath);
  }
}

walk('miniprogram');

function getRule(source, selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = source.match(new RegExp(`${escaped}\\s*\\{([\\s\\S]*?)\\}`));
  assert.ok(match, `missing css rule: ${selector}`);
  return match[1];
}

function assertDecl(rule, declaration, message) {
  assert.ok(rule.includes(declaration), message || `missing declaration: ${declaration}`);
}

function assertPageBottomPadding(source, name, minRpx = 192) {
  const match = source.match(/padding-bottom:\s*calc\((\d+)rpx \+ env\(safe-area-inset-bottom\)\)/);
  assert.ok(match && Number(match[1]) >= minRpx, `${name} page must reserve more than the fixed bottom action height`);
}

assert.ok(appWxss.includes('--bg: #F7F5F0'), 'page background token must match Palette C canvas');
assert.ok(appWxss.includes('--primary: #C2593A'), 'primary color token must match Palette C terracotta');
assert.ok(appWxss.includes('padding: 0 32rpx'), 'page horizontal padding must be 16px / 32rpx');
assert.ok(appWxss.includes('border-radius: 44rpx'), 'card radius must be 22px / 44rpx');
assert.ok(appWxss.includes('height: 96rpx'), 'primary button height must be 48px / 96rpx');
assert.ok(appWxss.includes('calc(156rpx + env(safe-area-inset-bottom))'), 'tab pages must reserve tab bar height and safe area');

assert.ok(appJs.includes('wx.getMenuButtonBoundingClientRect'), 'custom top layout must read WeChat capsule geometry');
assert.ok(appJs.includes('capsuleBottom + 10'), 'home banner must use normal capsule-safe spacing');
assert.ok(appJs.includes('homeBannerPaddingTop + 124'), 'home banner height must stay near normal wireframe scale');
assert.ok(homeWxml.includes('layout.homeBannerPaddingTop'), 'home banner must use dynamic capsule-safe padding');
assert.ok(homeWxml.includes('layout.homeBannerMinHeight'), 'home banner must use dynamic min-height');
assert.ok(homeWxss.includes('padding-right: 188rpx'), 'home head must reserve right-side capsule area');
assert.ok(homeWxss.includes('width: 100%'), 'home cards must define full-width layout');
assert.ok(homeWxss.includes('height: 88rpx'), 'home action bar must keep the 44pt minimum touch height');
assert.ok(homeWxss.includes('.metric-sparkline'), 'home metric cards must include dynamic compact trend visuals');
assert.ok(!homeWxml.includes('<button class="upload-cta"'), 'home upload CTA must avoid native button layout');
assert.ok(!homeWxml.includes('<button class="card card-pad recheck-card"'), 'home recheck card must avoid native button layout');

for (const file of wxmlFiles) {
  assert.ok(!read(file).includes('<button'), `visual baseline must not use native button layout: ${file}`);
}

const homeActionBar = getRule(homeWxss, '.home-action-bar');
assertDecl(homeActionBar, 'display: flex', 'home action bar must arrange primary and secondary actions side-by-side');
const homeActionPrimary = getRule(homeWxss, '.home-action-primary');
assertDecl(homeActionPrimary, 'height: 88rpx', 'home primary action must meet 44pt touch height');

const homeRecheck = getRule(homeWxss, '.recheck-card');
assertDecl(homeRecheck, 'width: 100%', 'home recheck card must fill content width');
assertDecl(homeRecheck, 'min-height: 128rpx', 'home recheck card must match the upload action height');

const metricCard = getRule(homeWxss, '.metric-card');
assertDecl(metricCard, 'width: 227rpx', 'home metric card width must match refreshed reference');
assertDecl(metricCard, 'white-space: normal', 'home metric card text must wrap inside the fixed card');

const metricSparkline = getRule(homeWxss, '.metric-sparkline');
assertDecl(metricSparkline, 'width: 186rpx', 'home sparkline must keep a fixed drawing slot');
assertDecl(metricSparkline, 'height: 44rpx', 'home sparkline must keep a fixed drawing slot height');
assertDecl(metricSparkline, 'overflow: hidden', 'home sparkline must not escape the metric card');

const reportRow = getRule(homeWxss, '.report-row');
assertDecl(reportRow, 'display: flex', 'home report row must keep icon, text, status, and arrow aligned');
assertDecl(reportRow, 'align-items: center', 'home report row content must stay vertically centered');

const reportMain = getRule(homeWxss, '.report-main');
assertDecl(reportMain, 'flex: 1', 'home report main text must take remaining row width');
assertDecl(reportMain, 'min-width: 0', 'home report main text must be allowed to shrink horizontally');

assert.ok(!homeWxss.includes('.ocr-status-entry'), 'home OCR status must not use a cramped banner chip');
const ocrCard = getRule(homeWxss, '.ocr-card');
assertDecl(ocrCard, 'width: 100%', 'home OCR status card must use the available content width');
assertDecl(ocrCard, 'display: flex', 'home OCR status card must keep icon, text, and action aligned');

assert.ok(recheckWxml.includes('/assets/ui-refresh/recheck-calendar-large.png'), 'recheck next plan must use the refreshed calendar asset');
assert.ok(recheckWxml.includes('/assets/ui-refresh/recheck-add-circle.png'), 'recheck add-todo row must use the refreshed add asset');
assert.ok(recheckWxml.includes('class="plan-actions"'), 'recheck next plan must expose the two-action footer');
assert.ok(!recheckWxml.includes('recheck-new-action'), 'recheck top bar must not place actions near the WeChat capsule');
assert.ok(recheckWxml.includes('class="btn secondary" bindtap="goNew"'), 'recheck next card must keep add-plan as the secondary action');
assert.ok(!recheckWxml.includes('add-plan-link'), 'recheck future-plan header must not carry an extra add-plan chip');

const recheckHero = getRule(recheckWxss, '.recheck-hero');
assertDecl(recheckHero, 'padding: calc(var(--safe-top) - 98rpx) 36rpx 0', 'recheck hero must respect capsule-safe top spacing');

const nextCard = getRule(recheckWxss, '.next-card');
assertDecl(nextCard, 'padding: 28rpx 28rpx 20rpx', 'recheck next card must keep compact reference inner spacing');

const todoRow = getRule(recheckWxss, '.todo-row');
assertDecl(todoRow, 'min-height: 106rpx', 'recheck todo rows must keep a stable visual rhythm');
assertDecl(todoRow, 'align-items: center', 'recheck todo rows must vertically center checkbox, label, and status');

const todoSwipe = getRule(recheckWxss, '.todo-swipe');
assert.ok(!todoSwipe.includes('border-bottom'), 'recheck todo dividers must not be duplicated on the swipe wrapper');

const todoSwipeContent = getRule(recheckWxss, '.todo-swipe-content');
assertDecl(todoSwipeContent, 'border-bottom: 1rpx solid #EEE8E0', 'recheck todo rows must keep one visible soft divider');
assert.ok(!recheckWxss.includes('.todo-row::after'), 'recheck todo dividers must not use pseudo-lines that can visually double');

const futureRow = getRule(recheckWxss, '.future-row');
assertDecl(futureRow, 'min-height: 120rpx', 'recheck future plan rows must align with refreshed list row height');

const dateBlock = getRule(recheckWxss, '.date-block');
assertDecl(dateBlock, 'background: #F0EEEB', 'recheck future date block must match health time-view gray date style');
assertDecl(dateBlock, 'color: #2D2925', 'recheck future date text must use the health time-view date color');

const recheckPlanActions = getRule(recheckWxss, '.plan-actions');
assertDecl(recheckPlanActions, 'grid-template-columns: 1fr 1fr', 'recheck next card must keep two equal action buttons');

assert.ok(recheckWxml.includes('class="todo-compose"'), 'recheck index custom todo editor must use the shared compose panel');
assert.ok(recheckWxml.includes('bindconfirm="saveTodoDraft"'), 'recheck index custom todo editor must support keyboard confirm');

const recheckAddRow = getRule(recheckWxss, '.add-row');
assertDecl(recheckAddRow, 'border: 2rpx dashed #D0C9BF', 'recheck index add row must match the shared dashed add affordance');

const recheckCompose = getRule(recheckWxss, '.todo-compose');
assertDecl(recheckCompose, 'background: #FAF8F4', 'recheck index custom todo editor must match the shared light compose panel');

assert.ok(recheckNewWxml.includes('class="nav recheck-edit-nav"'), 'new recheck page must use the refreshed secondary nav');
assert.ok(recheckNewWxml.includes('class="card recheck-form-card"'), 'new recheck page must use the refreshed form card');
assert.ok(recheckNewWxml.includes('/assets/ui-refresh/recheck-plan-scan.png'), 'new recheck form must use refreshed image icons');
assert.ok(recheckNewWxml.includes('/assets/ui-refresh/recheck-add-circle.png'), 'new recheck add row must use the refreshed add asset');
assert.ok(recheckNewWxml.includes('class="todo-compose"'), 'new recheck custom todo editor must use a dedicated compose panel');
assert.ok(recheckNewWxml.includes('bindconfirm="saveTodoDraft"'), 'new recheck custom todo editor must support keyboard confirm');
assert.ok(recheckNewWxml.includes('catchtap="toggleAllTodos"'), 'new recheck todo select-all action must be wired');
assert.ok(recheckNewWxml.includes('class="pad new-save-zone"'), 'new recheck page must keep a dedicated bottom save rhythm');

const recheckNewNav = getRule(recheckNewWxss, '.recheck-edit-nav');
assertDecl(recheckNewNav, 'min-height: 186rpx', 'new recheck nav must reserve capsule-safe top space');
assertDecl(recheckNewNav, 'background: #F7F5F0', 'new recheck nav must match the warm refreshed shell');

const recheckNewFormRow = getRule(recheckNewWxss, '.form-row');
assertDecl(recheckNewFormRow, 'min-height: 96rpx', 'new recheck form rows must match the product row-height standard');

const recheckNewTodoRow = getRule(recheckNewWxss, '.todo-row');
assertDecl(recheckNewTodoRow, 'min-height: 104rpx', 'new recheck todo rows must stay slightly taller than compact form rows');

const recheckNewCompose = getRule(recheckNewWxss, '.todo-compose');
assertDecl(recheckNewCompose, 'background: #FAF8F4', 'new recheck custom todo editor must read as a light compose panel');

const recheckNewSaveButton = getRule(recheckNewWxss, '.new-save-zone .btn');
assertDecl(recheckNewSaveButton, 'height: 88rpx', 'new recheck save button must match refreshed bottom CTA height');

assert.ok(recheckDetailWxml.includes('class="nav recheck-edit-nav"'), 'recheck detail page must use the refreshed secondary nav');
assert.ok(recheckDetailWxml.includes('class="days-chip"'), 'recheck detail page must render the countdown as a refreshed chip');
assert.ok(!recheckDetailWxml.includes('class="row reminder-row"'), 'recheck detail reminders must stay hidden while reminders are not product-ready');
assert.ok(recheckDetailWxml.includes('class="todo-compose"'), 'recheck detail custom todo editor must use a dedicated compose panel');
assert.ok(!recheckDetailWxml.includes('reminder-compose'), 'recheck detail custom reminder editor must stay hidden while reminders are not product-ready');
assert.ok(recheckDetailWxml.includes('class="pad danger-zone"'), 'recheck detail destructive actions must use the two-column action zone');

const recheckDetailFormRow = getRule(recheckDetailWxss, '.form-row');
assertDecl(recheckDetailFormRow, 'min-height: 96rpx', 'recheck detail form rows must match the product row-height standard');

const recheckDetailTodoRow = getRule(recheckDetailWxss, '.todo-row');
assertDecl(recheckDetailTodoRow, 'min-height: 104rpx', 'recheck detail todo rows must stay consistent with new recheck todo rows');

const recheckDaysChip = getRule(recheckDetailWxss, '.days-chip');
assertDecl(recheckDaysChip, 'height: 58rpx', 'recheck detail countdown chip must remain compact');

const recheckDangerZone = getRule(recheckDetailWxss, '.danger-zone');
assertDecl(recheckDangerZone, 'grid-template-columns: 1fr 1fr', 'recheck detail destructive actions must stay side-by-side');

const sectionAction = getRule(homeWxss, '.section-action');
assertDecl(sectionAction, 'margin-left: auto', 'home section actions must be right aligned');
assertDecl(sectionAction, 'text-align: right', 'home section actions must align text to the right');

assert.ok(profileWxml.includes('class="page page-tab profile-ref-page"'), 'profile page must use the refreshed page shell');
assert.ok(profileWxml.includes('class="profile-hero"'), 'profile page must use the green refreshed hero');
assert.ok(profileWxml.includes('/assets/ui-refresh/profile-avatar-line.png'), 'profile card must use the refreshed profile avatar asset');
assert.ok(profileWxml.includes('/assets/ui-refresh/profile-folder.png'), 'profile menu must use refreshed line icons');
assert.ok(profileWxml.includes('/assets/ui-refresh/profile-logout.png'), 'profile logout must use the refreshed logout asset');
assert.ok(!profileWxml.includes('<view class="nav">'), 'profile page must not use the legacy white sticky nav');

const profileHero = getRule(profileWxss, '.profile-hero');
assertDecl(profileHero, 'height: 250rpx', 'profile hero must match the refreshed compact green header height');
assertDecl(profileHero, 'padding: calc(var(--safe-top) - 98rpx) 36rpx 0', 'profile hero must respect capsule-safe top spacing');

const profileShell = getRule(profileWxss, '.profile-shell');
assertDecl(profileShell, 'margin-top: -56rpx', 'profile warm content shell must overlap the green header');
assertDecl(profileShell, 'border-top-left-radius: 58rpx', 'profile content shell must keep the large rounded top edge');

const profileHead = getRule(profileWxss, '.profile-card-head');
assertDecl(profileHead, 'align-items: flex-start', 'profile card controls must align to the card top edge');
assertDecl(profileHead, 'gap: 30rpx', 'profile card must keep the reference avatar/text spacing');

const profileEdit = getRule(profileWxss, '.profile-edit');
assertDecl(profileEdit, 'align-self: flex-start', 'profile edit action must sit at the top-right of the profile card');
assertDecl(profileEdit, 'height: 60rpx', 'profile edit action must stay compact');
assertDecl(profileEdit, 'display: flex', 'profile edit action text must be vertically centered');

const profileMenuRow = getRule(profileWxss, '.profile-menu-row');
assertDecl(profileMenuRow, 'min-height: 88rpx', 'profile menu rows must keep a compact stable settings rhythm');
assertDecl(profileMenuRow, 'display: flex', 'profile menu rows must align icon, label, value, and chevron');

const profileSectionTitle = getRule(profileWxss, '.profile-section-title');
assertDecl(profileSectionTitle, 'font-weight: 800', 'profile section titles must align with refreshed page title hierarchy');

const profileMenuLabel = getRule(profileWxss, '.profile-menu-label');
assertDecl(profileMenuLabel, 'font-weight: 400', 'profile menu labels must use normal body weight');

const profileMenuValue = getRule(profileWxss, '.profile-menu-value');
assertDecl(profileMenuValue, 'font-weight: 400', 'profile menu secondary values must use normal body weight');
assertDecl(profileMenuValue, 'text-align: right', 'profile menu secondary values must align to the right');
assertDecl(profileMenuValue, 'text-overflow: ellipsis', 'profile menu secondary values must not break the card');

const profileLogout = getRule(profileWxss, '.profile-logout-card');
assertDecl(profileLogout, 'height: 96rpx', 'profile logout action must align with the refreshed button rhythm');

assert.ok(metricDetailWxml.includes('class="pin-action'), 'metric detail follow control must be a readable text action');
assert.ok(metricDetailWxml.includes('已关注'), 'metric detail follow control must expose current state as text');
assert.ok(!metricDetailWxml.includes('★'), 'metric detail follow control must not rely on a tiny star icon');

const pinAction = getRule(metricDetailWxss, '.pin-action');
assertDecl(pinAction, 'min-width: 128rpx', 'metric detail follow action must be easy to tap and read');
assertDecl(pinAction, 'height: 56rpx', 'metric detail follow action must stay compact but legible');

assert.ok(healthSearchWxml.includes('class="page search-ref-page"'), 'health search must use the refreshed 09 page shell');
assert.ok(healthSearchWxml.includes('/assets/ui-refresh/search-soft.png'), 'health search must use the refreshed search icon asset');
assert.ok(healthSearchWxml.includes('class="result-icon"'), 'health search rows must include visual category icons');

const searchBox = getRule(healthSearchWxss, '.search-box');
assertDecl(searchBox, 'height: 96rpx', 'health search box must match the reference input height');
assertDecl(searchBox, 'border: 3rpx solid #C2593A', 'health search focused box must keep the Palette C terracotta outline');

const searchResultRow = getRule(healthSearchWxss, '.search-result-row');
assertDecl(searchResultRow, 'min-height: 120rpx', 'health search result rows must match the refreshed list rhythm');

const searchHelper = getRule(healthSearchWxss, '.search-helper');
assertDecl(searchHelper, 'width: 456rpx', 'health search helper must stay compact and centered');

assert.ok(pinnedManageWxml.includes('class="pin-notice"'), 'pinned manage must render the refreshed guidance notice');
assert.ok(pinnedManageWxml.includes('已关注 <text>{{pinnedCount}}</text> / {{pinnedLimit}}'), 'pinned manage must render the live followed count');
assert.ok(!pinnedManageWxml.includes('drag-handle'), 'pinned manage must not draw fake drag handles without sorting support');

const pinNotice = getRule(pinnedManageWxss, '.pin-notice');
assertDecl(pinNotice, 'min-height: 134rpx', 'pinned manage notice must match the reference guidance card height');
assertDecl(pinNotice, 'border: 1rpx solid #E8C4B6', 'pinned manage notice must use the soft warm terracotta outline');

const pinRow = getRule(pinnedManageWxss, '.pin-row');
assertDecl(pinRow, 'min-height: 120rpx', 'pinned manage rows must match the refreshed list rhythm');

const guideRow = getRule(pinnedManageWxss, '.guide-row');
assertDecl(guideRow, 'min-height: 92rpx', 'pinned manage guide row must remain a compact secondary action');

assert.ok(manualEntryWxml.includes('class="card template-hero"'), 'manual entry must render the refreshed template hero card');
assert.ok(manualEntryWxml.includes('/assets/ui-refresh/manual-calendar.png') && manualEntryWxml.includes('/assets/ui-refresh/manual-result.png'), 'manual entry form rows must use refreshed image icons');
assert.ok(manualEntryWxml.includes('class="field-chevron"'), 'manual entry picker rows must expose a consistent chevron affordance');
assert.ok(manualEntryWxml.includes('/assets/ui-refresh/manual-save-white.png'), 'manual entry bottom primary action must use the refreshed save icon');

const manualNav = getRule(manualEntryWxss, '.manual-entry-nav');
assertDecl(manualNav, 'min-height: 186rpx', 'manual entry nav must match the refreshed edit-page nav height');
assertDecl(manualNav, 'padding: 122rpx 32rpx 20rpx', 'manual entry nav must match new recheck page capsule-safe rhythm');

const manualHero = getRule(manualEntryWxss, '.template-hero');
assertDecl(manualHero, 'min-height: 144rpx', 'manual entry template hero must keep the reference compact height');
assertDecl(manualHero, 'background: linear-gradient(135deg, #FDF4EF 0%, #F8E8DF 100%)', 'manual entry template hero must use the soft warm terracotta surface');

const manualFormRow = getRule(manualEntryWxss, '.form-row');
assertDecl(manualFormRow, 'min-height: 100rpx', 'manual entry form rows must align with the product row rhythm');
assertDecl(manualFormRow, 'border-bottom: 1rpx solid #E7E1D9', 'manual entry form rows must use one clean divider');

const manualFieldLabel = getRule(manualEntryWxss, '.field-label');
assertDecl(manualFieldLabel, 'font-weight: 400', 'manual entry body labels must not be bold by default');

assert.ok(customMetricsWxml.includes('class="template-search-box"') && customMetricsWxml.includes('bindtap="openFilter"'), 'custom metrics must render the refreshed search and working filter controls');
assert.ok(customMetricsWxml.includes('class="template-form-list"') && customMetricsWxml.includes('bindtap="openMetric"'), 'custom metrics must use row-form editing and row tap routing');
assert.ok(customMetricsWxml.includes('/assets/ui-refresh/manual-filter.png') && customMetricsWxml.includes('src="{{item.icon}}"'), 'custom metrics must use image icons for filters and template rows');

const customNav = getRule(customMetricsWxss, '.custom-metrics-nav');
assertDecl(customNav, 'min-height: 186rpx', 'custom metrics nav must match the refreshed edit-page nav height');
assertDecl(customNav, 'padding: 122rpx 32rpx 20rpx', 'custom metrics nav must match new recheck page capsule-safe rhythm');

assert.ok(!customMetricsWxml.includes('add-template-action'), 'custom metrics add action must not sit under the WeChat capsule');
assert.ok(customMetricsWxml.includes('class="template-add-inline"') && customMetricsWxml.includes('bindtap="startCreate"'), 'custom metrics must expose add template action outside the capsule nav');

const customAddInline = getRule(customMetricsWxss, '.template-add-inline');
assertDecl(customAddInline, 'height: 76rpx', 'custom metrics inline add action must match the search and filter control height');
assertDecl(customAddInline, 'background: #FBF0EB', 'custom metrics inline add action must use the soft warm terracotta action surface');

const customTools = getRule(customMetricsWxss, '.template-tools');
assertDecl(customTools, 'grid-template-columns: 1fr 128rpx', 'custom metrics search and filter must share one stable row');

const customSearchBox = getRule(customMetricsWxss, '.template-search-box');
assertDecl(customSearchBox, 'height: 76rpx', 'custom metrics search box must use the shared toolbar control height');

const customFilterChip = getRule(customMetricsWxss, '.filter-chip');
assertDecl(customFilterChip, 'height: 76rpx', 'custom metrics filter chip must use the shared toolbar control height');

const customFormRow = getRule(customMetricsWxss, '.form-row');
assertDecl(customFormRow, 'min-height: 94rpx', 'custom metrics edit form rows must match the compact row standard');
assertDecl(customFormRow, 'border-bottom: 1rpx solid #E7E1D9', 'custom metrics edit rows must use one clean divider');

const customMetricRow = getRule(customMetricsWxss, '.metric-row');
assertDecl(customMetricRow, 'min-height: 112rpx', 'custom metrics list rows must match the refreshed list rhythm');
for (const iconName of [
  'manual-calendar.png',
  'manual-filter.png',
  'manual-flask-circle.png',
  'manual-hospital.png',
  'manual-note.png',
  'manual-range.png',
  'manual-reference.png',
  'manual-result.png',
  'manual-save-white.png',
  'manual-status.png',
  'manual-unit.png'
]) {
  assert.ok(fs.existsSync(path.join(root, 'miniprogram', 'assets', 'ui-refresh', iconName)), `manual entry icon asset must exist: ${iconName}`);
}
assert.ok(iconGenerator.includes("drawIcon('manual-flask-circle.png'") && iconGenerator.includes("drawIcon('manual-filter.png'"), 'manual entry visual assets must stay reproducible from the UI refresh icon generator');

assert.ok(trendChartWxml.includes('wx:for="{{yTicks}}"'), 'trend chart must render y-axis ticks');
assert.ok(trendChartWxml.includes('wx:for="{{refLines}}"'), 'trend chart must render latest reference limit lines');
assert.ok(trendChartWxml.includes('wx:if="{{refBand}}"'), 'trend chart must render a range band when both reference limits are available');
assert.ok(trendChartWxml.includes('class="point-label"'), 'trend chart must render compact value labels for each point');
assert.ok(trendChartJs.includes('latestRefLow') && trendChartJs.includes('latestRefHigh'), 'trend chart reference lines must use the latest numeric limits');
assert.ok(trendChartJs.includes('formatDateLabel'), 'trend chart x-axis labels must show real report dates');
assert.ok(trendChartJs.includes("`${Number(month)}/${Number(day)}`"), 'trend chart x-axis labels must use month/day format to avoid looking like metric values');
assert.ok(trendChartJs.includes('pointGap'), 'trend chart points must be evenly spaced rather than true-date mapped');

const axisY = getRule(trendChartWxss, '.axis-y');
assertDecl(axisY, 'left: 72rpx', 'trend chart y-axis must reserve label space');

const refLine = getRule(trendChartWxss, '.ref-line');
assertDecl(refLine, 'border-top: 2rpx dashed var(--hig-ok)', 'trend chart reference line must be visibly distinct');

assert.ok(reportDetailWxss.includes('padding-bottom: calc(168rpx + env(safe-area-inset-bottom))'), 'report detail must reserve space for fixed bottom actions');

assert.ok(uploadPickWxml.includes('class="page upload-ref-page upload-page"'), 'upload picker must use the refreshed upload page shell');
assert.ok(uploadPickWxml.includes('/assets/ui-refresh/upload-tip-plus-tabler.png'), 'upload picker quality tip must use a filled plus icon from a standard icon library');
assert.ok(uploadPickWxml.includes('/assets/ui-refresh/upload-camera-tabler.png'), 'upload picker camera action must use a standard icon-library source asset');
assert.ok(uploadPickWxml.includes('/assets/ui-refresh/upload-photo-tabler.png'), 'upload picker album action must use a standard icon-library source asset');
assert.ok(uploadPickWxml.includes('/assets/ui-refresh/upload-paperclip-tabler.png'), 'upload picker grouping affordance must use a standard icon-library paperclip source asset');
assert.ok(uploadPickWxml.includes('/assets/ui-refresh/upload-x-tabler.png'), 'upload picker remove affordance must use a standard icon-library x source asset');
assert.ok(uploadPickWxml.includes('/assets/ui-refresh/upload-plus-tabler.png'), 'upload picker add affordance must use a standard icon-library plus source asset');
assert.ok(uploadPickWxml.includes('class="merge-helper"'), 'upload picker must keep visible multi-page merge guidance');
assert.ok(uploadPickWxml.includes('groupReportNo') && uploadPickWxml.includes('groupPageIndex') && uploadPickWxml.includes('groupPageCount'), 'upload picker merged photos must label report number and in-report page order');
assert.ok(uploadPickWxml.includes('groupToneClass'), 'upload picker merged photo groups must carry a visible group tone class');
assert.ok(!uploadPickWxml.includes('<view class="upload-icon">拍'), 'upload picker must not use text glyphs as action icons');

const uploadAction = getRule(uploadPickWxss, '.upload-action');
assertDecl(uploadAction, 'min-height: 102rpx', 'upload action cards must keep the reference height rhythm');
assertDecl(uploadAction, 'display: flex', 'upload action cards must align icon and labels');

const uploadTipTitle = getRule(uploadPickWxss, '.tip-title');
assertDecl(uploadTipTitle, 'font-weight: 600', 'upload tip title must avoid heavy title weight');

const uploadActionTitle = getRule(uploadPickWxss, '.upload-action-title');
assertDecl(uploadActionTitle, 'font-weight: 600', 'upload action titles must avoid heavy title weight');

const uploadSectionTitle = getRule(uploadPickWxss, '.upload-section-title');
assertDecl(uploadSectionTitle, 'font-weight: 600', 'upload selected-count label must avoid heavy title weight');

const uploadPhotoGrid = getRule(uploadPickWxss, '.photo-grid');
assertDecl(uploadPhotoGrid, 'grid-template-columns: repeat(3, 1fr)', 'upload photo grid must stay three columns');

const uploadPhoto = getRule(uploadPickWxss, '.photo');
assertDecl(uploadPhoto, 'height: 224rpx', 'upload photo cards must keep the reference thumbnail rhythm');
assertDecl(uploadPhoto, 'overflow: hidden', 'upload photo cards must clip thumbnails and overlays');

const uploadGroupedPhoto = getRule(uploadPickWxss, '.photo.grouped');
assertDecl(uploadGroupedPhoto, 'background: #FFFFFF', 'upload merged photo groups must read as deliberate report bundles');

const uploadGroupBadge = getRule(uploadPickWxss, '.group-badge');
assertDecl(uploadGroupBadge, 'font-weight: 700', 'upload merged report number badge must be visually prominent');

const uploadGroupPageBadge = getRule(uploadPickWxss, '.group-page-badge');
assertDecl(uploadGroupPageBadge, 'font-size: 20rpx', 'upload merged page-order badge must stay compact inside thumbnails');

const uploadPhotoIndex = getRule(uploadPickWxss, '.photo-index');
assertDecl(uploadPhotoIndex, 'width: 100rpx', 'upload photo index pill must match the reference label width');
assertDecl(uploadPhotoIndex, 'font-size: 26rpx', 'upload photo index text must match the reference label scale');
assertDecl(uploadPhotoIndex, 'white-space: nowrap', 'upload photo index text must stay on one line');

assert.ok(fs.existsSync(path.join(root, 'miniprogram', 'assets', 'ui-refresh', 'upload-paperclip-tabler.png')), 'upload paperclip asset must be generated from a standard icon-library source');
assert.ok(iconGenerator.includes("drawIcon('upload-info.png'") && iconGenerator.includes("drawIcon('upload-split.png'") && iconGenerator.includes("drawIcon('upload-report-sample.png'"), 'upload visual assets must stay reproducible from the UI refresh icon generator');

assert.ok(uploadConfirmWxml.includes('class="page upload-ref-page confirm-page"'), 'upload confirm must use the refreshed upload page shell');
assert.ok(uploadConfirmWxml.includes('class="confirm-notice info"'), 'upload confirm must render the green information notice');
assert.ok(uploadConfirmWxml.includes('class="confirm-report-card'), 'upload confirm must render refreshed report cards');
assert.ok(uploadConfirmWxml.includes('class="detail-pill'), 'upload confirm must use inline detail action pills');
assert.ok(uploadConfirmWxml.includes('class="report-action-footer"'), 'upload confirm must use a single bottom operation bar inside report cards');
assert.ok(uploadConfirmWxml.includes('/assets/ui-refresh/upload-trash.png'), 'upload confirm remove action must use a refreshed image icon');
assert.ok(uploadConfirmWxml.includes('/assets/ui-refresh/upload-split.png'), 'upload confirm split action must use a refreshed image icon');
assert.ok(!uploadConfirmWxml.includes('class="btn subtle'), 'upload confirm report actions must not fall back to stacked button styling');

const confirmReportCard = getRule(uploadConfirmWxss, '.confirm-report-card');
assertDecl(confirmReportCard, 'border-radius: 24rpx', 'upload confirm report cards must keep compact rounded corners');
assertDecl(confirmReportCard, 'overflow: hidden', 'upload confirm report card footer dividers must clip to card radius');

const confirmReportBody = getRule(uploadConfirmWxss, '.report-card-body');
assertDecl(confirmReportBody, 'display: flex', 'upload confirm report cards must align source thumbnail and metadata');
assertDecl(confirmReportBody, 'gap: 22rpx', 'upload confirm report card thumbnail gap must stay stable');

const confirmThumb = getRule(uploadConfirmWxss, '.page-thumb');
assertDecl(confirmThumb, 'width: 142rpx', 'upload confirm thumbnail width must match the refreshed card density');
assertDecl(confirmThumb, 'height: 170rpx', 'upload confirm thumbnail height must match the refreshed card density');

const confirmActionFooter = getRule(uploadConfirmWxss, '.report-action-footer');
assertDecl(confirmActionFooter, 'grid-template-columns: 1fr 1fr', 'upload confirm report footer must keep two equal actions');
assertDecl(confirmActionFooter, 'border-top: 1rpx solid #E7E1D9', 'upload confirm report footer must use one clean divider');

assert.ok(uploadEditWxml.includes('class="page upload-ref-page edit-page"'), 'upload edit detail must use the refreshed upload shell');
assert.ok(uploadEditWxml.includes('class="detail-notice warn"'), 'upload edit detail must render the warning notice as a structured visual component');
assert.ok(uploadEditWxml.includes('source-preview-check-icon'), 'upload edit detail source photos must show the refreshed selected marker asset');

const uploadEditThumb = getRule(uploadEditWxss, '.source-preview-thumb');
assertDecl(uploadEditThumb, 'width: 152rpx', 'upload edit source photo thumbnails must use the compact landscape ratio from the reference');
assertDecl(uploadEditThumb, 'height: 88rpx', 'upload edit source photo thumbnails must use the compact landscape ratio from the reference');

const uploadEditBottomGrid = getRule(uploadEditWxss, '.bottom-grid');
assertDecl(uploadEditBottomGrid, 'grid-template-columns: 1fr 1fr', 'upload edit bottom actions must keep balanced button widths');

const uploadEditRefEditor = getRule(uploadEditWxss, '.ref-editor');
assertDecl(uploadEditRefEditor, 'flex-direction: column', 'upload edit reference controls must not squeeze labels and range inputs into one row');

const uploadEditRefModeRow = getRule(uploadEditWxss, '.ref-mode-row');
assertDecl(uploadEditRefModeRow, 'grid-template-columns: 92rpx 156rpx', 'upload edit reference mode picker must keep enough width for Chinese labels');

const uploadEditPickerMini = getRule(uploadEditWxss, '.picker-mini');
assertDecl(uploadEditPickerMini, 'white-space: nowrap', 'upload edit picker labels must not wrap vertically');

assert.ok(uploadConflictWxml.includes('class="page upload-ref-page conflict-page"'), 'upload conflict must use the refreshed upload shell');
assert.ok(uploadConflictWxml.includes('class="detail-notice info"'), 'upload conflict must render the duplicate warning as a green information notice');

const conflictOption = getRule(uploadConflictWxss, '.option');
assertDecl(conflictOption, 'min-height: 92rpx', 'upload conflict candidate options must keep a stable touch target');
assertDecl(conflictOption, 'border-radius: 12rpx', 'upload conflict candidate options must match the compact reference radius');

for (const [name, source] of [
  ['upload pick', uploadPickWxss],
  ['upload confirm', uploadConfirmWxss],
  ['upload edit', uploadEditWxss],
  ['upload conflict', uploadConflictWxss]
]) {
  assertPageBottomPadding(source, name);
  assert.ok(source.includes('env(safe-area-inset-bottom)'), `${name} bottom action must respect safe area`);
}

for (const device of contract.devices) {
  assert.ok(device.cssWidth >= 360 && device.cssWidth <= 430, `unsupported device width: ${device.name}`);
  assert.ok(device.cssHeight >= 760, `device height too small for baseline: ${device.name}`);
}

console.log(`Visual contract passed: ${contract.devices.length} device baselines, ${contract.rules.length} layout rules`);
