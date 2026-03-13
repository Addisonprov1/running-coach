process.chdir(__dirname);
require("child_process").execSync("npx next dev --port " + (process.env.PORT || 3099), { stdio: "inherit" });
