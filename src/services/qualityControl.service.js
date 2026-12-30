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
        AND (A.ISLOTTAKEN IS NULL OR A.ISLOTTAKEN <> 'YES')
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

export async function getDocId(req, res) {
  let connection;

  try {
    const { companyName } = req.params;
    connection = await getConnection();
    const finYearSql = `SELECT A.FINYR FROM GTFINANCIALYEAR A
WHERE (A.ACTIVE='T' AND A.CURRENTFINYR='T')`;
    const finYearResult = await connection.execute(finYearSql);
    const finYear = finYearResult.rows?.[0]?.[0];

    const sql = `
 SELECT A.*
            FROM AUTOGENERATE A 
            WHERE A.TX_VIEW_ID = 'quality_control_tab'
              AND A.ACTIVESEQUENCE = 'T'
              AND A.PREFIX LIKE '%'||:finYear||'%' 
              AND A.PREFIX LIKE '%'||:compcode||'%'
`;

    console.log(sql, "sql for getDocId");
    const result = await connection.execute(sql, {
      finYear,
      compcode: companyName,
    });

    const resp = result.rows.map((row) => {
      let obj = {};
      result.metaData.forEach(({ name }, idx) => {
        obj[name] = row[idx];
      });
      return obj;
    });

    return res.json({ statusCode: 0, data: resp });
  } catch (err) {
    console.error("Error retrieving data:", err);
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (connection) await connection.close();
  }
}

export async function updateLotDetail(req, res) {
  let connection;
  try {
    const {
      IID,
      acceptedQty,
      rejectedQty,
      remarks,
      loggedUser,
      userName,
      docId,
      docPrefix,
    } = req.body;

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
    const parsedRemarks =
      remarks !== undefined &&
      remarks !== null &&
      String(remarks).trim() !== ""
        ? String(remarks).trim()
        : null;

    if (
      (parsedAcceptedQty !== null && parsedAcceptedQty < 0) ||
      (parsedRejectedQty !== null && parsedRejectedQty < 0)
    ) {
      return res.status(400).json({
        statusCode: 1,
        message: "Accepted Qty and Rejected Qty cannot be negative.",
      });
    }

    connection = await getConnection(res);

    const lotCheckResult = await connection.execute(
      `SELECT BATQTY, BATCHNO, GRNNO, FABRIC, COLOR, ROUTE, COMPCODE, STYLEITEM FROM GTLOTDETAILS WHERE IID = :IID`,
      { IID: Number(IID) },
    );

    if (lotCheckResult.rows.length === 0) {
      return res.status(404).json({
        statusCode: 1,
        message: `No lot found with IID: ${IID}`,
      });
    }

    const [
      rawBatQty,
      batchNo,
      grnNo,
      fabric,
      color,
      route,
      compCode,
      styleItem,
    ] = lotCheckResult.rows[0];
    const batQty = Number(rawBatQty ?? 0);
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
          REMARKS = :remarks,
          QUALITYTAKEN = 'YES',
          QUALITYUPDATEDDATE = SYSDATE,
          QUALITYUPDATEDBY = :loggedUser
      WHERE IID = :IID
         OR (
           BATCHNO = :batchNo
           AND ((:grnNo IS NULL AND GRNNO IS NULL) OR GRNNO = :grnNo)
           AND ((:fabric IS NULL AND FABRIC IS NULL) OR FABRIC = :fabric)
           AND ((:styleItem IS NULL AND STYLEITEM IS NULL) OR STYLEITEM = :styleItem)
           AND ((:color IS NULL AND COLOR IS NULL) OR COLOR = :color)
           AND ((:route IS NULL AND ROUTE IS NULL) OR ROUTE = :route)
           AND ((:compCode IS NULL AND COMPCODE IS NULL) OR COMPCODE = :compCode)
         )
    `;

    const updateParams = {
      IID: Number(IID),
      batchNo,
      grnNo,
      fabric,
      styleItem,
      color,
      route,
      compCode,
      acceptedQty: parsedAcceptedQty,
      rejectedQty: parsedRejectedQty,
      remarks: parsedRemarks,
      loggedUser: parsedLoggedUser,
    };

    const updateResult = await connection.execute(updateSql, updateParams, {
      autoCommit: false,
    });

    if (!updateResult.rowsAffected) {
      await connection.rollback();
      return res.status(404).json({
        statusCode: 1,
        message: `No lot found with IID: ${IID}`,
      });
    }

    const lotId = Number(IID);
    const stockUser =
      userName !== undefined &&
      userName !== null &&
      String(userName).trim() !== ""
        ? String(userName).trim()
        : parsedLoggedUser !== null && !Number.isNaN(parsedLoggedUser)
          ? String(parsedLoggedUser)
          : null;
    let stockDocId = docId || "0";

    if (parsedRejectedQty !== null && parsedRejectedQty > 0) {
      let insertedNewStock = false;

      const updateFabStkResult = await connection.execute(
        `
          UPDATE PSSAKNIT.DTFABSTKMAST
          SET QTY = :QTY,
              STOCKQTY = :QTY,
              AMOUNT = RATE * :QTY,
              MODIFIED_ON = SYSDATE,
              MODIFIED_BY = :MODIFIED_BY
          WHERE LOTID = :LOTID
            AND TRANSTYPE = 'REJECTION'
        `,
        {
          QTY: parsedRejectedQty,
          MODIFIED_BY: stockUser,
          LOTID: lotId,
        },
        { autoCommit: false },
      );

      if (!updateFabStkResult.rowsAffected) {
        const insertFabStkSql = `
          INSERT INTO PSSAKNIT.DTFABSTKMAST (
            DTFABSTKMASTID, LOTID,
            FINYR, COMPCODE, DOCID, DOCDATE, CUSTNAME, CUSTDCDATE, CUSTDCNO, GRNNO, GARPROCESS, FABTYPE, ORGTYPE, FABRIC, COUNTS, DIA, BIN, FABWIDTH, FABGSM, LOTNO,
            UOM, PORM, QTY, RATE, REMARKS, LOCID, STOREID, TAXRATE, COMPNAME, PREVPROCESS, DETAILID, TRANSTYPE, COLOR,
            ORDTYPE, PROTYPE, GSM, PBUYER, STOCKQTY, AMOUNT, ROLL, DORFTYPE, STYLEITEM, PCSBITS, CREATED_ON, CREATED_BY
          )
          SELECT
            DTFABSTKMAST_SEQ.NEXTVAL, :LOTID,
            C.FINYR, D.COMPCODE, :DOCID, A.DOCDATE, B.CUSTNAME2, B.CUSTDCDATE1, B.CUSTDCNO1, B.GRNNO1, E.PROCESSNAME,
            B.FABRICTYPE1, B.ORGTYPE1, F.FABNAME, G.COUNTS, B.DIA1, B.BINNO1, B.FWIDTH1, B.FGSM1, B.LOTNO1, H.UNITNAME,
            'P', :QTY, B.RATE1, A.REMARKS, B.LOCID1, B.STOREID1, B.TAXRATE1, A.COMPNAME, B.PREVPRO1,
            0, 'REJECTION', J.COLORNAME,
            B.OTYPE2, B.PROTYPE1, B.GSM1, B.PBUYER1, :QTY, B.RATE1 * :QTY, B.ROLLS, A.BATCHTYPE, B.STYLEITEM, B.PCSBITS, SYSDATE, :CREATED_BY
          FROM DTGPLANNING A
          JOIN GTBATCHCREDET B ON B.DTGPLANNINGID = A.DTGPLANNINGID
          LEFT JOIN GTFINANCIALYEAR C ON C.GTFINANCIALYEARID = A.FINYR
          LEFT JOIN GTCOMPMAST D ON D.GTCOMPMASTID = A.COMPCODE
          LEFT JOIN GTPROCESSMAST E ON E.GTPROCESSMASTID = B.GARPROCESS1
          LEFT JOIN DTFABMAST F ON F.DTFABMASTID = B.FABRIC1
          LEFT JOIN GTCOUNTSMAST G ON G.GTCOUNTSMASTID = B.COUNTS1
          LEFT JOIN GTUNITMAST H ON H.GTUNITMASTID = B.UOM1
          LEFT JOIN GTCOLORMAST J ON J.GTCOLORMASTID = B.COLOR1
          WHERE A.DOCID = :BATCHNO
            AND B.GRNNO1 = :GRNNO
            AND (F.FABNAME = :FABRIC OR B.STYLEITEM = :STYLEITEM)
            AND (:COLOR IS NULL OR J.COLORNAME = :COLOR)
            AND ROWNUM = 1
        `;

        const insertFabStkResult = await connection.execute(
          insertFabStkSql,
          {
            LOTID: lotId,
            DOCID: stockDocId,
            QTY: parsedRejectedQty,
            CREATED_BY: stockUser,
            BATCHNO: batchNo,
            GRNNO: grnNo,
            FABRIC: fabric,
            STYLEITEM: styleItem,
            COLOR: color,
          },
          { autoCommit: false },
        );
        console.log(
          "DTFABSTKMAST inserted rows:",
          insertFabStkResult.rowsAffected,
        );

        if (!insertFabStkResult.rowsAffected) {
          await connection.rollback();
          return res.status(400).json({
            statusCode: 1,
            message:
              "Stock record could not be created or updated. Lot details update reverted.",
          });
        }
        insertedNewStock = true;
      } else {
        console.log(
          "DTFABSTKMAST updated rows:",
          updateFabStkResult.rowsAffected,
        );
        const existingDocRes = await connection.execute(
          `
            SELECT DOCID
            FROM PSSAKNIT.DTFABSTKMAST
            WHERE LOTID = :LOTID
              AND TRANSTYPE = 'REJECTION'
              AND ROWNUM = 1
          `,
          { LOTID: lotId },
        );
        if (existingDocRes.rows?.[0]?.[0]) {
          stockDocId = existingDocRes.rows[0][0];
        }
      }

      const updateProIssResult = await connection.execute(
        `
          UPDATE PSSAKNIT.DTPROISSSTOCK
          SET QTY = :QTY,
              STOCKQTY = :QTY,
              MODIFIED_ON = SYSDATE,
              MODIFIED_BY = :MODIFIED_BY
          WHERE LOTID = :LOTID
            AND TRANSTYPE = 'REJECTION'
        `,
        {
          QTY: -parsedRejectedQty,
          MODIFIED_BY: stockUser,
          LOTID: lotId,
        },
        { autoCommit: false },
      );

      if (!updateProIssResult.rowsAffected) {
        const insertProIssSql = `
          INSERT INTO PSSAKNIT.DTPROISSSTOCK (
            DTPROISSSTOCKID, LOTID,
            FINYEAR, COMPCODE, DOCID, DOCDATE, CUSTNAME, CUSTDCDATE, CUSTDCNO, GRNNO, GARPROCESS, FABTYPE, ORGTYPE, FABRIC, COUNTS, DIA, BIN, FWIDTH, FGSM, LOTNO,
            UOM, PORM, QTY, RATE, REMARKS, LOCID, STOREID, TAXRATE, COMPNAME, DETAILID, TRANSTYPE, COLOR, ROUTE, BIOWASH, EDGECUM, SOFTNER,
            PRINTLOT, ORDERTYPE, PROTYPE, GSM, PBUYER, BATCHNO, RACKNO, STOCKQTY, DORFTYPE, STYLEITEM, PCSBITS, CREATED_ON, CREATED_BY
          )
          SELECT
            DTPROISSSTOCK_SEQ.NEXTVAL, :LOTID,
            C.FINYR, D.COMPCODE, :DOCID, A.DOCDATE, B.CUSTNAME2, B.CUSTDCDATE1, B.CUSTDCNO1, B.GRNNO1, E.PROCESSNAME,
            B.FABRICTYPE1, B.ORGTYPE1, F.FABNAME, G.COUNTS, B.DIA1, B.BINNO1, B.FWIDTH1, B.FGSM1, B.LOTNO1, H.UNITNAME,
            'M', :QTY, B.RATE1, A.REMARKS, B.LOCID1, B.STOREID1, B.TAXRATE1, A.COMPNAME,
            0, 'REJECTION', J.COLORNAME, B.ROUTE1, B.BIOWASH1, B.EDGECUM1, B.SOFTNER1, B.PRINTLOT1, B.OTYPE2, B.PROTYPE1, B.GSM1, B.PBUYER1, A.DOCID, B.RACKNO1,
            :QTY, A.BATCHTYPE, B.STYLEITEM, B.PCSBITS, SYSDATE, :CREATED_BY
          FROM DTGPLANNING A
          JOIN GTBATCHCREDET B ON B.DTGPLANNINGID = A.DTGPLANNINGID
          LEFT JOIN GTFINANCIALYEAR C ON C.GTFINANCIALYEARID = A.FINYR
          LEFT JOIN GTCOMPMAST D ON D.GTCOMPMASTID = A.COMPCODE
          LEFT JOIN GTPROCESSMAST E ON E.GTPROCESSMASTID = B.GARPROCESS1
          LEFT JOIN DTFABMAST F ON F.DTFABMASTID = B.FABRIC1
          LEFT JOIN GTCOUNTSMAST G ON G.GTCOUNTSMASTID = B.COUNTS1
          LEFT JOIN GTUNITMAST H ON H.GTUNITMASTID = B.UOM1
          LEFT JOIN GTCOLORMAST J ON J.GTCOLORMASTID = B.COLOR1
          WHERE A.DOCID = :BATCHNO
            AND B.GRNNO1 = :GRNNO
            AND (F.FABNAME = :FABRIC OR B.STYLEITEM = :STYLEITEM)
            AND (:COLOR IS NULL OR J.COLORNAME = :COLOR)
            AND ROWNUM = 1
        `;

        const insertProIssResult = await connection.execute(
          insertProIssSql,
          {
            LOTID: lotId,
            DOCID: stockDocId,
            QTY: -parsedRejectedQty,
            CREATED_BY: stockUser,
            BATCHNO: batchNo,
            GRNNO: grnNo,
            FABRIC: fabric,
            STYLEITEM: styleItem,
            COLOR: color,
          },
          { autoCommit: false },
        );
        console.log(
          "DTPROISSSTOCK inserted rows:",
          insertProIssResult.rowsAffected,
        );

        if (!insertProIssResult.rowsAffected) {
          await connection.rollback();
          return res.status(400).json({
            statusCode: 1,
            message:
              "Process issue stock record could not be created or updated. Lot details update reverted.",
          });
        }
      } else {
        console.log(
          "DTPROISSSTOCK updated rows:",
          updateProIssResult.rowsAffected,
        );
      }

      if (insertedNewStock && docPrefix) {
        await connection.execute(
          `
            UPDATE AUTOGENERATE
            SET LASTNO = NVL(LASTNO, 0) + 1
            WHERE TX_VIEW_ID = 'quality_control_tab'
              AND PREFIX = :PREFIX
          `,
          { PREFIX: docPrefix },
          { autoCommit: false },
        );
      }
    } else {
      const deleteFabStkResult = await connection.execute(
        `
          DELETE FROM PSSAKNIT.DTFABSTKMAST
          WHERE LOTID = :LOTID
            AND TRANSTYPE = 'REJECTION'
        `,
        { LOTID: lotId },
        { autoCommit: false },
      );
      console.log(
        "DTFABSTKMAST deleted rows:",
        deleteFabStkResult.rowsAffected,
      );

      const deleteProIssResult = await connection.execute(
        `
          DELETE FROM PSSAKNIT.DTPROISSSTOCK
          WHERE LOTID = :LOTID
            AND TRANSTYPE = 'REJECTION'
        `,
        { LOTID: lotId },
        { autoCommit: false },
      );
      console.log(
        "DTPROISSSTOCK deleted rows:",
        deleteProIssResult.rowsAffected,
      );
    }

    await connection.commit();

    return res.json({
      statusCode: 0,
      message: `${updateResult.rowsAffected} lot updated successfully.`,
    });
  } catch (err) {
    console.error("Error updating quality control detail:", err);
    if (connection) {
      try {
        await connection.rollback();
      } catch (rbErr) {
        console.error("Error rolling back quality control transaction:", rbErr);
      }
    }
    res.status(500).json({ error: "Internal Server Error" });
  } finally {
    if (connection) {
      try {
        await connection.close();
      } catch (closeErr) {
        console.error("Error closing connection:", closeErr);
      }
    }
  }
}
