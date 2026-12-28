const Todo = require('../models/todoModel')
const readSheet = require("read-excel-file/node")   // Class 12

// ======================= Create (Class 10) =======================
let createTodoController = async (req, res) => {
    let { task, description, priority, date, checkList, category, owner } = req.body

    let todo = new Todo({
        task: task,
        description: description,
        priority: priority,
        date: date,
        checkList: checkList,
        category: category,
        owner: owner,
        image: req.file?.path        // ছবি (multer), Class 10
    })

    await todo.save()

    res.status(201).json({ success: true, message: "Todo Created" })
}

// ======================= সব দেখা (Class 11) =======================
let getAllTodo = async (req, res) => {
    let data = await Todo.find({}).populate(["category", "owner"])

    res.status(200).json({
        success: true,
        data: data
    })
}

// ======================= মোছা (Class 11) =======================
let deleteTodo = async (req, res) => {
    let { id } = req.params
    let { isImageDelete } = req.body

    if (isImageDelete) {
        // শুধু ছবি মোছা
        await Todo.findByIdAndUpdate({ _id: id }, { image: "" }, { new: true })
    } else {
        await Todo.deleteOne({ _id: id })
    }

    res.status(200).json({ success: true, message: "Deleted" })
}

// ======================= বদলানো (Class 11) =======================
let updateTodo = async (req, res) => {
    let { id } = req.params

    if (req.file?.path) {
        await Todo.findByIdAndUpdate({ _id: id }, {
            ...req.body,
            image: req.file.path
        }, {
            new: true
        })
    } else {
        await Todo.findByIdAndUpdate({ _id: id }, req.body, {
            new: true
        })
    }

    res.status(200).json({ success: true, message: "Updated" })
}

// ======================= Low priority (Class 11) =======================
// ভিডিওতে এই function এর ভেতরটা স্ক্রিনে আসেনি
let allLowTodo = async (req, res) => {
    let data = await Todo.find({ priority: "low" })

    res.status(200).json({ success: true, data: data })
}

// ======================= Search (Class 12) =======================
let searchController = async (req, res) => {
    const { search } = req.query

    if (!search) {
        return
    }

    let data = await Todo.find({
        owner: req.body.owner,
        $or: [
            { task: { $regex: search, $options: "i" } },
            { description: { $regex: search, $options: "i" } },
            { "checkList.subTask": { $regex: search, $options: "i" } },
        ]
    })

    res.status(200).json({ success: true, data: data })
}

// ======================= Bulk Upload (Class 12) – অসম্পূর্ণ =======================
// ভিডিওতে এই অংশের schema আর mapping অনেকবার বদলেছে, পুরোটা স্ক্রিনে পরিষ্কার আসেনি।
// যেটুকু নিশ্চিত দেখা গেছে: readSheet দিয়ে Excel পড়া, map করে todos বানানো, insertMany।
let bulkuploadController = async (req, res) => {
    const schema = {
        // এখানে Excel এর ঘর (task, description, priority, date, checkList, category, owner, image)
        // কোন Todo ঘরে যাবে সেটা লেখা ছিল। স্যারের শেষ কোড দেখে বসাও।
    }

    const { objects } = await readSheet(req.file.path, { schema })

    const todos = objects.map(item => ({
        task: item.task.prop,
        description: item.description.prop,
        priority: item.priority.prop,
        date: item.date.prop,
        checkList: item.checkList.prop,
    }))

    await Todo.insertMany(todos)

    res.status(200).json({ success: true, message: "Bulk upload done" })
}

module.exports = {
    createTodoController,
    getAllTodo,
    deleteTodo,
    updateTodo,
    allLowTodo,
    searchController,
    bulkuploadController
}
