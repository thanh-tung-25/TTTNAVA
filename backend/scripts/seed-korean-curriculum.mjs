import { closePool, isPostgres, withTransaction } from '../src/config/db.js';
import { koreanBooks, koreanLessons } from '../src/data/korean-curriculum.js';

const apply = process.argv.includes('--apply');
const target = process.env.DB_DRIVER === 'postgres' ? process.env.PGHOST : process.env.DB_HOST;
const local = !target || ['localhost','127.0.0.1','::1'].includes(target.toLowerCase());
if (apply && !local) {
 console.error('Từ chối ghi danh mục Tiếng Hàn vào database không phải local.'); process.exitCode=1;
} else if (!apply) {
 console.log(`Xem trước: ${koreanBooks.length} quyển, ${koreanLessons.length} bài outline. Chạy với --apply để thêm vào database local.`);
} else try {
 const count=await withTransaction(async connection=>{
  const run=async(sql,params)=>(await connection.query(sql,params))[0];
  for(const book of koreanBooks) await run(isPostgres
   ? 'INSERT INTO korean_books(id,level_id,title,position) VALUES (?,?,?,?) ON CONFLICT(id) DO NOTHING'
   : 'INSERT IGNORE INTO korean_books(id,level_id,title,position) VALUES (?,?,?,?)',[book.id,book.level_id,book.title,book.position]);
  for(const row of koreanLessons){
   const id=`ko-b${row.book}-l${String(row.position).padStart(2,'0')}`;
   await run(isPostgres
    ? 'INSERT INTO korean_lessons(id,book_id,title,position,status) VALUES (?,?,?,?,?) ON CONFLICT(id) DO NOTHING'
    : 'INSERT IGNORE INTO korean_lessons(id,book_id,title,position,status) VALUES (?,?,?,?,?)',[id,row.book,row.title+' ('+row.korean+')',row.position,'outline']);
  }
  return koreanLessons.length;
 });
 console.log(`Đã đảm bảo danh mục ${count} bài và ${koreanBooks.length} quyển tồn tại; dữ liệu đã có được giữ nguyên.`);
}catch(error){console.error('Seed Tiếng Hàn thất bại:',error.message);process.exitCode=1;}finally{await closePool();}
