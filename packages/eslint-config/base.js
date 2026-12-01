import js from "@eslint/js";
import eslintPluginPrettier from "eslint-plugin-prettier/recommended";
import globals from "globals";
import tseslint from "typescript-eslint";

export function createBaseConfig({ ignores = [] } = {}) {
  return tseslint.config(
    { ignores: ["dist", ".output", ".vinxi", ".nitro", ".tanstack", ...ignores] },
    {
      extends: [js.configs.recommended, ...tseslint.configs.recommended],
      files: ["**/*.{ts,tsx}"],
      languageOptions: {
        ecmaVersion: 2020,
        globals: globals.node,
      },
      rules: {
        "@typescript-eslint/no-unused-vars": "off",
      },
    },
    eslintPluginPrettier,
  );
}

export default createBaseConfig();
