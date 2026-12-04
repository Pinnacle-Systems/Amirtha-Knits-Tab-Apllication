import { Router } from "express";

const router = Router();

import {
  updateLotDetail,
  get,
  getDocId,
} from "../services/qualityControl.service.js";

router.get("/", get);
router.get("/:companyName/getDocId", getDocId);

router.put("/", updateLotDetail);

export default router;
