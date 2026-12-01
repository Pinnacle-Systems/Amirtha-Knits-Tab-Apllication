import { Router } from "express";

const router = Router();

import { updateLotDetail, get } from "../services/qualityControl.service.js";

router.get("/", get);

router.put("/", updateLotDetail);

export default router;
