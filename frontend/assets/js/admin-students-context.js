import { AVATARS, avatarUrl, escapeHtml, formatDate } from '/assets/js/api.js';

export const elements = {
  table: document.getElementById('students-table'),
  searchInput: document.getElementById('search-input'),
  pageLabel: document.getElementById('page-label'),
  prevButton: document.getElementById('prev-page'),
  nextButton: document.getElementById('next-page'),
};

export const store = {
  page: 1,
  totalPages: 1,
  search: '',
  status: 'active',
  program: ['primary','secondary','highschool','chinese','korean'].includes(new URLSearchParams(location.search).get('program')) ? new URLSearchParams(location.search).get('program') : '',
  studentsById: new Map(),
  canCreateAccounts: false,
  canManageAccounts: true,
  canViewStudentEmail: false,
  adminScope: 'super',
};

export const avatarOptions = (selected) => AVATARS.map((avatar) => (
  `<option value="${avatar.key}"${avatar.key === selected ? ' selected' : ''}>${avatar.name}</option>`
)).join('');

function emailCell(student) {
  const email = String(student.email || '').trim();
  const gmail = /^[^@\s]+@gmail\.com$/i.test(email);
  const source = student.registrationSource === 'self' ? 'Tự đăng ký' : student.registrationSource === 'admin' ? 'Admin tạo' : '';
  return `<td class="student-email-cell"><div class="student-email">
    ${gmail ? `<span class="student-email-address">${escapeHtml(email)}</span>
    <span class="badge ${student.emailVerifiedAt ? 'badge-success' : 'badge-warning'}">${student.emailVerifiedAt ? 'Đã xác minh' : 'Chưa xác minh'}</span>
    ${student.emailVerifiedAt ? `<span class="muted student-email-date">Xác minh: ${formatDate(student.emailVerifiedAt)}</span>` : ''}` : '<span class="muted">Chưa có Gmail</span>'}
    ${source ? `<span class="muted student-email-source">${source}</span>` : ''}
  </div></td>`;
}

export function row(student) {
  const locked = student.locked;
  const deleted = store.status === 'deleted';
  const grade=Number(student.grade),gradeProgram=!student.grade?'chinese':grade<=5?'primary':grade<=9?'secondary':'highschool';
  const progressProgram=store.adminScope==='super'?(store.program||gradeProgram):store.adminScope;
  const canViewProgress=['chinese','korean','primary','secondary','highschool'].includes(progressProgram)&&!deleted;
  return `
    <tr>
      <td>
        <div style="display:flex;align-items:center;gap:.5rem">
          <img class="avatar avatar-sm" src="${avatarUrl(student.avatarKey)}" alt="">
          <div>${canViewProgress?`<button class="student-name-link" data-progress="${student.id}" data-program="${progressProgram}" type="button">${escapeHtml(student.displayName)}</button>`:`<strong>${escapeHtml(student.displayName)}</strong>`}<br><span class="muted">@${escapeHtml(student.username)}</span>${deleted&&student.deletionReason?`<p class="muted student-deletion-reason">Lý do: ${escapeHtml(student.deletionReason)}</p>`:''}</div>
        </div>
      </td>
      ${store.canViewStudentEmail ? emailCell(student) : ''}
      <td>${store.adminScope==='chinese'?'Tiếng Trung':store.adminScope==='primary'?'Tiểu học':store.adminScope==='secondary'?'THCS':store.adminScope==='highschool'?'THPT':student.grade === null ? 'Tiếng Trung' : `Lớp ${student.grade}`}</td>
      <td>${deleted ? '<span class="badge badge-danger">Đã xóa</span>' : locked ? '<span class="badge badge-danger">Đã khoá</span>' : '<span class="badge badge-success">Hoạt động</span>'}</td>
      <td>${formatDate(deleted ? student.deletedAt : student.createdAt, false)}</td>
      <td>
        <a class="btn btn-ghost btn-sm" href="/pages/admin/access-history/?account=${encodeURIComponent(student.id)}">Lịch sử truy cập</a>
        ${canViewProgress?`<button class="btn btn-ghost btn-sm" data-progress="${student.id}" data-program="${progressProgram}" type="button">Tiến độ</button>`:''}
        ${store.canManageAccounts?deleted?`<button class="btn btn-ghost btn-sm" data-restore-student="${student.id}" type="button">Khôi phục</button>`:`<div class="actions">
          <button class="btn btn-ghost btn-sm" data-edit="${student.id}" type="button">Sửa</button>
          <button class="btn btn-ghost btn-sm" data-password="${student.id}" type="button">Mật khẩu</button>
          <button class="btn ${locked ? 'btn-ghost' : 'btn-danger'} btn-sm" data-lock="${student.id}" data-locked="${locked}" type="button">${locked ? 'Mở khoá' : 'Khoá'}</button>
          <button class="btn btn-danger btn-sm" data-delete-student="${student.id}" type="button">Xóa</button>
        </div>`:'<span class="muted">Chỉ xem</span>'}
      </td>
    </tr>`;
}
