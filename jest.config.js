/**
 * Every test runs twice: once as iOS and once as Android. Metro-style platform resolution applies,
 * so `Icon` resolves to `Icon.ios.tsx` / `Icon.android.tsx` exactly as in the app.
 * See docs/DEVELOPMENT_GUIDE.md#testing.
 */
const shared = {
  moduleNameMapper: {
    "^@/assets/(.*)$": "<rootDir>/assets/$1",
    "^@/(.*)$": "<rootDir>/src/$1",
    "^@modules/(.*)$": "<rootDir>/modules/$1",
  },
  testMatch: ["<rootDir>/src/**/*.test.ts?(x)"],
};

module.exports = {
  projects: [
    { ...shared, displayName: "ios", preset: "jest-expo/ios" },
    { ...shared, displayName: "android", preset: "jest-expo/android" },
  ],
};
