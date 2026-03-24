import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("jobs/new", "routes/jobs.new.tsx"),
  route("jobs/:id", "routes/jobs.$id.tsx"),
  route("apply", "routes/apply.tsx"),
  route("applications/:id/review", "routes/applications.$id.review.tsx"),
  route("applications/:id/offer", "routes/applications.$id.offer.tsx"),
  route("admin", "routes/admin.tsx"),
] satisfies RouteConfig;
