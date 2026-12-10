package main

import (
	"context"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jackc/pgx/v5"
)

//Notestore holds our neon db Connection
type NoteStore struct {
	db *pgxpool.Pool
}

//CreateNote inserts a new row into neon postgress (like Note::create() in Laravel)
//* is a pointer to existing var NoteStore that already processed by RAM so when u have same Var construct to process u use * to save memmory. 
func (s *NoteStore) CreateNote(ctx context.Context, company, role, status, job_url, found_in, content string) error {
	query := `INSERT INTO notes (company, role, status, job_url, found_in, content) VALUES ($1, $2, $3, $4, $5, $6)`
	//_ throw 1st values which is succed and take 2nd values which is error. in EXEC only have/need to get 1 values which is error. no need succes return.
	_, err := s.db.Exec(ctx, query, company, role, status, job_url, found_in, content)
	return err
}

//GetAllNotes fetches every note from neon porstgres (like Note::all() in Laravel)
func (s *NoteStore) GetAllNotes(ctx context.Context, status, search string) ([]Note, error) {
	query := `SELECT id, company, role, status, COALESCE(job_url, ''), COALESCE(found_in, ''), content, created_at FROM notes`

	var conditions []string
	var args []any

	// optional status filter (e.g., ?status=applied)
	if status != "" && status != "All" {	
			args = append(args, status)
			conditions = append(conditions, fmt.Sprintf("status = $%d", len(args)))
	}

	// Optional caase sensitive search filter ignoring any special characters (e.g., ?search=engineer)
	if search != "" {
		args = append(args, "%"+search+"%")
		n := len(args)
		conditions = append(conditions, fmt.Sprintf("(company ILIKE $%d OR role ILIKE $%d OR found_in ILIKE $%d)", n, n, n))
	}

	// If there are any conditions, append them to the query
	if len(conditions) > 0 {
		query += " WHERE " + strings.Join(conditions, " AND ")
	}

	query += " ORDER BY id DESC"

	rows, err := s.db.Query(ctx, query, args...)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	//empty list from struct model in model.go
	//Always returns [] in JSON instead of null when 0 rows exist
	notes := []Note{}

	//for is loop, rows.Next is pointing the loop to get the next Row and parentheses is to trigger it wether u get the row or not
	for rows.Next() {
		//making new n var from struct Note in model.go
		var n Note
		// 1st part of this is catching error in rows.Scan after ; is to see if the err is nil (zero) if its not zero then return nil, err
		if err := rows.Scan(&n.ID, &n.Company, &n.Role, &n.Status, &n.JobUrl, &n.FoundIn, &n.Content, &n.CreatedAt); err != nil {
			return nil, err
		}
		//the n data that already scanned and correct is inserted to notes. which is Note struct in model.go
		notes = append(notes, n)
	}
	return notes, nil
}

//UpdateNote by ID 
func (s *NoteStore) UpdateNote(ctx context.Context, id int, company, role, status, found_in, job_url, content string) error {
	query := `UPDATE notes SET company = $1, role = $2, status = $3, found_in = $4, job_url = $5, content = $6 WHERE id = $7`
	cmdTag, err := s.db.Exec(ctx, query, company, role, status, found_in, job_url, content, id)
	if err != nil {
		return err
	}
	//if no row affected then return errNoRows
	if cmdTag.RowsAffected() == 0 {
		return pgx.ErrNoRows
	}
	return nil
}

//Delete note from DB By ID
func (s *NoteStore) DeleteNote(ctx context.Context, id int) error{
	query := `DELETE FROM notes WHERE id = $1`
	cmdTag, err := s.db.Exec(ctx, query, id)
	if err !=nil {
		return err
	}
	if cmdTag.RowsAffected() == 0 {
		return pgx.ErrNoRows
	}
	return nil
}
