// Class 10  (ভিডিওতে এই ফাইল পুরো স্ক্রিনে আসেনি, todo এর মতো একই ছাঁচ)
const Category = require('../models/categoryModel')

let createCategoryController = async (req, res) => {
    let { name, color } = req.body

    let category = new Category({
        name: name,
        color: color
    })

    await category.save()

    res.status(201).json({
        success: true,
        message: "Category Created"
    })
}

module.exports = { createCategoryController }
