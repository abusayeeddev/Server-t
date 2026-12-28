// Class 10
const mongoose = require('mongoose')
const { Schema } = mongoose

const categorySchema = new Schema({
    name: {
        type: String,
        required: true,
        unique: true
    },
    color: {
        type: String,
        default: "rgb(79, 70, 229)"
    },
})

module.exports = mongoose.model("Category", categorySchema)
