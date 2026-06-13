import express from "express";
import getOpenAIAPIResponse from "../utils/openai.js";
import Chat from "../models/Chat.js";

const router = express.Router();


// ✅ SEND MESSAGE

router.post("/chat", async (req, res) => {

    try {

        const {
            message,
            threadId,
            image
        } = req.body;

        if (!message) {

            return res.status(400).json({
                error: "Message is required"
            });

        }

        let assistantReply = "";

        // 📷 IMAGE CHAT

        if (image) {

            const response = await fetch(
                "http://127.0.0.1:11434/api/generate",
                {

                    method: "POST",

                    headers: {
                        "Content-Type":
                            "application/json"
                    },

                    body: JSON.stringify({

                        model: "llava",

                        prompt: message,

                        images: [
                            image.split(",")[1]
                        ],

                        stream: false

                    })

                }
            );

            const data =
                await response.json();

            assistantReply =
                data.response ||
                "No response generated.";

        }

        // 💬 NORMAL CHAT

        else {

            assistantReply =
                await getOpenAIAPIResponse(
                    message,
                    image
                );

        }

        // ✅ SAVE CHATS
        // MongoDB fail = ignore

        try {

            // SAVE USER

            await Chat.create({

                role: "user",

                content: message,

                threadId:
                    threadId || "default",

                title:
                    message.substring(0, 20)

            });

            // SAVE AI

            await Chat.create({

                role: "assistant",

                content: assistantReply,

                threadId:
                    threadId || "default",

                title:
                    message.substring(0, 20)

            });

        } catch (dbError) {

            console.log(
                "MongoDB Offline:",
                dbError.message
            );

        }

        // ✅ ALWAYS SEND RESPONSE

        res.status(200).json({

            success: true,

            reply: assistantReply

        });

    } catch (error) {

        console.log(error);

        res.status(500).json({

            error: "AI error"

        });

    }

});


// ✅ GET ALL THREADS

router.get("/thread", async (req, res) => {

    try {

        const chats = await Chat.find();

        const uniqueThreads = Array.from(

            new Map(

                chats.map(item => [

                    item.threadId,

                    {
                        threadId: item.threadId,
                        title: item.title
                    }

                ])

            ).values()

        );

        res.status(200).json(uniqueThreads);

    } catch (error) {

        console.log(error);

        res.status(500).json({

            error: "Failed to fetch threads"

        });

    }

});


// ✅ GET SINGLE THREAD

router.get("/thread/:threadId", async (req, res) => {

    try {

        const { threadId } = req.params;

        const chats =
            await Chat.find({ threadId });

        res.status(200).json(chats);

    } catch (error) {

        console.log(error);

        res.status(500).json({

            error: "Failed to fetch chat"

        });

    }

});


// ✅ DELETE THREAD

router.delete("/thread/:threadId", async (req, res) => {

    try {

        const { threadId } = req.params;

        await Chat.deleteMany({
            threadId
        });

        res.status(200).json({
            success: true
        });

    } catch (error) {

        console.log(error);

        res.status(500).json({

            error: "Delete failed"

        });

    }

});

export default router;