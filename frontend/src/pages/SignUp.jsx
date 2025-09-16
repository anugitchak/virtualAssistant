import React, { useState, useContext } from "react";
import BG from "../assets/authBg.jpg";
import { IoMdEye, IoMdEyeOff } from "react-icons/io";
import { useNavigate } from "react-router-dom";
import { userDataContext } from "../context/UserContext";
import axios from "axios";

function SignUp() {
  const [showPassword, setShowPassword] = useState(false);
  const { serverUrl, setUserData } = useContext(userDataContext);
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const handleSignUp = async (e) => {
    e.preventDefault();
    setErr("");
    setLoading(true);
    try {
      const result = await axios.post(
        `${serverUrl}/api/auth/signup`,
        { name, email, password },
        { withCredentials: true }
      );
      setUserData(result.data);
      navigate("/customize");
    } catch (error) {
      setErr(error.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="w-full h-screen bg-cover bg-center flex justify-center items-center px-4"
      style={{ backgroundImage: `url(${BG})` }}
    >
      <form
        className="w-full max-w-[450px] bg-[#00000063] 
        backdrop-blur-md shadow-lg shadow-black flex flex-col items-center
        justify-center gap-5 px-6 py-10 rounded-2xl"
        onSubmit={handleSignUp}
      >
        <h1 className="text-white text-2xl md:text-3xl font-semibold text-center mb-4">
          Register to Your{" "}
          <span className="text-blue-400">Virtual Assistant</span>
        </h1>

        {/* Name */}
        <input
          type="text"
          placeholder="Enter your Name"
          className="w-full h-[55px] outline-none border-2
          border-white bg-transparent text-white placeholder-gray-300 px-5 py-2 rounded-full text-[16px]"
          required
          onChange={(e) => setName(e.target.value)}
          value={name}
        />

        {/* Email */}
        <input
          type="email"
          placeholder="Email"
          className="w-full h-[55px] outline-none border-2
          border-white bg-transparent text-white placeholder-gray-300 px-5 py-2 rounded-full text-[16px]"
          required
          onChange={(e) => setEmail(e.target.value)}
          value={email}
        />

        {/* Password */}
        <div
          className="w-full h-[55px] border-2 border-white bg-transparent text-white 
          rounded-full text-[16px] relative flex items-center"
        >
          <input
            type={showPassword ? "text" : "password"}
            placeholder="Password"
            className="w-full h-full rounded-full outline-none bg-transparent 
            placeholder-gray-300 px-5 pr-12"
            required
            onChange={(e) => setPassword(e.target.value)}
            value={password}
          />
          {!showPassword ? (
            <IoMdEye
              className="absolute right-4 w-[22px] h-[22px] text-white cursor-pointer"
              onClick={() => setShowPassword(true)}
            />
          ) : (
            <IoMdEyeOff
              className="absolute right-4 w-[22px] h-[22px] text-white cursor-pointer"
              onClick={() => setShowPassword(false)}
            />
          )}
        </div>

        {/* Error Message */}
        {err && <p className="text-red-500 text-sm">*{err}</p>}

        {/* Submit Button */}
        <button
          type="submit"
          className="w-full md:w-[180px] h-[55px] mt-4 text-black font-semibold bg-white
          rounded-full text-[16px] hover:bg-gray-200 transition"
          disabled={loading}
        >
          {loading ? "Loading..." : "Sign Up"}
        </button>

        {/* Redirect */}
        <p
          className="text-white text-sm md:text-base mt-2 cursor-pointer"
          onClick={() => navigate("/signin")}
        >
          Already have an account?{" "}
          <span className="text-blue-400">Sign In</span>
        </p>
      </form>
    </div>
  );
}

export default SignUp;
