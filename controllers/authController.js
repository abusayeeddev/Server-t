const User = require('../models/userModel')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcrypt')
const nodemailer = require("nodemailer")
const otpGenerator = require('otp-generator')

// Class 7: mail পাঠানোর যন্ত্র
const transporter = nodemailer.createTransport({
    service: "gmail",
    auth: {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS,
    },
})

let pattern = /^[a-zA-Z0-9_%+'-]+(?:\.[a-zA-Z0-9_%+'-]+)*@(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+[a-zA-Z]{2,63}$/

// ======================= Registration (Class 6, 7, 8, 9) =======================
let registrationController = async (req, res) => {
    const { fullname, email, password, confirmPassword, terms } = req.body

    if (!fullname || !email || !password || !confirmPassword || !terms) {
        return res.status(400).json({ success: false, message: "Please fill all the fields" })
    }

    if (!pattern.test(email)) {
        return res.status(400).json({ success: false, message: "Please enter a valid email" })
    }

    let existingUser = await User.findOne({ email: email })
    if (existingUser) {
        return res.status(400).json({ success: false, message: "Email already exists" })
    }

    if (password !== confirmPassword) {
        return res.status(400).json({ success: false, message: "Password not matched" })
    }

    // Class 9: password hash
    const hash = bcrypt.hashSync(password, 10)

    // Class 7: OTP
    let otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false })
    console.log(otp)

    let user = new User({
        fullname: fullname,
        email: email,
        password: hash,
        terms: terms,
        otp: otp
    })

    await user.save()

    // Class 7, 8: token আর mail এ link
    let token = jwt.sign({ email: email }, process.env.JWT_SECRET, { expiresIn: "10m" })
    console.log(token)

    try {
        const info = await transporter.sendMail({
            from: '"Example Team"',
            to: email,
            subject: "Hello",
            html: `<a href="http://localhost:3000/verify-email/${token}">${otp}</a>`,
        })
        console.log("Message sent: %s", info.messageId)
    } catch (err) {
        console.error("Error while sending mail:", err)
    }

    res.status(201).json({ success: true, message: "Registration done" })
}

// ======================= OTP Verify (Class 7, 8) =======================
let otpVerifyController = async (req, res) => {
    let { otp, token } = req.body

    if (!token) {
        return res.status(400).json({ success: false, message: "Invalid Token" })
    }

    let decoded = jwt.verify(token, process.env.JWT_SECRET)

    let data = await User.findOne({ email: decoded.email })

    if (data.otp == otp) {
        await User.findOneAndUpdate({ email: decoded.email }, { verify: true, otp: "" })
        res.status(200).json({ success: true, message: "Verify Done" })
    } else {
        res.status(400).json({ success: false, message: "Not Verify" })
    }
}

// ======================= Login (Class 7, 8, 9, 10) =======================
let loginController = async (req, res) => {
    let { email, password } = req.body

    let data = await User.findOne({ email: email })

    if (data) {
        // Class 9: hash করা password মিলানো
        let compare = bcrypt.compareSync(password, data.password)

        if (compare) {
            // Class 10: accessToken (role থাকতে হবে, middleware এটা দেখে)
            let accessToken = jwt.sign({
                email: data.email,
                fullname: data.fullname,
                verify: data.verify,
                role: data.role
            }, process.env.JWT_SECRET)

            res.status(200).json({
                success: true,
                message: "Logged in",
                data: {
                    email: data.email,
                    fullname: data.fullname,
                    verify: data.verify
                },
                accessToken: accessToken   // উত্তরে কী নামে দিয়েছেন, স্ক্রিনে পুরো আসেনি
            })
        } else {
            res.status(400).json({ success: false, message: "Invalid Credential" })
        }
    } else {
        res.status(400).json({ success: false, message: "Invalid Credential" })
    }
}

// ======================= Forgot Password (Class 9) =======================
let forgotPasswordController = async (req, res) => {
    let { email } = req.params

    let existingUser = await User.findOne({ email: email })

    if (!existingUser) {   // ভিডিওতে ভেতরের বার্তা স্ক্রিনে পুরো আসেনি
        return res.status(400).json({ success: false, message: "User not found" })
    }

    let token = jwt.sign({ email: existingUser.email }, process.env.JWT_SECRET, { expiresIn: "1d" })

    try {
        const info = await transporter.sendMail({
            from: '"Example Team"',
            to: email,
            subject: "Hello",
            html: `<a href='http://localhost:3000/reset-password/${token}'>Hello Token</a>`,
        })
        console.log("Message sent: %s", info.messageId)

        return res.status(200).json({ success: true, message: "Please check your email" })
    } catch (err) {
        console.error("Error while sending mail:", err)
    }
}

// ======================= Reset Password (Class 9) =======================
let resetPasswordController = async (req, res) => {
    let { token } = req.params
    let { newPassword, confirmPassword } = req.body

    if (newPassword !== confirmPassword) {
        return res.status(400).json({ success: false, message: "Password not matched" })
    }

    let tokenData = jwt.verify(token, process.env.JWT_SECRET)

    let existingUser = await User.findOne({ email: tokenData.email })

    const hash = bcrypt.hashSync(newPassword, 10)

    existingUser.password = hash

    await existingUser.save()

    res.status(200).json({ success: true, message: "Password updated" })
}

// ======================= Resend OTP (Class 9) =======================
let resendOtp = async (req, res) => {
    let { email } = req.body

    let existingUser = await User.findOne({ email: email })

    let otp = otpGenerator.generate(6, { upperCaseAlphabets: false, specialChars: false, lowerCaseAlphabets: false })

    // নিচের ২ লাইন ভিডিওতে স্ক্রিনে পুরো আসেনি (নতুন otp save করা দরকার)
    existingUser.otp = otp
    await existingUser.save()

    try {
        const info = await transporter.sendMail({
            from: '"Example Team"',
            to: email,
            subject: "Hello",
            html: `<b>${otp}</b>`,
        })
        console.log("Message sent: %s", info.messageId)

        res.status(200).json({ success: true, message: "OTP sent" })
    } catch (err) {
        console.error("Error while sending mail:", err)
    }
}

module.exports = {
    registrationController,
    otpVerifyController,
    loginController,
    forgotPasswordController,
    resetPasswordController,
    resendOtp
}
