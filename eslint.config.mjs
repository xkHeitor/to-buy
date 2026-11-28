import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";
import boundaries from "eslint-plugin-boundaries";

// Dependency rule: each layer may only import from the layers listed here.
const layerDependencies = {
  app: ["app", "features", "data", "domain", "shared"],
  features: ["features", "data", "domain", "shared"],
  data: ["data", "domain", "shared"],
  domain: ["domain"],
  shared: ["shared"],
};

const layerPolicies = Object.entries(layerDependencies).map(([layer, allowed]) => ({
  from: { element: { type: layer } },
  allow: { to: { element: { types: allowed } } },
}));

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  {
    plugins: { boundaries },
    settings: {
      "import/resolver": { typescript: { alwaysTryTypes: true } },
      "boundaries/elements": [
        { type: "app", pattern: "src/app/**" },
        { type: "features", pattern: "src/features/*", capture: ["feature"] },
        { type: "data", pattern: "src/data/**" },
        { type: "domain", pattern: "src/domain/**" },
        { type: "shared", pattern: "src/shared/**" },
      ],
    },
    rules: {
      "boundaries/dependencies": ["error", { default: "disallow", policies: layerPolicies }],
      "max-lines": ["warn", { max: 200, skipBlankLines: true, skipComments: true }],
      "max-lines-per-function": ["warn", { max: 30, skipBlankLines: true, skipComments: true }],
    },
  },
  {
    files: ["**/*.test.{ts,tsx}", "e2e/**", "firestore-tests/**"],
    rules: { "max-lines-per-function": "off", "max-lines": "off" },
  },
  globalIgnores([
    ".next/**",
    "out/**",
    "build/**",
    "coverage/**",
    "playwright-report/**",
    "test-results/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
