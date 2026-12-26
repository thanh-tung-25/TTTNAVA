import { parsePagination } from "../utils/pagination.js";
import { asyncHandler, badRequest } from "../utils/errors.js";
import {
  createQuestion,
  getQuestionDetail,
  importQuestionDrafts,
  listQuestions,
  listWriteAudit,
  updateQuestion,
} from "../services/admin-service.js";
import {
  aiQuestionConfig,
  generateQuestionsWithAi,
} from "../services/ai-question-service.js";
import { getCurriculumTree } from "../services/curriculum-service.js";
import {
  extractDocxQuestions,
  extractDocxText,
} from "../services/docx-import-service.js";
import {
  assertSchoolPayload,
  assertSchoolResource,
} from "../middlewares/school-admin.js";
import {
  createQuestionSchema,
  curriculumTreeQuerySchema,
  importQuestionsSchema,
  questionListQuerySchema,
  updateQuestionSchema,
} from "../validators/admin-question.js";

export const listQuestionsHandler = asyncHandler(async (request, response) => {
  const { page, limit } = parsePagination(request.query);
  const filters = questionListQuerySchema.parse(request.query);
  await assertSchoolPayload(request, filters);
  const result = await listQuestions(filters, page, limit);
  response.json({
    data: result.items,
    pagination: { page, limit, total: result.total },
    scope: result.scope,
  });
});

export const curriculumTreeHandler = asyncHandler(async (request, response) => {
  const { yearId } = curriculumTreeQuerySchema.parse(request.query);
  response.json({
    data: await getCurriculumTree(yearId, request.schoolProgram),
  });
});

export const questionDetailHandler = asyncHandler(async (request, response) => {
  await assertSchoolResource(request, "question", request.params.id);
  response.json({ data: await getQuestionDetail(request.params.id) });
});

export const createQuestionHandler = asyncHandler(async (request, response) => {
  const payload = createQuestionSchema.parse(request.body);
  await assertSchoolPayload(request, payload);
  response
    .status(201)
    .json({ data: await createQuestion(request.user.id, payload) });
});

export const updateQuestionHandler = asyncHandler(async (request, response) => {
  const payload = updateQuestionSchema.parse(request.body);
  await assertSchoolResource(request, "question", request.params.id);
  await assertSchoolPayload(request, payload);
  response.json({
    data: await updateQuestion(request.params.id, request.user.id, payload),
  });
});

export const questionAuditHandler = asyncHandler(async (request, response) => {
  await assertSchoolResource(request, "question", request.params.id);
  response.json({ data: await listWriteAudit(request.params.id) });
});

export const importConfigHandler = asyncHandler(async (_request, response) => {
  response.json({
    data: {
      ai: aiQuestionConfig(),
      maxFileBytes: 20 * 1024 * 1024,
      acceptedExtension: ".docx",
      maxQuestionsPerImport: 100,
    },
  });
});

export const importDocxHandler = asyncHandler(async (request, response) => {
  const result = await extractDocxQuestions(
    request.file.buffer,
    request.file.originalname,
  );
  response.json({ data: result });
});

export const importAiHandler = asyncHandler(async (request, response) => {
  await assertSchoolPayload(request, request.body);
  const { text } = await extractDocxText(request.file.buffer);
  const result = await generateQuestionsWithAi(text, {
    subjectName: request.body.subjectName ?? "",
    grade: request.body.grade ? Number(request.body.grade) : null,
    topicName: request.body.topicName ?? "",
  });
  response.json({ data: { ...result, fileName: request.file.originalname } });
});

export const importDraftsHandler = asyncHandler(async (request, response) => {
  const payload = importQuestionsSchema.parse(request.body);
  await assertSchoolPayload(request, payload);
  response
    .status(201)
    .json({ data: await importQuestionDrafts(request.user.id, payload) });
});

export const importFileDraftsHandler = asyncHandler(
  async (request, response) => {
    let body;
    try {
      body = JSON.parse(request.body.payload);
    } catch {
      throw badRequest("Thông tin câu hỏi không hợp lệ.");
    }
    const payload = importQuestionsSchema.parse(body);
    await assertSchoolPayload(request, payload);
    await extractDocxText(request.file.buffer);
    response
      .status(201)
      .json({
        data: await importQuestionDrafts(
          request.user.id,
          payload,
          request.file,
        ),
      });
  },
);
