const mongoose = require('mongoose')
const { Schema } = mongoose

const userSchema = new Schema({
    fullname: {                       // Class 6
        type: String,
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    password: {
        type: String,
        required: true
    },
    terms: {
        type: Boolean,
        required: true
    },
    otp: {                            // Class 7
        type: String,
    },
    verify: {                         // Class 7
        type: Boolean,
        default: false
    },
    role: {                           // Class 10
        type: String,
        enum: ["admin", "viewer"],
        default: "viewer"
    }
})

module.exports = mongoose.model("User", userSchema)
