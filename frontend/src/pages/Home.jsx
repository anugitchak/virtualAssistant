/* eslint-disable no-unused-vars */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useContext, useEffect, useRef, useState } from 'react'
import { userDataContext } from "../context/UserContext"
import { useNavigate } from 'react-router-dom'
import axios from "axios"
import aiImg from "../assets/ai.gif"
import userImg from "../assets/user.gif"
import { HiMenuAlt3 } from "react-icons/hi";
import { RxCross2 } from "react-icons/rx";

function Home() {
  const { userData, serverUrl, setUserData, getGeminiResponse } = useContext(userDataContext)
  const navigate = useNavigate()
  const [listening, setListening] = useState(false)
  const [userText, setUserText] = useState("")
  const [aiText, setAiText] = useState("")
  const [ham, setHam] = useState(false)

  const isSpeakingRef = useRef(false)
  const recognitionRef = useRef(null)
  const isRecognizingRef = useRef(false)
  const synth = window.speechSynthesis

  // Logout function
  const handleLogOut = async () => {
    try {
      await axios.get(`${serverUrl}/api/auth/logout`, { withCredentials: true })
      setUserData(null)
      navigate("/signin")
    } catch (error) {
      setUserData(null)
      console.log(error)
    }
  }

  // Speech synthesis
  const speak = (text) => {
    if (!text) return
    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'en-US'
    const voices = window.speechSynthesis.getVoices()
    const englishVoice = voices.find(v => v.lang.includes('en'))
    if (englishVoice) utterance.voice = englishVoice

    isSpeakingRef.current = true
    utterance.onend = () => {
      setAiText("")
      isSpeakingRef.current = false
      setTimeout(() => startRecognition(), 500)
    }

    synth.cancel()
    synth.speak(utterance)
  }

  // Handle commands from Gemini AI
const handleCommand = (data) => {
  if (!data) return;
  const { type, userInput, response } = data;

  // Open websites immediately if needed
  switch (type) {
    case "google-search":
      window.open(`https://www.google.com/search?q=${encodeURIComponent(userInput)}`, "_blank");
      break;
    case "calculator-open":
      window.open(`https://www.google.com/search?q=calculator`, "_blank");
      break;
    case "instagram-open":
      window.open("https://www.instagram.com", "_blank");
      break;
    case "facebook-open":
      window.open("https://www.facebook.com", "_blank");
      break;
    case "weather-show":
      window.open(`https://www.google.com/search?q=weather`, "_blank");
      break;
    case "youtube-search":
    case "youtube-play":
      window.open(`https://www.youtube.com/results?search_query=${encodeURIComponent(userInput)}`, "_blank");
      break;
    default:
      break;
  }

  // Only speak for "general" questions or date/time/day/month
  const speakTypes = ["general", "get-time", "get-date", "get-day", "get-month"];
  if (speakTypes.includes(type) && response) {
    speak(response);
  }

  // Clear the text shown after processing
  setUserText("");
  setAiText(type && speakTypes.includes(type) ? response : "");
};




  // Start speech recognition
  const startRecognition = () => {
    try {
      recognitionRef.current?.start()
      setListening(true)
    } catch (error) {
      if (!error.message.includes("start")) console.error("Recognition error:", error)
    }
  }

  // Setup speech recognition
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SpeechRecognition) return

    const recognition = new SpeechRecognition()
    recognition.continuous = true
    recognition.lang = 'en-US'
    recognition.interimResults = false
    recognitionRef.current = recognition
    let isMounted = true

    recognition.onstart = () => {
      isRecognizingRef.current = true
      setListening(true)
    }

    recognition.onend = () => {
      isRecognizingRef.current = false
      setListening(false)
      if (isMounted && !isSpeakingRef.current) {
        setTimeout(() => startRecognition(), 500)
      }
    }

    recognition.onerror = (event) => {
      console.warn("Recognition error:", event.error)
      isRecognizingRef.current = false
      setListening(false)
    }

    recognition.onresult = async (e) => {
      const transcript = e.results[e.results.length - 1][0].transcript.trim()
      if (!transcript) return

      console.log("User said:", transcript)
      setUserText(transcript)
      recognition.stop()
      isRecognizingRef.current = false
      setListening(false)

      const data = await getGeminiResponse(transcript)
      console.log("Gemini response:", data)
      handleCommand(data)
      setAiText(data?.response || "")
      setUserText("")
    }

    startRecognition()

    return () => {
      isMounted = false
      recognition.stop()
      setListening(false)
      isRecognizingRef.current = false
    }
  }, [])

  // Greet user
  useEffect(() => {
    const greetUser = () => {
      const greeting = new SpeechSynthesisUtterance(
        `Hello ${userData?.name || "there"}, what can I help you with?`
      )
      greeting.lang = 'en-US'
      synth.cancel()
      synth.speak(greeting)
    }

    if (synth.getVoices().length > 0) {
      greetUser()
    } else {
      synth.onvoiceschanged = greetUser
    }

    return () => synth.cancel()
  }, [userData?.name])

  return (
    <div className="w-full h-[100vh] bg-gradient-to-t from-[black] to-[#030342] 
      flex justify-center items-center flex-col gap-[15px] overflow-hidden">

      {/* Hamburger Menu */}
      <HiMenuAlt3 
        className='lg:hidden text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]'
        onClick={() => setHam(true)}
      />

      <div className={`absolute lg:hidden top-0 w-full h-full bg-[#00000080] backdrop-blur-lg p-[20px]
        flex flex-col gap-[20px] items-start ${ham ? "translate-x-0" : "translate-x-full"} transition-transform`}>

        <RxCross2 
          className='text-white absolute top-[20px] right-[20px] w-[25px] h-[25px]'
          onClick={() => setHam(false)}
        />

        <button
          type="button"
          className="min-w-[150px] h-[60px] mt-[30px] text-black font-semibold bg-white
            rounded-full cursor-pointer text-[17px]"
          onClick={handleLogOut}
        >
          Log Out
        </button>

        <button
          type="button"
          className="min-w-[150px] h-[60px] mt-[30px] text-black font-semibold bg-white
            rounded-full cursor-pointer text-[17px] px-[20px] py-[10px]"
          onClick={() => navigate("/customize")}
        >
          Customize Your Assistant
        </button>

        <div className='w-full h-[2px] bg-gray-400'></div>
        <h1 className='text-white font-semibold text-[17px]'>History</h1>
        <div className='w-full h-[400px] gap-[20px] overflow-y-auto flex flex-col truncate'>
          {(userData?.history || []).map((his, idx) => (
            <span key={idx} className='text-gray-200 text-[18px] w-full h-[30px]'>{his}</span>
          ))}
        </div>
      </div>

      {/* Desktop buttons */}
      <button
        type="button"
        className="min-w-[150px] h-[60px] mt-[30px] text-black font-semibold absolute hidden lg:block top-[20px] right-[20px] bg-white
          rounded-full cursor-pointer text-[17px]"
        onClick={handleLogOut}
      >
        Log Out
      </button>

      <button
        type="button"
        className="min-w-[150px] h-[60px] mt-[30px] text-black font-semibold bg-white
          absolute top-[100px] right-[20px] rounded-full cursor-pointer text-[17px] px-[20px] py-[10px] hidden lg:block"
        onClick={() => navigate("/customize")}
      >
        Customize Your Assistant
      </button>

      {/* Assistant Image */}
      <div className='w-[300px] h-[400px] flex justify-center items-center overflow-hidden rounded-3xl shadow-lg'>
        <img src={userData?.assistantImage || userImg} alt='' className='h-full object-cover' />
      </div>

      <h1 className='text-white text-[17px] font-semibold'>I'm {userData?.assistantName || "your Assistant"}</h1>
      
      {!aiText && <img src={userImg} alt='' className='w-[200px]' />}
      {aiText && <img src={aiImg} alt='' className='w-[200px]' />}

      <h1 className='text-white text-[18px] font-semibold text-wrap'>
        {userText ? userText : aiText ? aiText : null}
      </h1>
    </div>
  )
}

export default Home
