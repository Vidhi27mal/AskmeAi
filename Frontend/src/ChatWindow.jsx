import "./ChatWindow.css";
import Chat from "./Chat.jsx";
import { MyContext } from "./MyContext.jsx";
import jsPDF from "jspdf";

import {
    useContext,
    useState
} from "react";

import { ScaleLoader } from "react-spinners";

import {
    FaMicrophone,
    FaImage
} from "react-icons/fa";

function ChatWindow() {

    const {
        prompt,
        setPrompt,
        reply,
        setReply,
        currThreadId,
        setPrevChats,
        setNewChat,
        prevChats
    } = useContext(MyContext);

    const [loading, setLoading] =
        useState(false);

    const [isOpen, setIsOpen] =
        useState(false);

    // AUTH STATES

    const [showLogin, setShowLogin] =
        useState(false);

    const [showSignup, setShowSignup] =
        useState(false);
        const [showUpgrade, setShowUpgrade] =
    useState(false);

    const [name, setName] =
        useState("");

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const [user, setUser] =
        useState(
            JSON.parse(
                localStorage.getItem("user")
            )
        );

    // IMAGE STATES

    const [selectedImage, setSelectedImage] =
        useState(null);

    const [imageBase64, setImageBase64] =
        useState("");

    // VOICE INPUT

    const startListening = () => {

        const recognition =
            new window.webkitSpeechRecognition();

        recognition.continuous = false;

        recognition.lang = "en-US";

        recognition.start();

        recognition.onresult = (event) => {

            const transcript =
                event.results[0][0].transcript;

            setPrompt(transcript);

        };

    };

    // IMAGE UPLOAD

    const handleImageUpload = (e) => {

        const file = e.target.files[0];

        if (!file) return;

        setSelectedImage(
            URL.createObjectURL(file)
        );

        const reader = new FileReader();

        reader.readAsDataURL(file);

        reader.onloadend = () => {

            setImageBase64(reader.result);

        };

    };

    // SPEAK AI RESPONSE

    const speakText = (text) => {

        window.speechSynthesis.cancel();

        const speech =
            new SpeechSynthesisUtterance(text);

        speech.lang = "en-US";

        speech.rate = 1;

        window.speechSynthesis.speak(speech);

    };

    // EXPORT PDF

    const exportPDF = () => {

        const doc = new jsPDF();

        let y = 20;

        doc.setFontSize(18);

        doc.text(
            "AskMe AI Chat Export",
            20,
            10
        );

        prevChats.forEach((chat) => {

            const text =
                `${chat.role.toUpperCase()}: ${chat.content}`;

            const splitText =
                doc.splitTextToSize(text, 170);

            doc.text(splitText, 10, y);

            y += splitText.length * 10;

            if (y > 270) {

                doc.addPage();

                y = 20;

            }

        });

        doc.save("AskMeAI-Chat.pdf");

    };

    // EXPORT TXT

    const exportTXT = () => {

        const text = prevChats
            .map(
                (chat) =>
                    `${chat.role.toUpperCase()}: ${chat.content}`
            )
            .join("\n\n");

        const blob = new Blob(
            [text],
            { type: "text/plain" }
        );

        const link =
            document.createElement("a");

        link.href =
            URL.createObjectURL(blob);

        link.download =
            "AskMeAI-Chat.txt";

        link.click();

    };

    // LOGIN

    const handleLogin = async () => {

        try {

            const response =
                await fetch(
                    "http://localhost:8080/api/auth/login",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            email,
                            password
                        })
                    }
                );

            const data =
                await response.json();

            if (data.success) {

                localStorage.setItem(
                    "token",
                    data.token
                );

                localStorage.setItem(
                    "user",
                    JSON.stringify(data.user)
                );

                setUser(data.user);

                setShowLogin(false);

                alert(
                    "Login Successful"
                );

            } else {

                alert(data.error);

            }

        } catch (error) {

            console.log(error);

        }

    };

    // SIGNUP

    const handleSignup = async () => {

        try {

            const response =
                await fetch(
                    "http://localhost:8080/api/auth/signup",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            name,
                            email,
                            password
                        })
                    }
                );

            const data =
                await response.json();

            if (data.success) {

                alert(
                    "Signup Successful"
                );

                setShowSignup(false);

                setShowLogin(true);

            } else {

                alert(data.error);

            }

        } catch (error) {

            console.log(error);

        }

    };

    // LOGOUT

    const handleLogout = () => {

        localStorage.removeItem("token");

        localStorage.removeItem("user");

        setUser(null);

        alert("Logged out");

    };

    // GET AI REPLY

    const getReply = async () => {

        if (!prompt && !imageBase64)
            return;

        setLoading(true);

        setNewChat(false);

        const options = {

            method: "POST",

            headers: {
                "Content-Type":
                    "application/json"
            },

            body: JSON.stringify({
                message: prompt,
                threadId: currThreadId,
                image: imageBase64
            })

        };

        try {

            const response =
                await fetch(
                    "http://localhost:8080/api/chat",
                    options
                );

            const res =
                await response.json();

            setPrevChats(prev => ([
                ...prev,

                {
                    role: "user",
                    content: prompt,
                    image: selectedImage
                },

                {
                    role: "assistant",
                    content: res.reply
                }
            ]));

            setReply(res.reply);

            speakText(res.reply);

            setPrompt("");

            setSelectedImage(null);

            setImageBase64("");

        } catch (err) {

            console.log(err);

        }

        setLoading(false);

    };

    // PROFILE MENU

    const handleProfileClick = () => {

        setIsOpen(!isOpen);

    };

    return (

        <div className="chatWindow">

            {/* NAVBAR */}

            <div className="navbar">

                <span>
                    AskMe AI
                </span>

                {/* EXPORT */}

                <div className="exportButtons">

                    <button
                        type="button"
                        onClick={exportPDF}
                    >
                        Export PDF
                    </button>

                    <button
                        type="button"
                        onClick={exportTXT}
                    >
                        Export TXT
                    </button>

                </div>

                {/* USER ICON */}

                <div
                    className="userIconDiv"
                    onClick={handleProfileClick}
                >

                    <span className="userIcon">

                        {
                            user?.name
                                ? user.name[0]
                                    .toUpperCase()
                                : <i className="fa-solid fa-user"></i>
                        }

                    </span>

                </div>

            </div>

            {/* DROPDOWN */}

            {
                isOpen && (

                    <div className="dropDown">

                        <div className="dropDownItem">
                            <i className="fa-solid fa-gear"></i>
                            Settings
                        </div>

                        <div
    className="dropDownItem"
    onClick={() =>
        setShowUpgrade(true)
    }
>
    <i className="fa-solid fa-cloud-arrow-up"></i>

    Upgrade Plan
</div>

                        {
                            user ? (

                                <div
                                    className="dropDownItem"
                                    onClick={handleLogout}
                                >
                                    <i className="fa-solid fa-arrow-right-from-bracket"></i>

                                    Logout
                                </div>

                            ) : (

                                <>
                                    <div
                                        className="dropDownItem"
                                        onClick={() =>
                                            setShowLogin(true)
                                        }
                                    >
                                        Login
                                    </div>

                                    <div
                                        className="dropDownItem"
                                        onClick={() =>
                                            setShowSignup(true)
                                        }
                                    >
                                        Signup
                                    </div>
                                </>
                            )
                        }

                    </div>

                )
            }

            {/* CHAT */}

            <Chat />

            {/* LOADER */}

            <ScaleLoader
                color="#fff"
                loading={loading}
            />

            {/* IMAGE PREVIEW */}

            {
                selectedImage && (

                    <div className="previewContainer">

                        <img
                            src={selectedImage}
                            alt="preview"
                            className="previewImage"
                        />

                    </div>

                )
            }

            {/* INPUT */}

            <div className="chatInput">

                <div className="inputBox">

                    <input
                        placeholder="Ask anything..."

                        value={prompt}

                        onChange={(e) =>
                            setPrompt(
                                e.target.value
                            )
                        }

                        onKeyDown={(e) =>
                            e.key === "Enter"
                                ? getReply()
                                : ""
                        }
                    />

                    {/* IMAGE */}

                    <label className="imageButton">

                        <FaImage />

                        <input
                            type="file"
                            accept="image/*"
                            hidden
                            onChange={handleImageUpload}
                        />

                    </label>

                    {/* MIC */}

                    <div
                        className="micButton"
                        onClick={startListening}
                    >

                        <FaMicrophone />

                    </div>

                    {/* STOP */}

                    <div
                        className="stopButton"
                        onClick={() =>
                            window.speechSynthesis.cancel()
                        }
                    >

                        <i className="fa-solid fa-stop"></i>

                    </div>

                    {/* SEND */}

                    <div
                        id="submit"
                        onClick={getReply}
                    >

                        <i className="fa-solid fa-paper-plane"></i>

                    </div>

                </div>

                <p className="info">
                    AskMe AI can make mistakes.
                </p>

            </div>

            {/* LOGIN MODAL */}

            {
                showLogin && (

                    <div className="authModal">

                        <div className="authBox">

                            <h2>Login</h2>

                            <input
                                placeholder="Email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(
                                        e.target.value
                                    )
                                }
                            />

                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(
                                        e.target.value
                                    )
                                }
                            />

                            <button
                                onClick={handleLogin}
                            >
                                Login
                            </button>

                        </div>

                    </div>

                )
            }

            {/* SIGNUP MODAL */}

            {
                showSignup && (

                    <div className="authModal">

                        <div className="authBox">

                            <h2>Signup</h2>

                            <input
                                placeholder="Name"
                                value={name}
                                onChange={(e) =>
                                    setName(
                                        e.target.value
                                    )
                                }
                            />

                            <input
                                placeholder="Email"
                                value={email}
                                onChange={(e) =>
                                    setEmail(
                                        e.target.value
                                    )
                                }
                            />

                            <input
                                type="password"
                                placeholder="Password"
                                value={password}
                                onChange={(e) =>
                                    setPassword(
                                        e.target.value
                                    )
                                }
                            />

                            <button
                                onClick={handleSignup}
                            >
                                Signup
                            </button>

                        </div>

                    </div>

                )
            }
            {
    showUpgrade && (

        <div className="upgradeModal">

            <div className="upgradeBox">

                <h1>
                    Upgrade Your Plan 🚀
                </h1>

                <p className="upgradeSub">
                    Unlock premium AI features
                </p>

                <div className="planContainer">

                    {/* FREE */}

                    <div className="planCard">

                        <h2>Free</h2>

                        <h1>₹0</h1>

                        <p>Basic AI Chat</p>
                        <p>Limited History</p>
                        <p>Slow Responses</p>

                        <button>
                            Current Plan
                        </button>

                    </div>

                    {/* PRO */}

                    <div className="planCard proPlan">

                        <h2>Pro</h2>

                        <h1>₹499/mo</h1>

                        <p>Fast AI Responses</p>
                        <p>Unlimited Chats</p>
                        <p>AI Vision</p>
                        <p>Voice Assistant</p>
                        <p>Priority Access</p>

                        <button>
                            Upgrade Now
                        </button>

                    </div>

                    {/* ENTERPRISE */}

                    <div className="planCard">

                        <h2>Enterprise</h2>

                        <h1>₹1499/mo</h1>

                        <p>Team Access</p>
                        <p>Cloud Storage</p>
                        <p>Analytics Dashboard</p>
                        <p>24/7 Support</p>

                        <button>
                            Contact Us
                        </button>

                    </div>

                </div>

                <button
                    className="closeUpgrade"
                    onClick={() =>
                        setShowUpgrade(false)
                    }
                >
                    Close
                </button>

            </div>

        </div>

    )
}

        </div>

    );
}

export default ChatWindow;