import { requireCourse } from "../services/course-service.js";
export async function coursePageGuard(req, res, next) {
  if (
    req.path === "/personal" ||
    req.path.startsWith("/personal/") ||
    req.path.startsWith("/courses") ||
    (/\.[a-z0-9]+$/i.test(req.path) && !req.path.endsWith(".html"))
  )
    return next();
  try {
    const course = await requireCourse(
      req.user.id,
      req.cookies.ttnava_course || "",
    );
    if (["primary", "secondary", "highschool"].includes(course.kind)) {
      const path = req.path.replace(/\/index\.html$/, "/").replace(/\/$/, "");
      if (path === "/home") return res.redirect("/pages/student/learning/");
      if ((path === "/practice" && !req.query.session) || path === "/lesson") {
        const params = new URLSearchParams();
        for (const key of ["subject", "topic"])
          if (typeof req.query[key] === "string")
            params.set(key, req.query[key]);
        if (path === "/lesson" && typeof req.query.id === "string") {
          params.set("lesson", req.query.id);
          params.set("panel", "knowledge");
        }
        return res.redirect(
          "/pages/student/learning/" +
            (params.size ? "?" + params.toString() : ""),
        );
      }
    }
    if (
      course.kind === "korean" &&
      ["/home", "/learning"].includes(req.path.replace(/\/$/, ""))
    )
      return res.redirect("/pages/student/korean/");
    next();
  } catch (error) {
    if (error.code === "COURSE_LOCKED") res.redirect("/pages/student/courses/");
    else next(error);
  }
}
