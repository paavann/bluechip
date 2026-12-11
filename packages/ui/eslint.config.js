import { createReactConfig } from "@bluechip/eslint-config/react.js";

export default [
  ...createReactConfig({
    ignores: ["tests/**"],
  }),
];
