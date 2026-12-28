const mongoose = require("mongoose")

beforeAll(async () => {
  process.env.MONGO_URI = "mongodb://127.0.0.1:27017/ledger-test"
  process.env.JWT_SECRET = "test-secret-key"
})

afterAll(async () => {
  await mongoose.connection.dropDatabase()
  await mongoose.connection.close()
})