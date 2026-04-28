import pool from '../../../../lib/db';

export async function GET() {
  try {
    const query = `
      SELECT 
        u.id,
        u.name,
        u.email,
        COUNT(l.id) AS total_loans,
        MAX(l.loan_date) AS last_loan_date,
        (
          SELECT b.title
          FROM loans l2
          JOIN books b ON l2.book_id = b.id
          WHERE l2.user_id = u.id
          GROUP BY b.title
          ORDER BY COUNT(*) DESC
          LIMIT 1
        ) AS favorite_book
      FROM users u
      JOIN loans l ON u.id = l.user_id
      GROUP BY u.id
      ORDER BY total_loans DESC
      LIMIT 3;
    `;

    const { rows } = await pool.query(query);

    return Response.json({
      success: true,
      data: rows.map(row => ({
        user: {
          id: row.id,
          name: row.name,
          email: row.email
        },
        total_loans: Number(row.total_loans),
        last_loan_date: row.last_loan_date,
        favorite_book: row.favorite_book
      }))
    });

  } catch (error) {
    console.error(error);
    return Response.json(
      { success: false, message: 'Internal Server Error' },
      { status: 500 }
    );
  }
}