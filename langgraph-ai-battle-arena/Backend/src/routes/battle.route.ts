import { Router } from "express";
import { startBattle } from "../controllers/battle.controller.js";

const battleRouter = Router();

battleRouter.post("/", startBattle);

export default battleRouter;
