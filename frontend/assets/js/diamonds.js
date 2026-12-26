import { api, escapeHtml, formatDate } from '/assets/js/api.js';
import { emptyState, initPage, setDiamondTotal } from '/assets/js/ui.js';

const REASONS = {
  practice_complete: ['✏️', 'Hoàn thành luyện tập'],
  practice_perfect: ['🌟', 'Luyện tập đúng hết'],
  exam_complete: ['⏱️', 'Hoàn thành bài thi'],
  exam_perfect: ['🏅', 'Bài thi đúng hết'],
  challenge_win: ['⚔️', 'Thắng trận thách đấu'],
  challenge_loss: ['🤝', 'Hoàn thành trận thách đấu'],
  challenge_draw: ['🤝', 'Hoà trận thách đấu'],
  chinese_complete: ['📚', 'Tiếng Trung: đạt từ 70%'],
  chinese_perfect: ['🌟', 'Tiếng Trung: đúng hết'],
  chinese_low: ['📘', 'Tiếng Trung: kết quả dưới 70%'],
  korean_complete: ['📚', 'Tiếng Hàn: đạt từ 70%'],
  korean_perfect: ['🌟', 'Tiếng Hàn: đúng hết'],
  korean_low: ['📘', 'Tiếng Hàn: kết quả dưới 70%'],
  quest_reward: ['★', 'Thưởng nhiệm vụ học tập'],
  store_purchase: ['🎨', 'Đổi vật phẩm góc học'],
  store_refund: ['↩️', 'Hoàn kim cương đổi vật phẩm'],
};

function row(item) {
  const [icon, label] = REASONS[item.reason] ?? ['💎', item.reason];
  return `
    <div class="ledger-row">
      <span aria-hidden="true">${icon}</span>
      <div>
        <strong>${escapeHtml(label)}</strong><br>
        <time>${formatDate(item.createdAt)}</time>
      </div>
      <span class="ledger-amount">${item.amount > 0 ? '+' : ''}${item.amount}</span>
    </div>`;
}

async function main() {
  await initPage('student', 'diamonds');
  const payload = await api('/api/v1/diamonds/summary');
  const data = payload.data;
  setDiamondTotal(data.total,data.programs);
  document.getElementById('diamond-total').textContent = data.total.toLocaleString('vi-VN');
  document.getElementById('diamond-week').textContent = `Kiếm tuần này: ${data.week.toLocaleString('vi-VN')}`;
  document.getElementById('diamond-month').textContent = `Kiếm tháng này: ${data.month.toLocaleString('vi-VN')}`;
  const programs=document.getElementById('diamond-programs');
  programs.replaceChildren(...Object.entries({primary:'Tiểu học',secondary:'THCS',highschool:'THPT',chinese:'Tiếng Trung',korean:'Tiếng Hàn'}).map(([key,label])=>{
    const badge=document.createElement('span');badge.className='badge badge-warning';
    badge.textContent=label+': '+Number(data.programs?.[key]?.total||0).toLocaleString('vi-VN')+' 💎';return badge;
  }));
  document.getElementById('ledger-list').innerHTML = data.recent.length
    ? data.recent.map(row).join('')
    : emptyState('💎', 'Chưa có kim cương nào', 'Con luyện tập hoặc thi để nhận kim cương nhé!');
}

main().catch((error) => {
  document.getElementById('ledger-list').innerHTML = emptyState('😿', 'Không tải được kim cương', error.message);
});
