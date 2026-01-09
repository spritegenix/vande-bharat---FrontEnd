import pkg from "@next/eslint-plugin-next";
import tseslint from "typescript-eslint";
import eslintConfigPrettier from "eslint-config-prettier";

const { flatConfig } = pkg;

export default tseslint.config(
  ...tseslint.configs.recommended,
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    ...flatConfig.recommended,
  },
  {
    files: ["**/*.{js,jsx,ts,tsx}"],
    ...flatConfig.coreWebVitals,
  },
  eslintConfigPrettier,
);
