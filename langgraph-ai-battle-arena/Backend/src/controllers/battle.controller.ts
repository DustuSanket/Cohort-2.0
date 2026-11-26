import runGraph from "../services/graph.ai.service.js";

export async function startBattle(req, res) {
  const { problem } = req.body;
  const result = await runGraph(problem);

  return res.status(201).json({
    message: "Battle happend successfully",
    success: true,
    result,
  });
}
