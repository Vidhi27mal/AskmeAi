const getOpenAIAPIResponse = async (
    prompt,
    image
) => {

    try {

        let bodyData;

        // IMAGE MODEL
        if (image) {

            bodyData = {

                model: "llava",

                prompt:
                    prompt ||
                    "Describe this image",

                images: [
                    image.split(",")[1]
                ],

                stream: false
            };

        }

        // NORMAL CHAT
        else {

            bodyData = {

                model: "llama3",

                prompt: prompt,

                stream: false
            };

        }

        const response = await fetch(
            "http://127.0.0.1:11434/api/generate",
            {
                method: "POST",

                headers: {
                    "Content-Type":
                        "application/json"
                },

                body: JSON.stringify(bodyData)
            }
        );

        // OLLAMA FAILED
        if (!response.ok) {

            return "Ollama server is not responding.";

        }

        const data = await response.json();

        // EMPTY RESPONSE
        if (!data.response) {

            return "No response generated.";

        }

        return data.response;

    } catch (error) {

        console.log(error);

        return "Offline AI service unavailable.";

    }

};

export default getOpenAIAPIResponse;