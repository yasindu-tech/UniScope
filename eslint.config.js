import globals from "globals";
export default [
  {
    languageOptions: { globals: globals.browser },
    rules: {
      "no-unused-vars": "error",
      "no-undef": "error",
      "no-dupe-keys": "error",
      "no-unreachable": "error",
      "no-fallthrough": "error",
      "no-cond-assign": "error",
      "no-constant-condition": "error",
      "no-redeclare": "error",
    },
  },
  {
    files: ["tests/*.js", "build.js"],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
];
