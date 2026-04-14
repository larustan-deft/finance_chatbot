import { GoogleGenAI } from "@google/genai";
import 'dotenv/config';
import express from 'express';
import multer from 'multer';
import cors from 'cors';
const upload = multer();
const app = express();
const port = 3000;
const model = 'gemini-2.5-flash-lite';
const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
});

app.use(express.json());
app.use(cors());

app.get('/', (req, res) => {
  res.send('Hello larustan');
});

app.post('/api/chat',async (req, res) => {
  try {
    const {conversation} = req.body

    if (!Array.isArray(conversation))
      throw new Error('Invalid conversation format');

    const contents = conversation.map(({role, text}) => ({
      role,
      parts: [{text}]
    }));

    const response = await ai.models.generateContent({
      model,
      contents,
      config: {
        temperature: 0.2,
        systemInstruction: 
        "You are a Finance Assistant AI that helps users track finances, create reports, and analyze income and expenses. Always be clear, concise, and structured. Show key numbers and give simple insights."
      },
    });
    res.status(200).json({ result: response.text });

  } catch (error) {
        res.status(500).json({ error: error.message });
    }

});

app.post('/generate-text', async (req, res) => {
    try {
        const { prompt } = req.body;

        const response = await ai.models.generateContent({
            model,
            contents: prompt,
        });

        res.status(200).json({ result: response.text });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/generate-from-image', upload.single('image'), async (req, res) => {
    try {
        const { prompt } = req.body;

        const base64Image = req.file.buffer.toString('base64');

        const response = await ai.models.generateContent({
            model,
            contents: [
                { text: prompt },
                {
                    inlineData: {
                        data: base64Image,
                        mimeType: req.file.mimetype
                    }
                }
            ],
        });

        res.status(200).json({ result: response.text });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/generate-from-pdf', upload.single('file'), async (req, res) => {
  try {
    const { prompt } = req.body;

    if (!req.file) {
      return res.status(400).json({ error: "File PDF tidak ada" });
    }

    const base64Pdf = req.file.buffer.toString('base64');

    const response = await ai.models.generateContent({
      model,
      contents: [
        { text: prompt || "Summarize this document" },
        {
          inlineData: {
            data: base64Pdf,
            mimeType: "application/pdf"
          }
        }
      ],
    });

    res.status(200).json({ result: response.text });

  } catch (error) {
    console.error(error);
    res.status(500).json({ error: error.message });
  }
});

app.listen(port, () => {
  console.log(`Server jalan di http://localhost:${port}`);
});

console.log("API KEY:", process.env.GEMINI_API_KEY);

// // The client gets the API key from the environment variable `GEMINI_API_KEY`.


// async function main() {
//   const response = await ai.models.generateContent({
//     model: "gemini-2.5-flash-lite",
//     contents: "Explain how can a rainbow come?",
//   });
//   console.log(response.text);
// }

//main();