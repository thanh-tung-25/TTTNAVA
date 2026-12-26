import * as learning from "../services/korean-learning.js";
import * as legacy from "../services/korean.js";
import { asyncHandler } from "../utils/errors.js";

export const handler = (fn) =>
  asyncHandler(async (req, res) => {
    res.set("Cache-Control", "private, no-store");
    res.json({ data: await fn(req, res) });
  });

export const catalog = handler((req, res) => {
  res.set("Cache-Control", "private, no-store");
  return req.user.role === "admin"
    ? legacy.catalog(true)
    : learning.catalogStudent(req.user.id, req.get("X-Course-Id"));
});
export const detail = handler((req) =>
  learning.detail(
    req.params.id,
    req.user.role === "admin",
    req.user.id,
  ),
);
export const studyCard = handler((req) =>
  learning.studyCard(req.params.id, req.params.itemId),
);
export const review = handler((req) =>
  learning.review(req.user.id, req.params.id, req.body),
);
export const progress = handler((req) =>
  learning.progress(req.user.id, req.params.id, req.body),
);
export const notebook = handler((req) =>
  learning.notebook(req.user.id, req.query),
);
export const tests = handler((req) =>
  req.user.role === "admin"
    ? learning.tests(true)
    : learning.tests(false, req.get("X-Course-Id"), req.user.id),
);
export const start = handler((req) => learning.start(req.user.id, req.body));
export const attempt = handler((req) =>
  learning.attempt(req.user.id, req.params.id),
);
export const answer = handler((req) =>
  learning.attempt(req.user.id, req.params.id, "answer", req.body),
);
export const finish = handler((req) =>
  learning.attempt(req.user.id, req.params.id, "finish"),
);
export const activity = handler((req) =>
  learning.trackActiveTime(req.user.id, req.params.id, req.body),
);
export const studyTime = handler((req) =>
  learning.studyTimeProgress(req.user.id, req.get("X-Course-Id") || "korean-1"),
);
export const studyActivity = handler((req) =>
  learning.trackPageActiveTime(
    req.user.id,
    req.get("X-Course-Id") || "korean-1",
    req.body,
  ),
);
export const history = handler((req) => learning.history(req.user.id));
export const dictionary = handler((req) =>
  learning.dictionary(
    req.user.id,
    req.get("X-Course-Id") || req.query.courseId || "",
  ),
);
export const quizPlan = handler((req) =>
  learning.quizPlan(req.user.id, req.params.id),
);
export const lessonProgress = handler((req) =>
  learning.koreanLessonProgress(req.user.id, req.params.id),
);
