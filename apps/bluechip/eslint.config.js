import { createReactConfig } from "@bluechip/eslint-config/react.js";

export default [
  ...createReactConfig({
    ignores: ["src/routeTree.gen.ts", "tests/**"],
  }),
  {
    rules: {
      "prettier/prettier": "off",
    },
  },
];
