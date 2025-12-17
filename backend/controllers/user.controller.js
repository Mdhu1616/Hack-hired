import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";

export const register = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, password, role } = req.body;

        if (!fullname || !email || !phoneNumber || !password || !role) {
            return res.status(400).json({ message: "Something is missing", success: false });
        }

        const user = await User.findOne({ email });
        if (user) {
            return res.status(400).json({ message: "User already exists with this email.", success: false });
        }

    // Reduce salt rounds for faster hashing in development
    const hashedPassword = await bcrypt.hash(password, 6);

        let profilePhoto = null;

        // Upload file only if provided
        if (req.file) {
            try {
                const fileUri = getDataUri(req.file);
                const cloudResponse = await cloudinary.uploader.upload(fileUri.content);
                profilePhoto = cloudResponse.secure_url;
            } catch (cloudinaryError) {
                console.error("Cloudinary Upload Error:", cloudinaryError);
                return res.status(500).json({ message: "File upload failed", success: false });
            }
        }

        // Save user in DB
        await User.create({
            fullname,
            email,
            phoneNumber,
            password: hashedPassword,
            role,
            profile: { profilePhoto },
        });

        return res.status(201).json({ message: "Account created successfully.", success: true });

    } catch (error) {
        console.error("Register Error Details:", {
            message: error.message,
            stack: error.stack,
            error
        });
        return res.status(500).json({ message: "Internal server error", success: false, error: error.message });
    }
};

export const login = async (req, res) => {
    try {
        const start = Date.now();
        const { email, password, role } = req.body;

        if (!email || !password || !role) {
            return res.status(400).json({
                message: "Something is missing",
                success: false
            });
        }
        console.log('Login: finding user...');
        let user = await User.findOne({ email });
        console.log('Login: user found in', Date.now() - start, 'ms');
        if (!user) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            })
        }
        console.log('Login: checking password...');
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        console.log('Login: password checked in', Date.now() - start, 'ms');
        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            })
        }
        if (role !== user.role) {
            return res.status(400).json({
                message: "Account doesn't exist with current role.",
                success: false
            })
        }
        console.log('Login: creating token...');
        const tokenData = {
            userId: user._id
        }
        const token = await jwt.sign(tokenData, process.env.SECRET_KEY, { expiresIn: '1d' });
        console.log('Login: token created in', Date.now() - start, 'ms');

        user = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        }

        console.log('Login: total time', Date.now() - start, 'ms');
    return res.status(200).cookie("token", token, { maxAge: 1 * 24 * 60 * 60 * 1000, httpOnly: true, sameSite: 'lax' }).json({
            message: `Welcome back ${user.fullname}`,
            user,
            success: true
        })
    } catch (error) {
        console.error('Login Error:', error);
        return res.status(500).json({ message: 'Internal server error', success: false, error: error.message });
    }
}

export const logout = async (req, res) => {
    try {
        return res.status(200).cookie("token", "", { maxAge: 0 }).json({
            message: "Logged out successfully.",
            success: true
        })
    } catch (error) {
        console.error('Logout Error:', error);
        return res.status(500).json({ message: 'Internal server error', success: false });
    }
}
export const updateProfile = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, bio, skills } = req.body;
        let skillsArray = skills ? skills.split(",") : [];

        const userId = req.id; // middleware authentication
        let user = await User.findById(userId);

        if (!user) {
            return res.status(400).json({
                message: "User not found.",
                success: false
            });
        }

        // Updating basic details
        if (fullname) user.fullname = fullname;
        if (email) user.email = email;
        if (phoneNumber) user.phoneNumber = phoneNumber;
        if (bio) user.profile.bio = bio;
        if (skills) user.profile.skills = skillsArray;

        //Only process file if it exists
        if (req.file) {
            const fileUri = getDataUri(req.file);
            const cloudResponse = await cloudinary.uploader.upload(fileUri.content);

            if (cloudResponse) {
                user.profile.resume = cloudResponse.secure_url; // Save Cloudinary URL
                user.profile.resumeOriginalName = req.file.originalname; // Save original file name
            }
        }

        await user.save();

        //Send back updated user details
        return res.status(200).json({
            message: "Profile updated successfully.",
            user: {
                _id: user._id,
                fullname: user.fullname,
                email: user.email,
                phoneNumber: user.phoneNumber,
                role: user.role,
                profile: user.profile
            },
            success: true
        });
    } catch (error) {
        console.error("Error updating profile:", error);
        return res.status(500).json({
            message: "Internal server error",
            success: false
        });
    }
};
