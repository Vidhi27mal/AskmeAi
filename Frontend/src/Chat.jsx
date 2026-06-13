import "./Chat.css";

import React, {
    useContext,
    useState,
    useEffect
} from "react";

import { MyContext } from "./MyContext";

import ReactMarkdown from "react-markdown";

import rehypeHighlight from "rehype-highlight";

import "highlight.js/styles/github-dark.css";

import {
    FaEdit,
    FaCheck,
    FaTimes
} from "react-icons/fa";

function Chat() {

    const {
        newChat,
        prevChats,
        reply,
        setPrevChats
    } = useContext(MyContext);

    const [latestReply, setLatestReply] =
        useState("");

    const [editingIndex, setEditingIndex] =
        useState(null);

    const [editedText, setEditedText] =
        useState("");

    // TYPING EFFECT

    useEffect(() => {

        if (
            !reply ||
            typeof reply !== "string"
        ) {

            setLatestReply("");
            return;

        }

        const words = reply.split(" ");

        let idx = 0;

        setLatestReply("");

        const interval = setInterval(() => {

            setLatestReply(

                words
                    .slice(0, idx + 1)
                    .join(" ")

            );

            idx++;

            if (idx >= words.length) {

                clearInterval(interval);

            }

        }, 35);

        return () =>
            clearInterval(interval);

    }, [reply]);

    // START EDIT

    const startEditing = (
        index,
        text
    ) => {

        setEditingIndex(index);

        setEditedText(text);

    };

    // SAVE EDIT + REGENERATE

    const saveEdit = async (index) => {

        try {

            const updatedChats =
                [...prevChats];

            // UPDATE USER QUESTION

            updatedChats[index].content =
                editedText;

            // REMOVE OLD AI REPLY

            if (
                updatedChats[index + 1] &&
                updatedChats[index + 1].role === "assistant"
            ) {

                updatedChats.splice(
                    index + 1,
                    1
                );

            }

            setPrevChats(updatedChats);

            setEditingIndex(null);

            // CALL BACKEND AGAIN

            const response =
                await fetch(
                    "http://localhost:8080/api/chat",
                    {
                        method: "POST",

                        headers: {
                            "Content-Type":
                                "application/json"
                        },

                        body: JSON.stringify({
                            message: editedText
                        })
                    }
                );

            const data =
                await response.json();

            // INSERT NEW AI REPLY
            // EXACTLY BELOW USER MESSAGE

            updatedChats.splice(
                index + 1,
                0,
                {
                    role: "assistant",
                    content: data.reply
                }
            );

            setPrevChats([
                ...updatedChats
            ]);

        } catch (error) {

            console.log(error);

        }

    };

    // CANCEL EDIT

    const cancelEdit = () => {

        setEditingIndex(null);

        setEditedText("");

    };

    return (

        <>

            {
                newChat && (

                    <h1
                        style={{
                            marginTop: "4rem",
                            color: "#fff",
                            fontWeight: "600"
                        }}
                    >

                        Start a New Chat!

                    </h1>

                )
            }

            <div className="chats">

                {
                    prevChats?.map(
                        (chat, idx) => (

                            <div
                                key={idx}

                                className={
                                    chat.role === "user"
                                        ? "userDiv"
                                        : "gptDiv"
                                }
                            >

                                {
                                    chat.role === "user" ? (

                                        <div className="userMessageWrapper">

                                            <div className="userMessage">

                                                {
                                                    chat.image && (

                                                        <img
                                                            src={chat.image}
                                                            alt="uploaded"
                                                            className="chatImage"
                                                        />

                                                    )
                                                }

                                                {
                                                    editingIndex === idx ? (

                                                        <div className="editContainer">

                                                            <textarea

                                                                className="editInput"

                                                                value={editedText}

                                                                onChange={(e) =>
                                                                    setEditedText(
                                                                        e.target.value
                                                                    )
                                                                }

                                                            />

                                                            <div className="editButtons">

                                                                <button
                                                                    className="saveBtn"
                                                                    onClick={() =>
                                                                        saveEdit(idx)
                                                                    }
                                                                >

                                                                    <FaCheck />

                                                                </button>

                                                                <button
                                                                    className="cancelBtn"
                                                                    onClick={cancelEdit}
                                                                >

                                                                    <FaTimes />

                                                                </button>

                                                            </div>

                                                        </div>

                                                    ) : (

                                                        <p>
                                                            {
                                                                chat.content
                                                            }
                                                        </p>

                                                    )
                                                }

                                            </div>

                                            {
                                                editingIndex !== idx && (

                                                    <button
                                                        className="editBtnOutside"
                                                        onClick={() =>
                                                            startEditing(
                                                                idx,
                                                                chat.content
                                                            )
                                                        }
                                                    >

                                                        <FaEdit />

                                                    </button>

                                                )
                                            }

                                        </div>

                                    ) : (

                                        <div className="gptMessage">

                                            <ReactMarkdown
                                                rehypePlugins={[
                                                    rehypeHighlight
                                                ]}
                                            >

                                                {
                                                    idx ===
                                                    prevChats.length - 1 &&
                                                    latestReply
                                                        ? latestReply
                                                        : chat.content
                                                }

                                            </ReactMarkdown>

                                        </div>

                                    )
                                }

                            </div>

                        )
                    )
                }

            </div>

        </>

    );

}

export default Chat;