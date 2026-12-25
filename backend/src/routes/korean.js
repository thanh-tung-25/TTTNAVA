import {Router} from 'express';
import {authenticateToken,requireAdmin,requirePlayer,requireStudent,requireAdminScope} from '../middlewares/auth.js';
import {requireCourse} from '../services/course-service.js';
import {asyncHandler,AppError} from '../utils/errors.js';
import {uploadDocx} from '../middlewares/upload-docx.js';
import {rateLimit} from '../middlewares/rate-limit.js';
import {query} from '../config/db.js';
import {adminScopeOf} from '../utils/admin-permissions.js';
import * as service from '../services/korean.js';

const router=Router(),handle=fn=>asyncHandler(async(req,res)=>{res.set('Cache-Control','private, no-store');res.json({data:await fn(req)});});
router.use(authenticateToken,requirePlayer);
router.use(asyncHandler(async(req,_res,next)=>{
 if(req.user.role==='admin')return ['super','korean'].includes(adminScopeOf(req.user))?next():requireAdminScope('super')(req,_res,next);
 const selected=Number((req.get('X-Course-Id')||'').match(/^korean-([1-3])$/)?.[1])||1;const match=req.path.match(/^\/(books|lessons|items|reviews)\/([^/]+)/);let level=selected;
 if(match){const [,kind,id]=match;let row;if(kind==='books')row=(await query('SELECT level_id FROM korean_books WHERE id=?',[id]))[0];else if(kind==='lessons')row=(await query('SELECT b.level_id FROM korean_lessons l JOIN korean_books b ON b.id=l.book_id WHERE l.id=?',[id]))[0];else row=(await query('SELECT b.level_id FROM korean_items i JOIN korean_lessons l ON l.id=i.lesson_id JOIN korean_books b ON b.id=l.book_id WHERE i.id=?',[id]))[0];if(row)level=Number(row.level_id);}
 await requireCourse(req.user.id,`korean-${Math.max(1,Math.min(3,level))}`);next();
}));
router.get('/catalog',handle(req=>service.catalog(req.user.role==='admin',Number((req.get('X-Course-Id')||'').match(/^korean-([1-3])$/)?.[1])||1)));
router.get('/hangeul',handle(req=>service.hangeulProgress(req.user.id).then(progress=>({...service.hangeulCourse(),progress}))));
router.put('/hangeul/progress',requireStudent,handle(req=>service.saveHangeulProgress(req.user.id,req.body)));
router.get('/lessons/:id',handle(req=>service.lesson(req.params.id,req.user.role==='admin',req.user.id)));
router.put('/lessons/:id/progress',requireStudent,handle(req=>service.markProgress(req.user.id,req.params.id,req.body)));
router.put('/reviews/:id',requireStudent,handle(req=>service.review(req.user.id,req.params.id,req.body)));
router.get('/notebook',requireStudent,handle(req=>service.notebook(req.user.id,Number((req.get('X-Course-Id')||'').match(/^korean-([1-3])$/)?.[1])||1)));
router.get('/history',requireStudent,handle(req=>service.history(req.user.id,Number((req.get('X-Course-Id')||'').match(/^korean-([1-3])$/)?.[1])||1)));
router.get('/progress',requireStudent,handle(req=>service.progressSummary(req.user.id,Number((req.get('X-Course-Id')||'').match(/^korean-([1-3])$/)?.[1])||1)));
router.post('/lessons/:id/quiz',requireStudent,rateLimit({windowMs:60000,max:20,keyPrefix:'korean-quiz'}),handle(req=>service.submitQuiz(req.user.id,req.params.id,req.body.answers)));
router.post('/items/:id/writing',requireStudent,rateLimit({windowMs:60000,max:20,keyPrefix:'korean-writing'}),handle(req=>service.submitWriting(req.user.id,req.params.id,req.body)));
router.use(requireAdmin,asyncHandler((req,res,next)=>['super','korean'].includes(adminScopeOf(req.user))?next():requireAdminScope('super')(req,res,next)));
router.get('/stats',handle(()=>service.stats()));
router.get('/writing-submissions',handle(()=>service.writingSubmissions()));
router.put('/writing-submissions/:id/review',handle(req=>service.reviewWriting(req.user.id,req.params.id,req.body)));
router.put('/lessons/:id',handle(req=>service.saveLesson(req.params.id,req.body)));
router.put('/lessons/:id/items',handle(req=>service.saveItems(req.params.id,req.body)));
router.post('/lessons/:id/imports',rateLimit({windowMs:60000,max:10,keyPrefix:'korean-import'}),uploadDocx,handle(req=>service.importDocx(req.params.id,req.file)));
export default router;
