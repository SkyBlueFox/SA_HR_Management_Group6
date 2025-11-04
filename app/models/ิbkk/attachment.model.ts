export const AttachmentModel = {
  async create(conn, { meta }) {
    const [res] = await conn.query(`
      INSERT INTO Attachment (meta)
      VALUES (?)
    `, [JSON.stringify(meta)])
    return res.insertId
  },
}
