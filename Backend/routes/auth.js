import express from "express";

import bcrypt from "bcryptjs";

import jwt from "jsonwebtoken";

import User from "../models/User.js";
console.log("AUTH ROUTES RUNNING");

const router = express.Router();


// ✅ SIGNUP

router.post("/signup", async (req, res) => {
    console.log(req.body);

    try {

        const {
            name,
            email,
            password
        } = req.body;

        const existingUser =
            await User.findOne({ email });

        if (existingUser) {

            return res.status(400).json({
                error: "User already exists"
            });

        }

        const hashedPassword =
            await bcrypt.hash(password, 10);

        const user =
            await User.create({
                name,
                email,
                password: hashedPassword
            });

        res.status(201).json({
            success: true,
            message: "Signup successful"
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: "Signup failed"
        });

    }

});


// ✅ LOGIN

router.post("/login", async (req, res) => {

    try {

        const {
            email,
            password
        } = req.body;

        const user =
            await User.findOne({ email });

        if (!user) {

            return res.status(400).json({
                error: "User not found"
            });

        }

        const isMatch =
            await bcrypt.compare(
                password,
                user.password
            );

        if (!isMatch) {

            return res.status(400).json({
                error: "Invalid password"
            });

        }

        const token = jwt.sign(

            {
                id: user._id
            },

            "secretkey",

            {
                expiresIn: "7d"
            }
        );

        res.status(200).json({

            success: true,

            token,

            user: {
                name: user.name,
                email: user.email
            }

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({
            error: "Login failed"
        });

    }

});

export default router;