import jwt from "jsonwebtoken";
import User from "../model/userModel.js";

export const generateToken=async(userId)=>{
   try{
     const token=jwt.sign({id:userId},process.env.JWT_SCERET,{
        expiresIn:"7d"
    })
    return token;
   }
   catch(error){
    throw new Error("Token generation failed");
   }
}

/**
 * 🔐 Middleware to verify JWT authentication
 * Sets req.user with the authenticated user document
 */
export const verifyAuth = async (req, res, next) => {
   try {
      const token = req.cookies.session_token;
      
      if (!token) {
         return res.status(401).json({
            success: false,
            message: "Authentication required. Please log in."
         });
      }

      const decoded = jwt.verify(token, process.env.JWT_SCERET);
      
      const user = await User.findById(decoded.id).select('-password');
      
      if (!user) {
         return res.status(401).json({
            success: false,
            message: "User not found. Please log in again."
         });
      }

      req.user = user;
      next();
   } catch (error) {
      if (error.name === 'JsonWebTokenError') {
         return res.status(401).json({
            success: false,
            message: "Invalid token. Please log in again."
         });
      }
      if (error.name === 'TokenExpiredError') {
         return res.status(401).json({
            success: false,
            message: "Token expired. Please log in again."
         });
      }
      return res.status(500).json({
         success: false,
         message: "Authentication error",
         error: error.message
      });
   }
}