const assert = require("node:assert/strict")
const { afterEach, test } = require("node:test")
const userModel = require("../src/models/user.model")
const { registerUserController } = require("../src/controllers/auth.controller")

const originalFindOne = userModel.findOne
const originalCreate = userModel.create
const originalJwtSecret = process.env.JWT_SECRET
const originalNodeEnv = process.env.NODE_ENV
const originalConsoleError = console.error

afterEach(() => {
    userModel.findOne = originalFindOne
    userModel.create = originalCreate
    if (originalJwtSecret === undefined) delete process.env.JWT_SECRET
    else process.env.JWT_SECRET = originalJwtSecret
    if (originalNodeEnv === undefined) delete process.env.NODE_ENV
    else process.env.NODE_ENV = originalNodeEnv
    console.error = originalConsoleError
})

function createResponse() {
    return {
        statusCode: 200,
        body: null,
        cookieValue: null,
        cookieOptions: null,
        status(statusCode) {
            this.statusCode = statusCode
            return this
        },
        json(body) {
            this.body = body
            return this
        },
        cookie(name, value, options) {
            this.cookieValue = { name, value }
            this.cookieOptions = options
        }
    }
}

test("registration rejects missing or invalid fields", async () => {
    userModel.findOne = async () => {
        throw new Error("Database should not be queried for invalid input")
    }
    const response = createResponse()

    await registerUserController({ body: { username: "", email: "bad", password: "" } }, response)

    assert.equal(response.statusCode, 400)
    assert.equal(response.body.success, false)
    assert.match(response.body.message, /required/i)
})

test("registration returns 409 for an existing email", async () => {
    userModel.findOne = async ({ email }) => email ? { _id: "existing-user" } : null
    const response = createResponse()

    await registerUserController({
        body: { username: "Candidate", email: "candidate@example.com", password: "password123" }
    }, response)

    assert.equal(response.statusCode, 409)
    assert.equal(response.body.message, "Email already registered")
})

test("registration handles duplicate-key races without exposing database errors", async () => {
    userModel.findOne = async () => null
    userModel.create = async () => {
        throw Object.assign(new Error("duplicate key internals"), {
            code: 11000,
            keyPattern: { email: 1 }
        })
    }
    console.error = () => {}
    const response = createResponse()

    await registerUserController({
        body: { username: "Candidate", email: "candidate@example.com", password: "password123" }
    }, response)

    assert.equal(response.statusCode, 409)
    assert.equal(response.body.message, "Email already registered")
    assert.equal(JSON.stringify(response.body).includes("duplicate key internals"), false)
})

test("registration hashes the password and sets a production cross-site cookie", async () => {
    process.env.JWT_SECRET = "test-secret"
    process.env.NODE_ENV = "production"
    userModel.findOne = async () => null
    let hashedPassword
    userModel.create = async user => {
        hashedPassword = user.password
        return { ...user, _id: "user-id" }
    }
    const response = createResponse()

    await registerUserController({
        body: { username: "Candidate", email: "candidate@example.com", password: "password123" }
    }, response)

    assert.equal(response.statusCode, 201)
    assert.equal(response.body.message, "User registered successfully")
    assert.equal(response.body.user.id, "user-id")
    assert.notEqual(hashedPassword, "password123")
    assert.equal(response.cookieValue.name, "token")
    assert.equal(response.cookieOptions.httpOnly, true)
    assert.equal(response.cookieOptions.secure, true)
    assert.equal(response.cookieOptions.sameSite, "none")
    assert.equal(response.cookieOptions.maxAge, 24 * 60 * 60 * 1000)
})
