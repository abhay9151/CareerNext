const { execFileSync } = require("node:child_process")
const path = require("node:path")

const backendRoot = path.resolve(__dirname, "..")
const puppeteerEntry = require.resolve("puppeteer")
const puppeteerRoot = path.resolve(path.dirname(puppeteerEntry), "../../..")
const cliPath = path.join(puppeteerRoot, "lib", "cjs", "puppeteer", "node", "cli.js")
const cacheDirectory = path.join(backendRoot, "node_modules", ".cache", "puppeteer")

execFileSync(
    process.execPath,
    [cliPath, "browsers", "install", "chrome-headless-shell"],
    {
        cwd: backendRoot,
        env: {
            ...process.env,
            PUPPETEER_CACHE_DIR: cacheDirectory
        },
        stdio: "inherit"
    }
)
