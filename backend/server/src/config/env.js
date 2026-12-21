const { DATABASE_URL: url } = process.env;
if (!url) throw new Error("DATABASE_URL missing");
export const env = { url };
