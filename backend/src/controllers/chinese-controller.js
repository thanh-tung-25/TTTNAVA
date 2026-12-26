import * as service from "../services/chinese.js";
import { asyncHandler } from "../utils/errors.js";
import {
  studentCatalog,
  studentNotebook,
  studentTests,
} from "../services/course-chinese-view.js";
export const handler = (fn) =>
  asyncHandler(async (req, res) => res.json({ data: await fn(req, res) }));
export const catalog = handler((r, res) => {
  res.set("Cache-Control", "private, no-store");
  return r.user.role === "admin"
    ? service.catalog(true, r.user.id)
    : studentCatalog(r.user.id, r.get("X-Course-Id"));
});
export const detail = handler((r) =>
  service.detail(r.params.id, r.user.role === "admin", r.user.id),
);
export const studyCard = handler((r) =>
  service.studyCard(r.params.id, r.params.itemId),
);
export const saveLesson = handler((r) =>
  service.saveLesson(r.params.id, r.body),
);
export const importWord = handler((r) => service.importWord(r.body, r.file));
export const reparseWord = handler((r) =>
  service.reparseWord(r.params.id, r.body),
);
export const saveSet = handler((r) => service.saveSet(r.params.id, r.body));
export const review = handler((r) =>
  service.review(r.user.id, r.params.id, r.body),
);
export const progress = handler((r) =>
  service.progress(r.user.id, r.params.id, r.body),
);
export const notebook = handler((r) =>
  studentNotebook(r.user.id, r.query, r.get("X-Course-Id")),
);
export const tests = handler((r) =>
  r.user.role === "admin"
    ? service.tests(true)
    : studentTests(r.user.id, r.get("X-Course-Id")),
);
export const saveTest = handler((r) => service.saveTest(r.params.id, r.body));
export const start = handler((r) => service.start(r.user.id, r.body));
export const attempt = handler((r) => service.attempt(r.user.id, r.params.id));
export const answer = handler((r) =>
  service.attempt(r.user.id, r.params.id, "answer", r.body),
);
export const finish = handler((r) =>
  service.attempt(r.user.id, r.params.id, "finish"),
);
export const activity = handler((r) =>
  service.trackActiveTime(r.user.id, r.params.id, r.body),
);
export const studyTime = handler((r) =>
  service.studyTimeProgress(r.user.id, r.get("X-Course-Id") || "hsk-1"),
);
export const studyActivity = handler((r) =>
  service.trackPageActiveTime(
    r.user.id,
    r.get("X-Course-Id") || "hsk-1",
    r.body,
  ),
);
export const history = handler((r) => service.history(r.user.id));
export const stats = handler((r) => service.stats(r.query, r.user));
