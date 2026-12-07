import { mountAccountMenu } from './account-menu.js';
import './bento-dashboard.js';
import { AppState, DEFAULT_CLASSES, getCurrentUserClassScope, getLoggedInStudent } from '../grades.js';
const $ = id => document.getElementById(id);
export function syncReportExportScope() {
  if (AppState.activeTab !== 'tab-reports') return;
  const scope = getCurrentUserClassScope();
  const selected = scope || (AppState.role === 'student' ? getLoggedInStudent()?.class : $('reportsClassSelect')?.value) || 'all';
  AppState.currentSheetClass = selected;
}
function renderReportCenter() {
  const select = $('reportsClassSelect'); if (!select) return;
  const student = AppState.role === 'student';
  const scope = getCurrentUserClassScope() || (student ? getLoggedInStudent()?.class : null);
  const old = select.value;
  select.replaceChildren(...(scope ? [scope] : ['', ...DEFAULT_CLASSES]).map(value => new Option(value ? `Lớp ${value}` : 'Chọn lớp để tải', value)));
  select.value = scope || (DEFAULT_CLASSES.includes(old) ? old : ''); select.disabled = Boolean(scope) || student;
  document.querySelectorAll('#tab-reports .export-unit-only').forEach(element => { element.hidden = student || AppState.role === 'guest'; });

}
$('reportsClassSelect')?.addEventListener('change', syncReportExportScope);
$('reportsYearSelect')?.addEventListener('change', syncReportExportScope);
window.addEventListener('report-role-change', renderReportCenter);
renderReportCenter();
let exportDialogPending = false;
export async function requestReportOptions(kind) {
  if (exportDialogPending || !['admin', 'company_officer'].includes(AppState.role) && !AppState.role?.startsWith('class_leader_')) return false;
  if (['honors', 'scholarships'].includes(kind)) return true;
  if (kind === 'class' && getCurrentUserClassScope()) return true;
  const dialog = $('reportExportDialog');
  if (!dialog) return false;
  const options = [
    { kind: 'class', group: 'reportClassOption', select: 'reportsClassSelect', title: 'Tải bảng điểm lớp', description: 'Chọn lớp cần tải bảng điểm.' },
    { kind: 'year', group: 'reportYearOption', select: 'rankingYearSelect', title: 'Tải xếp hạng điểm', description: 'Chọn năm học để xếp hạng và tải file.' },
    { kind: 'semester', group: 'reportSemesterOption', select: 'failedStudentsSemesterSelect', title: 'Tải danh sách học viên rớt môn', description: 'Chọn học kỳ cần xuất danh sách.' }
  ];
  const selected = options.find(option => option.kind === kind);
  if (!selected) return false;
  exportDialogPending = true;
  for (const option of options) {
    const active = option === selected;
    $(option.group).hidden = !active;
    $(option.select).required = active;
    $(option.select).disabled = !active;
  }
  if (kind !== 'class') $(selected.select).value = '';
  $('reportExportDialogTitle').textContent = selected.title;
  $('reportExportDialogDescription').textContent = selected.description;
  return new Promise(resolve => {
    dialog.addEventListener('close', () => {
      exportDialogPending = false;
      $('reportsClassSelect').disabled = Boolean(getCurrentUserClassScope()) || AppState.role === 'student';
      resolve(dialog.returnValue === 'download');
    }, { once: true });
    dialog.returnValue = '';
    dialog.showModal();
    $(selected.select).focus();
  });
}
$('reportExportCancel')?.addEventListener('click', () => $('reportExportDialog').close('cancel'));
$('reportExportForm')?.addEventListener('submit', event => {
  event.preventDefault();
  if ($('reportExportForm').reportValidity()) $('reportExportDialog').close('download');
});
window.addEventListener('report-role-change', () => { if ($('reportExportDialog')?.open) $('reportExportDialog').close('cancel'); });
mountAccountMenu(document.querySelector('.u040-me'), $('btnLogout'));
