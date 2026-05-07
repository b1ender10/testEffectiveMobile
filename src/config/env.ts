import "dotenv/config";

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing env: ${name}`);
  return v;
}

export const env = {
  jwtSecret: required("JWT_SECRET"),
  port: Number(process.env.PORT) || 3000,
};
