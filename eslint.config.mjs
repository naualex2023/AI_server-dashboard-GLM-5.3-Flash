import coreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...coreWebVitals,
  ...nextTypescript,
  {
    rules: {
      // Коллекторы логируют ошибки сбора данных в stdout/stderr
      "no-console": "off",
    },
  },
];

export default eslintConfig;
