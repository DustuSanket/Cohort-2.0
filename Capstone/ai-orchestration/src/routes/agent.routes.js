import { Router } from "express";
import agent from "../agent/code.agent.js";

const agentRouter = Router();

agentRouter.post("/invoke", async (req, res) => {
  try {
    const { message, projectId } = req.body;
    const response = await agent.stream(
      {
        messages: [
          {
            role: "user",
            content: message,
          },
        ],
      },
      {
        context: { projectId },
        streamMode: "custom",
      },
    );
    for await (const chunk of response) {
      console.log(chunk);
    }

    res.status(200).json({ response });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default agentRouter;
