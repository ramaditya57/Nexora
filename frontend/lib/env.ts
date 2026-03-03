// import z from "zod";

// const envSchema = z.object({
//   NEXT_PUBLIC_API_URL: z.string(),
// });

const merged = {
  ...process.env,
};

// // Parse environment variables
// const parsedENV = envSchema.parse(merged);

// // Clean export
// export const ENV = parsedENV;

// Shortcut exports
export const API_URL = merged.NEXT_PUBLIC_API_URL;
