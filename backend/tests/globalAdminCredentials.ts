// same email/pass as seed defaults so local + ci match
export const GLOBAL_ADMIN_EMAIL =
    process.env.TEST_GLOBAL_ADMIN_EMAIL ?? "global-admin@test.jira";
export const GLOBAL_ADMIN_PASSWORD =
    process.env.TEST_GLOBAL_ADMIN_PASSWORD ?? "TestGlobalAdmin!1";
