import React, { useContext } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import Home from "./pages/Home";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import Customize from "./pages/Customize";
import Customize2 from "./pages/Customize2";

import { userDataContext } from "./context/UserContext";

const App = () => {
  const { userData } = useContext(userDataContext);

  return (
    <Routes>
      {/* Default route */}
      <Route path="/" element={<Navigate to={userData ? "/home" : "/signup"} />} />

      {/* Auth routes */}
      <Route
        path="/signup"
        element={!userData ? <SignUp /> : <Navigate to="/home" />}
      />
      <Route
        path="/signin"
        element={!userData ? <SignIn /> : <Navigate to="/home" />}
      />

      {/* Customize routes → always accessible if logged in */}
      <Route
        path="/customize"
        element={userData ? <Customize /> : <Navigate to="/signin" />}
      />
      <Route
        path="/customize2"
        element={userData ? <Customize2 /> : <Navigate to="/signin" />}
      />

      {/* Home */}
      <Route
        path="/home"
        element={userData ? <Home /> : <Navigate to="/signup" />}
      />
    </Routes>
  );
};

export default App;
