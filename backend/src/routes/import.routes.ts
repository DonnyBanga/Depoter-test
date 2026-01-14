import { Router } from "express";
import { upload } from "../middlewares/upload.middleware";
import { uploadExcel, validateBatch, finalize, validateBatchEdit } from "../controllers/import.controller";

const router = Router();

router.post("/upload", upload.single("file"), uploadExcel);
router.post("/:batchId/validate", validateBatch);


router.patch("/:batchId/validate-edit/:id", validateBatchEdit);


router.post("/:batchId/finalize", finalize);


export default router;
