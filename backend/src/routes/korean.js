import { Router } from "express";
import {
  authenticateToken,
  requireAdmin,
  requirePlayer,
  requireStudent,
  requireAdminScope,
} from "../middlewares/auth.js";
import { requireCourse } from "../services/course-service.js";
import { asyncHandler, AppError } from "../utils/errors.js";
import { uploadDocx } from "../middlewares/upload-docx.js";
import { rateLimit } from "../middlewares/rate-limit.js";
import { query } from "../config/db.js";
import { adminScopeOf } from "../utils/admin-permissions.js";
import * as service from "../services/korean.js";
import * as learning from "../controllers/korean-controller.js";

const router = Router(),
  handle = (fn) =>
    asyncHandler(async (req, res) => {
      res.set("Cache-Control", "private, no-store");
      res.json({ data: await fn(req) });
    });

const jsonValue = (value) =>
  typeof value === "string" ? JSON.parse(value) : value;
const courseIdFromHeader = (req) => req.get("X-Course-Id") || "";
const selectedLevel = (req) =>
  Number(courseIdFromHeader(req).match(/^korean-([1-3])$/)?.[1]) || 1;
const requireKoreanLevel = async (userId, level) =>
  requireCourse(
    userId,
    `korean-${Math.max(1, Math.min(3, Number(level) || 1))}`,
  );
async function lessonLevel(id) {
  const [row] = await query(
    "SELECT b.level_id FROM korean_lessons l JOIN korean_books b ON b.id=l.book_id WHERE l.id=?",
    [id],
  );
  return row?.level_id;
}
async function itemLevel(id) {
  const [row] = await query(
    "SELECT b.level_id FROM korean_items i JOIN korean_lessons l ON l.id=i.lesson_id JOIN korean_books b ON b.id=l.book_id WHERE i.id=?",
    [id],
  );
  return row?.level_id;
}
async function testLevels(id) {
  const [row] = await query("SELECT set_ids FROM korean_tests WHERE id=?", [id]);
  if (!row) return [];
  const ids = jsonValue(row.set_ids) || [];
  const levels = [];
  for (const setId of ids) {
    const level = await lessonLevel(setId);
    if (level) levels.push(level);
  }
  return levels;
}
async function requireLevels(userId, levels) {
  for (const level of [...new Set(levels.filter(Boolean))])
    await requireKoreanLevel(userId, level);
}

router.use(authenticateToken, requirePlayer);
router.use(
  asyncHandler(async (req, _res, next) => {
    if (req.user.role === "admin")
      return ["super", "korean"].includes(adminScopeOf(req.user))
        ? next()
        : requireAdminScope("super")(req, _res, next);
    const path = req.path,
      header = courseIdFromHeader(req),
      levels = [];
    if (path === "/catalog" || path === "/hangeul" || path === "/progress") {
      if (path === "/catalog" && !header) return next();
      await requireKoreanLevel(req.user.id, header ? selectedLevel(req) : 1);
      return next();
    }
    if (path === "/dictionary" || path.startsWith("/dictionary/")) {
      const courseId = header || req.query.courseId;
      if (courseId) {
        if (!/^korean-[1-3]$/.test(courseId))
          throw new AppError(403, "COURSE_LOCKED", "Khóa học không khớp.");
        await requireCourse(req.user.id, courseId);
      }
      return next();
    }
    if (path === "/study-time" || path.startsWith("/study-time/")) {
      const courseId = header || "korean-1";
      if (!/^korean-[1-3]$/.test(courseId))
        throw new AppError(403, "COURSE_LOCKED", "Khóa học không khớp.");
      await requireCourse(req.user.id, courseId);
      return next();
    }
    if (path === "/tests") {
      if (header) {
        if (!/^korean-[1-3]$/.test(header))
          throw new AppError(403, "COURSE_LOCKED", "Khóa học không khớp.");
        await requireCourse(req.user.id, header);
      }
      return next();
    }
    if (path === "/notebook" || path === "/history") {
      if (header) {
        if (!/^korean-[1-3]$/.test(header))
          throw new AppError(403, "COURSE_LOCKED", "Khóa học không khớp.");
        await requireCourse(req.user.id, header);
      }
      return next();
    }
    let match;
    if ((match = path.match(/^\/sets\/([^/]+)/))) {
      const level = await lessonLevel(match[1]);
      if (level) levels.push(level);
    } else if ((match = path.match(/^\/lessons\/([^/]+)/))) {
      const level = await lessonLevel(match[1]);
      if (level) levels.push(level);
    } else if ((match = path.match(/^\/items\/([^/]+)/))) {
      const level = await itemLevel(match[1]);
      if (level) levels.push(level);
    } else if ((match = path.match(/^\/reviews\/([^/]+)/))) {
      const level = await itemLevel(match[1]);
      if (level) levels.push(level);
    } else if ((match = path.match(/^\/attempts(?:\/([^/]+))?/))) {
      const id = match[1];
      if (id) {
        const [attempt] = await query(
          "SELECT snapshot,set_id,test_id FROM korean_attempts WHERE id=? AND student_id=?",
          [id, req.user.id],
        );
        const snapshot = attempt ? jsonValue(attempt.snapshot) : null;
        if (snapshot?.course_ids?.length) {
          for (const courseId of snapshot.course_ids) {
            if (!/^korean-[1-3]$/.test(courseId))
              throw new AppError(403, "COURSE_LOCKED", "Khóa học không khớp.");
            await requireCourse(req.user.id, courseId);
          }
          return next();
        }
        if (attempt?.set_id) {
          const level = await lessonLevel(attempt.set_id);
          if (level) levels.push(level);
        } else if (attempt?.test_id) {
          levels.push(...(await testLevels(attempt.test_id)));
        }
      } else if (req.body?.set_id) {
        const level = await lessonLevel(req.body.set_id);
        if (level) levels.push(level);
      } else if (req.body?.test_id) {
        levels.push(...(await testLevels(req.body.test_id)));
      }
    }
    if (!levels.length) levels.push(header ? selectedLevel(req) : 1);
    await requireLevels(req.user.id, levels);
    next();
  }),
);

// Chinese-compatible student endpoints power the shared learning workspace.
router.get("/catalog", learning.catalog);
router.get(
  "/lessons/:id/learning-progress",
  requireStudent,
  learning.lessonProgress,
);
router.get("/dictionary", requireStudent, learning.dictionary);
router.get("/sets/:id", learning.detail);
router.get("/sets/:id/quiz-plan", requireStudent, learning.quizPlan);
router.get("/sets/:id/study/:itemId", requireStudent, learning.studyCard);
router.get("/tests", learning.tests);
router.get("/notebook", requireStudent, learning.notebook);
router.put("/reviews/:id", requireStudent, learning.review);
router.put("/sets/:id/progress", requireStudent, learning.progress);
router.get("/history", requireStudent, learning.history);
router.get("/study-time", requireStudent, learning.studyTime);
router.post(
  "/study-time/activity",
  requireStudent,
  rateLimit({ windowMs: 60000, max: 40, keyPrefix: "korean-study-time" }),
  learning.studyActivity,
);
router.post(
  "/attempts",
  requireStudent,
  rateLimit({ windowMs: 60000, max: 20, keyPrefix: "korean-start" }),
  learning.start,
);
router.get("/attempts/:id", requireStudent, learning.attempt);
router.post("/attempts/:id/answers", requireStudent, learning.answer);
router.post("/attempts/:id/finish", requireStudent, learning.finish);
router.post(
  "/attempts/:id/activity",
  requireStudent,
  rateLimit({ windowMs: 60000, max: 40, keyPrefix: "korean-active-time" }),
  learning.activity,
);

// Legacy Korean lesson and Hangeul routes stay available while the shared UI
// uses the compatibility endpoints above.
router.get(
  "/lessons/:id",
  handle((req) =>
    service.lesson(req.params.id, req.user.role === "admin", req.user.id),
  ),
);
router.put(
  "/hangeul/progress",
  requireStudent,
  handle((req) => service.saveHangeulProgress(req.user.id, req.body)),
);
router.get(
  "/hangeul",
  handle((req) =>
    Promise.all([
      service.hangeulProgress(req.user.id),
      service.hangeulQuestions(),
    ]).then(([progress, questions]) => ({
      ...service.hangeulCourse(),
      progress,
      questions,
    })),
  ),
);
router.post(
  "/hangeul/quiz/check",
  requireStudent,
  rateLimit({ windowMs: 60000, max: 60, keyPrefix: "korean-hangeul-check" }),
  handle((req) =>
    service.checkHangeulAnswer(req.body.question_id, req.body.answer),
  ),
);
router.post(
  "/hangeul/quiz",
  requireStudent,
  rateLimit({ windowMs: 60000, max: 20, keyPrefix: "korean-hangeul-quiz" }),
  handle((req) => service.submitHangeulQuiz(req.user.id, req.body.answers)),
);
router.put(
  "/lessons/:id/progress",
  requireStudent,
  handle((req) => service.markProgress(req.user.id, req.params.id, req.body)),
);
router.get(
  "/progress",
  requireStudent,
  handle((req) =>
    service.progressSummary(
      req.user.id,
      Number((req.get("X-Course-Id") || "").match(/^korean-([1-3])$/)?.[1]) ||
        1,
    ),
  ),
);
router.post(
  "/lessons/:id/quiz/check",
  requireStudent,
  rateLimit({ windowMs: 60000, max: 60, keyPrefix: "korean-quiz-check" }),
  handle((req) =>
    service.checkQuizAnswer(
      req.user.id,
      req.params.id,
      req.body.question_id,
      req.body.answer,
    ),
  ),
);
router.post(
  "/lessons/:id/quiz",
  requireStudent,
  rateLimit({ windowMs: 60000, max: 20, keyPrefix: "korean-quiz" }),
  handle((req) =>
    service.submitQuiz(
      req.user.id,
      req.params.id,
      req.body.answers,
      req.body.question_ids,
    ),
  ),
);
router.post(
  "/items/:id/writing",
  requireStudent,
  rateLimit({ windowMs: 60000, max: 20, keyPrefix: "korean-writing" }),
  handle((req) => service.submitWriting(req.user.id, req.params.id, req.body)),
);
router.use(
  requireAdmin,
  asyncHandler((req, res, next) =>
    ["super", "korean"].includes(adminScopeOf(req.user))
      ? next()
      : requireAdminScope("super")(req, res, next),
  ),
);
router.get(
  "/stats",
  handle(() => service.stats()),
);
router.get(
  "/writing-submissions",
  handle(() => service.writingSubmissions()),
);
router.put(
  "/writing-submissions/:id/review",
  handle((req) => service.reviewWriting(req.user.id, req.params.id, req.body)),
);
router.put(
  "/lessons/:id",
  handle((req) => service.saveLesson(req.params.id, req.body)),
);
router.put(
  "/lessons/:id/items",
  handle((req) => service.saveItems(req.params.id, req.body)),
);
router.post(
  "/lessons/:id/imports",
  rateLimit({ windowMs: 60000, max: 10, keyPrefix: "korean-import" }),
  uploadDocx,
  handle((req) => service.importDocx(req.params.id, req.file)),
);
router.get(
  "/generation-batches",
  handle(() => service.generationBatches()),
);
router.get(
  "/generation-batches/:id",
  handle((req) => service.generationBatchItems(req.params.id)),
);
router.post(
  "/generation-batches",
  rateLimit({ windowMs: 60000, max: 10, keyPrefix: "korean-generation" }),
  handle((req) => service.createGenerationBatch(req.user.id, req.body)),
);
router.post(
  "/generation-batches/:id/continue",
  handle((req) => service.continueGenerationBatch(req.user.id, req.params.id)),
);
router.post(
  "/generation-batches/:id/:action",
  handle((req) =>
    service.reviewGenerationBatch(
      req.user.id,
      req.params.id,
      req.params.action,
    ),
  ),
);
export default router;
