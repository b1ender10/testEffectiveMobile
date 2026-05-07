import express from "express";
import { authRouter } from "./modules/auth/auth.routes";
import { usersRouter } from "./modules/users/user.routes";
import { errorHandler } from "./middleware/error-handler";

export function createApp() {
  const app = express();
  app.use(express.json());
  app.get("/", (_req, res) => {
    res.json({
      name: "user-service",
      endpoints: {
        "POST /auth/register": "регистрация",
        "POST /auth/login": "логин → token",
        "GET /users": "список (Bearer, admin)",
        "GET /users/:id": "профиль (Bearer, admin или свой id)",
        "PATCH /users/:id/block": "блокировка (Bearer, admin или свой id)",
      },
      header: "Authorization: Bearer <token>",
    });
  });
  app.use("/auth", authRouter);
  app.use("/users", usersRouter);
  app.use(errorHandler);
  return app;
}
