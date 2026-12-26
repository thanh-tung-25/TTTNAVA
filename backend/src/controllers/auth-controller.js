import env from "../config/env.js";
import {
  loginSchema,
  requestRegistrationOtpSchema,
  completeRegistrationSchema,
  requestPasswordResetSchema,
  verifyPasswordResetSchema,
  completePasswordResetSchema,
  updateStudentProfileSchema,
} from "../validators/auth.js";
import { query } from "../config/db.js";
import { AppError } from "../utils/errors.js";
import { login } from "../services/auth-service.js";
import { registrationAvailable } from "../services/registration-mail.js";
import {
  requestRegistrationOtp,
  completeRegistration,
} from "../services/public-registration.js";
import { publicProfile } from "../utils/serializers.js";
import { asyncHandler } from "../utils/errors.js";
import { recordUserAccess } from "../services/user-access-history.js";
import { forgetDevice } from "../services/chat-push.js";
import { readToken } from "../middlewares/auth.js";
import {
  passwordResetAvailable,
  sendPasswordChangedNotice,
} from "../services/password-reset-mail.js";
import {
  requestPasswordReset,
  deliverPasswordReset,
  verifyPasswordReset,
  completePasswordReset,
} from "../services/password-reset.js";
import { backgroundTask } from "../utils/background-task.js";

const COOKIE_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

function cookieOptions() {
  return {
    httpOnly: true,
    sameSite: "lax",
    secure: env.cookie.secure,
    path: "/",
  };
}

export const loginHandler = asyncHandler(async (request, response) => {
  const { username, password } = loginSchema.parse(request.body);
  const result = await login(username, password);
  await recordUserAccess(result.profile, "login", request);
  response.cookie(env.cookie.name, result.token, {
    ...cookieOptions(),
    maxAge: COOKIE_MAX_AGE,
  });
  response.json({ data: { profile: result.profile } });
});

export const logoutHandler = asyncHandler(async (request, response) => {
  await forgetDevice(
    request.user?.id,
    request.get("X-Chat-Device"),
    readToken(request),
  );
  await recordUserAccess(request.user, "logout", request);
  response.clearCookie(env.cookie.name, cookieOptions());
  response.json({ data: { loggedOut: true } });
});

export const meHandler = asyncHandler(async (request, response) => {
  response.json({ data: { profile: publicProfile(request.user) } });
});

export const updateStudentProfileHandler = asyncHandler(
  async (request, response) => {
    if (
      request.user.role !== "student" ||
      (request.user.account_kind ?? "student") !== "student"
    ) {
      throw new AppError(
        403,
        "FORBIDDEN",
        "Chỉ tài khoản học sinh mới có thể sửa thông tin cá nhân tại đây.",
      );
    }
    const { displayName, avatarKey } = updateStudentProfileSchema.parse(
      request.body,
    );
    await query(
      "UPDATE profiles SET display_name=?,avatar_key=? WHERE id=? AND role='student' AND deleted_at IS NULL",
      [displayName, avatarKey, request.user.id],
    );
    const [profile] = await query(
      "SELECT * FROM profiles WHERE id=? AND deleted_at IS NULL",
      [request.user.id],
    );
    if (!profile)
      throw new AppError(404, "PROFILE_NOT_FOUND", "Không tìm thấy tài khoản.");
    response
      .set("Cache-Control", "no-store")
      .json({ data: { profile: publicProfile(profile) } });
  },
);

export const registrationStatusHandler = asyncHandler(
  async (_request, response) => {
    response
      .set("Cache-Control", "no-store")
      .json({ data: { available: registrationAvailable() } });
  },
);
export const passwordResetStatusHandler = asyncHandler(
  async (_request, response) => {
    response
      .set("Cache-Control", "no-store")
      .json({ data: { available: passwordResetAvailable() } });
  },
);
export const requestPasswordResetHandler = asyncHandler(
  async (request, response) => {
    const { email } = requestPasswordResetSchema.parse(request.body),
      { delivery, ...data } = await requestPasswordReset(email);
    backgroundTask(
      deliverPasswordReset(delivery),
      "password_reset_background_error",
    );
    response.set("Cache-Control", "no-store").json({ data });
  },
);
export const verifyPasswordResetHandler = asyncHandler(
  async (request, response) => {
    response
      .set("Cache-Control", "no-store")
      .json({
        data: await verifyPasswordReset(
          verifyPasswordResetSchema.parse(request.body),
        ),
      });
  },
);
export const completePasswordResetHandler = asyncHandler(
  async (request, response) => {
    const { notification, ...data } = await completePasswordReset(
      completePasswordResetSchema.parse(request.body),
    );
    backgroundTask(
      sendPasswordChangedNotice(notification),
      "password_changed_notice_failed",
    );
    response.clearCookie(env.cookie.name, cookieOptions());
    response.set("Cache-Control", "no-store").json({ data });
  },
);
export const requestRegistrationOtpHandler = asyncHandler(
  async (request, response) => {
    const { email } = requestRegistrationOtpSchema.parse(request.body);
    response
      .set("Cache-Control", "no-store")
      .json({ data: await requestRegistrationOtp(email) });
  },
);
export const registerHandler = asyncHandler(async (request, response) => {
  const result = await completeRegistration(
    completeRegistrationSchema.parse(request.body),
  );
  await recordUserAccess(result.profile, "login", request);
  response.cookie(env.cookie.name, result.token, {
    ...cookieOptions(),
    maxAge: COOKIE_MAX_AGE,
  });
  response
    .set("Cache-Control", "no-store")
    .status(201)
    .json({ data: { profile: result.profile } });
});
