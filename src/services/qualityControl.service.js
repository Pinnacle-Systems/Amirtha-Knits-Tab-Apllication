import { getConnection } from "../constants/db.connection.js";

export async function get(req, res) {
  const connection = await getConnection(res);
  const { branch } = req.query;
  console.log(req.query, "qualityControllapicall");

  try {
    const sql = `
      SELECT * FROM GTLOTDETAILS A
      WHERE A.PROCESSNAME = 'LOT PREPERATION' 
        AND A.STATUS IS NULL 
        AND COMPCODE = :COMPCODE
      ORDER BY CUSTNAME, BATCHNO
    `;

    const result = await connection.execute(sql, { COMPCODE: branch });

    const resp = result.rows.map((row) => {
      const newObj = {};
      for (let i = 0; i < result.metaData.length; i++) {
        newObj[result.metaData[i].name] = row[i];
      }
      return newObj;
    });

    return res.json({ statusCode: 0, data: resp });
  } catch (err) {
    console.error("Error retrieving data:", err);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    await connection.close();
  }
}

export async function updateLotDetail(req, res) {
  const connection = await getConnection(res);
  try {
    const { IID, acceptedQty, rejectedQty, loggedUser } = req.body;

    if (IID === undefined || IID === null) {
      return res.status(400).json({
        statusCode: 1,
        message: "IID is required",
      });
    }

    const toNumberOrNull = (val) =>
      val === "" || val === null || val === undefined ? null : Number(val);

    const parsedAcceptedQty = toNumberOrNull(acceptedQty);
    const parsedRejectedQty = toNumberOrNull(rejectedQty);
    const parsedLoggedUser = toNumberOrNull(loggedUser);

    if (
      (parsedAcceptedQty !== null && parsedAcceptedQty < 0) ||
      (parsedRejectedQty !== null && parsedRejectedQty < 0)
    ) {
      return res.status(400).json({
        statusCode: 1,
        message: "Accepted Qty and Rejected Qty cannot be negative.",
      });
    }

    const lotCheckResult = await connection.execute(
      `SELECT BATQTY FROM GTLOTDETAILS WHERE IID = :IID`,
      { IID: Number(IID) },
    );

    if (lotCheckResult.rows.length === 0) {
      return res.status(404).json({
        statusCode: 1,
        message: `No lot found with IID: ${IID}`,
      });
    }

    const batQty = Number(lotCheckResult.rows[0][0] ?? 0);
    const totalEntered = (parsedAcceptedQty ?? 0) + (parsedRejectedQty ?? 0);

    if (Math.round(totalEntered * 1000) > Math.round(batQty * 1000)) {
      return res.status(400).json({
        statusCode: 1,
        message: `Sum of Accepted Qty and Rejected Qty (${totalEntered}) cannot exceed Quantity (${batQty}).`,
      });
    }

    const updateSql = `
      UPDATE GTLOTDETAILS
      SET ACCEPTEDQTY = :acceptedQty,
          REJECTEDQTY = :rejectedQty,
          QUALITYTAKEN = 'YES',
          QUALITYUPDATEDDATE = SYSDATE,
          QUALITYUPDATEDBY = :loggedUser
      WHERE IID = :IID
    `;

    const updateParams = {
      IID: Number(IID),
      acceptedQty: parsedAcceptedQty,
      rejectedQty: parsedRejectedQty,
      loggedUser: parsedLoggedUser,
    };

    const updateResult = await connection.execute(updateSql, updateParams);
    await connection.commit();

    if (!updateResult.rowsAffected) {
      return res.status(404).json({
        statusCode: 1,
        message: `No lot found with IID: ${IID}`,
      });
    }

    return res.json({
      statusCode: 0,
      message: `${updateResult.rowsAffected} lot updated successfully.`,
    });
  } catch (err) {
    console.error("Error updating quality control detail:", err);
    if (connection) await connection.rollback();
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (connection) await connection.close();
  }
}
