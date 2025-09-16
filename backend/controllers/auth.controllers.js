import User from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Utility to generate JWT
const genToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

export const signUp = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        const exitEmail = await User.findOne({ email });
        if (exitEmail) {
            return res.status(400).json({ message: "email already exists!" });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: "password must be at least 6 characters!" });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
        });

        const token = genToken(user._id);
        res.cookie("token", token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
            sameSite: "strict",
            secure: false,
        });

        const { password: pass, ...rest } = user._doc;
        return res.status(201).json(rest);

    } catch (error) {
        return res.status(500).json({ message: `signup error ${error.message}` });
    }
};

export const Login = async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: "email does not exists!" });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: "incorrect password" });
        }

        const token = genToken(user._id);
        res.cookie("token", token, {
            httpOnly: true,
            maxAge: 7 * 24 * 60 * 60 * 1000,
            sameSite: "strict",
            secure: false,
        });

        const { password: pass, ...rest } = user._doc;
        return res.status(200).json(rest);

    } catch (error) {
        return res.status(500).json({ message: `login error ${error.message}` });
    }
};

export const logout = async (req, res) => {
    try {
        res.clearCookie("token");
        return res.status(200).json({ message: "logout successfully" });
    } catch (error) {
        return res.status(500).json({ message: `logout error ${error.message}` });
    }
};
